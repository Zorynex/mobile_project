const express = require('express');
const jwt = require('jsonwebtoken');

const { rateLimit } = require('express-rate-limit');

const pool = require('../db');

const {
    hashPassword,
    verifyPassword
} = require('../utils/password');

const requireAuth =
    require('../middleware/requireAuth');

const router = express.Router();

// Ограничение запросов авторизации

const authLimiter = rateLimit({

    windowMs: 5 * 60 * 1000,

    limit: 30,

    keyGenerator: () => 'auth-global',

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message: 'Слишком много запросов. Попробуйте позже.'
    }

});

// Ограничение попыток входа в аккаунт

const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 8,

    keyGenerator: (req) => {

        const login = req.body?.login;

        return typeof login === 'string'
            ? login.trim().toLowerCase().slice(0, 50)
            : 'unknown';

    },

    skipSuccessfulRequests: true,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        message: 'Слишком много попыток входа. Попробуйте позже.'
    }

});

// Проверка настройки авторизации

router.use((req, res, next) => {

    if (
        !process.env.JWT_SECRET ||
        !process.env.DATABASE_URL
    ) {

        return res.status(503).json({
            message: 'Авторизация не настроена'
        });

    }

    res.set('Cache-Control', 'no-store');

    next();

});

// Создание токена

function createToken(user) {

    return jwt.sign(

        {
            purpose: 'access',
            version: user.token_version
        },

        process.env.JWT_SECRET,

        {
            algorithm: 'HS256',
            subject: user.id,
            issuer: 'mindflow-api',
            audience: 'mindflow-app',
            expiresIn: '7d'
        }

    );

}

// Безопасные данные пользователя

function getPublicUser(user) {

    return {
        id: user.id,
        name: user.name,
        login: user.login,
        createdAt: user.createdAt
    };

}

// Проверка логина

function isValidLogin(login) {

    return /^[a-zA-Z0-9_.-]{3,50}$/.test(login);

}

// Проверка длины пароля или кодовой фразы

function isValidSecret(value) {

    return (
        typeof value === 'string' &&
        value.length >= 15 &&
        value.length <= 128 &&
        value.trim().length >= 15
    );

}

// Технический хеш для проверки неизвестного логина

const dummyHash =
    `scrypt-v1:${'00'.repeat(16)}:${'00'.repeat(64)}`;

// Регистрация

router.post('/register', authLimiter, async (req, res) => {

    try {

        const {
            name,
            login,
            password,
            recoveryWord
        } = req.body || {};

        if (
            typeof name !== 'string' ||
            typeof login !== 'string'
        ) {

            return res.status(400).json({
                message: 'Заполните все поля'
            });

        }

        const cleanName = name.trim();
        const cleanLogin = login.trim();

        if (!cleanName || cleanName.length > 100) {

            return res.status(400).json({
                message: 'Введите корректное имя'
            });

        }

        if (!isValidLogin(cleanLogin)) {

            return res.status(400).json({
                message: 'Логин должен содержать от 3 до 50 допустимых символов'
            });

        }

        if (!isValidSecret(password)) {

            return res.status(400).json({
                message: 'Пароль должен содержать от 15 до 128 символов'
            });

        }

        if (!isValidSecret(recoveryWord)) {

            return res.status(400).json({
                message: 'Кодовая фраза должна содержать от 15 до 128 символов'
            });

        }

        if (password === recoveryWord) {

            return res.status(400).json({
                message: 'Пароль и кодовая фраза должны отличаться'
            });

        }

        // Проверка существования логина

        const existingUser = await pool.query(`
            SELECT id
            FROM users
            WHERE LOWER(login) = LOWER($1)
        `, [cleanLogin]);

        if (existingUser.rows.length > 0) {

            return res.status(409).json({
                message: 'Пользователь с таким логином уже существует'
            });

        }

        // Хеширование

        const passwordHash =
            await hashPassword(password);

        const recoveryHash =
            await hashPassword(recoveryWord);

        // Создание пользователя

        const result = await pool.query(`
            INSERT INTO users (
                name,
                login,
                password_hash,
                recovery_hash
            )
            VALUES ($1, $2, $3, $4)

            RETURNING
                id,
                name,
                login,
                token_version,
                created_at AS "createdAt"
        `, [
            cleanName,
            cleanLogin,
            passwordHash,
            recoveryHash
        ]);

        const user = result.rows[0];

        res.status(201).json({

            message: 'Регистрация выполнена успешно',

            user: getPublicUser(user),

            token: createToken(user)

        });

    } catch (error) {

        if (error.code === '23505') {

            return res.status(409).json({
                message: 'Пользователь с таким логином уже существует'
            });

        }

        console.error(
            'Ошибка регистрации:',
            error.code || error.name
        );

        res.status(500).json({
            message: 'Не удалось зарегистрировать пользователя'
        });

    }

});

// Авторизация

router.post(
    '/login',
    authLimiter,
    loginLimiter,
    async (req, res) => {

        try {

            const { login, password } = req.body || {};

            if (
                typeof login !== 'string' ||
                !isValidLogin(login.trim()) ||
                typeof password !== 'string' ||
                !password ||
                password.length > 128
            ) {

                return res.status(400).json({
                    message: 'Введите логин и пароль'
                });

            }

            // Поиск пользователя без учёта регистра

            const result = await pool.query(`
                SELECT
                    id,
                    name,
                    login,
                    password_hash,
                    token_version,
                    created_at AS "createdAt"
                FROM users
                WHERE LOWER(login) = LOWER($1)
            `, [login.trim()]);

            const user = result.rows[0];

            // Проверка пароля

            const isPasswordValid = await verifyPassword(
                password,
                user?.password_hash || dummyHash
            );

            if (!user || !isPasswordValid) {

                return res.status(401).json({
                    message: 'Неверный логин или пароль'
                });

            }

            res.json({

                message: 'Вход выполнен успешно',

                user: getPublicUser(user),

                token: createToken(user)

            });

        } catch (error) {

            console.error(
                'Ошибка авторизации:',
                error.code || error.name
            );

            res.status(500).json({
                message: 'Не удалось выполнить вход'
            });

        }

    }
);

// Получение текущего пользователя

router.get('/me', requireAuth, (req, res) => {

    res.json({
        user: req.user
    });

});

module.exports = router;