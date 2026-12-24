const express = require('express');

const pool = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// Защита маршрутов авторизацией

router.use(requireAuth);

// Запрос получения данных профиля

const profileQuery = `

    SELECT
        u.id,
        u.name,
        u.login,
        u.created_at AS "createdAt",

        ARRAY(
            SELECT ui.category_id
            FROM user_interests ui
            WHERE ui.user_id = u.id
            ORDER BY ui.category_id
        ) AS interests

    FROM users u

    WHERE u.id = $1

`;

// Получение профиля

router.get('/', async (req, res) => {

    try {

        const userId = req.user.id;

        const result = await pool.query(
            profileQuery,
            [userId]
        );

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: 'Пользователь не найден'
            });

        }

        res.json({
            user: result.rows[0]
        });

    } catch (error) {

        console.error(
            'Ошибка получения профиля:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось загрузить профиль'
        });

    }

});

// Изменение данных профиля

router.patch('/', async (req, res) => {

    const body = req.body;

    if (
        !body ||
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {

        return res.status(400).json({
            message: 'Некорректные данные профиля'
        });

    }

    const { name, login, interests } = body;

    const hasName = Object.hasOwn(body, 'name');
    const hasLogin = Object.hasOwn(body, 'login');
    const hasInterests = Object.hasOwn(body, 'interests');

    if (!hasName && !hasLogin && !hasInterests) {

        return res.status(400).json({
            message: 'Нет данных для обновления'
        });

    }

    // Проверка имени

    if (
        hasName &&
        (
            typeof name !== 'string' ||
            !name.trim() ||
            name.trim().length > 100
        )
    ) {

        return res.status(400).json({
            message: 'Введите корректное имя'
        });

    }

    // Проверка логина

    if (
        hasLogin &&
        (
            typeof login !== 'string' ||
            !/^[a-zA-Z0-9_.-]{3,50}$/.test(login.trim())
        )
    ) {

        return res.status(400).json({
            message: 'Логин должен содержать от 3 до 50 допустимых символов'
        });

    }

    // Проверка интересов

    if (
        hasInterests &&
        (
            !Array.isArray(interests) ||
            interests.length > 50 ||
            !interests.every(
                item =>
                    typeof item === 'string' &&
                    item.length > 0 &&
                    item.length <= 100
            )
        )
    ) {

        return res.status(400).json({
            message: 'Некорректный список интересов'
        });

    }

    const cleanName = hasName
        ? name.trim()
        : null;

    const cleanLogin = hasLogin
        ? login.trim()
        : null;

    const categoryIds = hasInterests
        ? [...new Set(interests)]
        : null;

    let client;

    try {

        const userId = req.user.id;

        client = await pool.connect();

        // Начинаем транзакцию

        await client.query('BEGIN');

        // Проверяем существование категорий

        if (hasInterests && categoryIds.length > 0) {

            const categories = await client.query(`

                SELECT id
                FROM categories

                WHERE id = ANY($1::TEXT[])

            `, [categoryIds]);

            if (
                categories.rows.length !== categoryIds.length
            ) {

                await client.query('ROLLBACK');

                return res.status(400).json({
                    message: 'Одна или несколько категорий не существуют'
                });

            }

        }

        // Обновление личных данных

        const updatedUser = await client.query(`

            UPDATE users

            SET
                name = COALESCE($2::TEXT, name),
                login = COALESCE($3::TEXT, login)

            WHERE id = $1

            RETURNING id

        `, [
            userId,
            cleanName,
            cleanLogin
        ]);

        if (updatedUser.rows.length === 0) {

            await client.query('ROLLBACK');

            return res.status(404).json({
                message: 'Пользователь не найден'
            });

        }

        // Обновление списка интересов

        if (hasInterests) {

            // Удаляем предыдущий список

            await client.query(`

                DELETE FROM user_interests

                WHERE user_id = $1

            `, [userId]);

            // Сохраняем выбранные категории

            if (categoryIds.length > 0) {

                await client.query(`

                    INSERT INTO user_interests (
                        user_id,
                        category_id
                    )

                    SELECT
                        $1::UUID,
                        UNNEST($2::TEXT[])

                    ON CONFLICT (
                        user_id,
                        category_id
                    )

                    DO NOTHING

                `, [
                    userId,
                    categoryIds
                ]);

            }

        }

        // Получаем обновлённый профиль

        const result = await client.query(
            profileQuery,
            [userId]
        );

        // Подтверждаем изменения

        await client.query('COMMIT');

        res.json({
            message: 'Изменения профиля сохранены',
            user: result.rows[0]
        });

    } catch (error) {

        // Отмена изменений при ошибке

        if (client) {

            try {

                await client.query('ROLLBACK');

            } catch (rollbackError) {

                console.error(
                    'Ошибка отмены транзакции:',
                    rollbackError.code
                );

            }

        }

        // Проверка уникальности логина

        if (
            error.code === '23505' &&
            error.constraint === 'users_login_unique'
        ) {

            return res.status(409).json({
                message: 'Пользователь с таким логином уже существует'
            });

        }

        console.error(
            'Ошибка обновления профиля:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось сохранить изменения профиля'
        });

    } finally {

        // Освобождаем подключение к PostgreSQL

        if (client) {

            client.release();

        }

    }

});

module.exports = router;