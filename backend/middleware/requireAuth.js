const jwt = require('jsonwebtoken');

const pool = require('../db');

async function requireAuth(req, res, next) {

    const secret = process.env.JWT_SECRET;

    if (!secret) {

        return res.status(503).json({
            message: 'Авторизация не настроена'
        });

    }

    const authorization = req.headers.authorization;

    const token = authorization
        ?.match(/^Bearer ([^\s]+)$/i)?.[1];

    if (!token) {

        return res.status(401).json({
            message: 'Необходима авторизация'
        });

    }

    let decoded;

    try {

        decoded = jwt.verify(
            token,
            secret,
            {
                algorithms: ['HS256'],
                issuer: 'mindflow-api',
                audience: 'mindflow-app'
            }
        );

        if (
            decoded.purpose !== 'access' ||
            typeof decoded.sub !== 'string' ||
            !Number.isInteger(decoded.version)
        ) {
            throw new Error('Invalid token');
        }

    } catch (error) {

        return res.status(401).json({
            message: 'Сессия недействительна или истекла'
        });

    }

    try {

        const result = await pool.query(`
            SELECT
                id,
                name,
                login,
                token_version,
                created_at AS "createdAt"
            FROM users
            WHERE id = $1
        `, [decoded.sub]);

        const user = result.rows[0];

        if (
            !user ||
            user.token_version !== decoded.version
        ) {

            return res.status(401).json({
                message: 'Сессия недействительна'
            });

        }

        req.user = {
            id: user.id,
            name: user.name,
            login: user.login,
            createdAt: user.createdAt
        };

        req.authVersion = user.token_version;

        next();

    } catch (error) {

        console.error(
            'Ошибка проверки авторизации:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось проверить авторизацию'
        });

    }

}

module.exports = requireAuth;