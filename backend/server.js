const express = require('express');

const pool = require('./db');
const authRoutes = require('./routes/auth');
const favoritesRoutes = require('./routes/favorites');
const profileRoutes = require('./routes/profile');

const app = express();

const PORT = Number(process.env.PORT) || 3000;

// Поддержка JSON

app.use(express.json());

// Маршруты авторизации

app.use('/api/auth', authRoutes);

// Маршруты избранного

app.use('/api/favorites', favoritesRoutes);

// Маршруты профиля

app.use('/api/profile', profileRoutes);

// Главная страница API

app.get('/', (req, res) => {

    res.json({
        name: 'MindFlow API',
        version: '1.0.0',
        status: 'online'
    });

});

// Проверка подключения к PostgreSQL

app.get('/api/db-test', async (req, res) => {

    try {

        if (!process.env.DATABASE_URL) {
            return res.status(503).json({
                status: 'error',
                message: 'База данных не настроена'
            });
        }

        const result = await pool.query(`
            SELECT COUNT(*)::INTEGER AS count
            FROM content
        `);

        res.json({
            status: 'success',
            message: 'PostgreSQL успешно подключена',
            materials: result.rows[0].count
        });

    } catch (error) {

        console.error('Ошибка PostgreSQL:', error.code);

        res.status(503).json({
            status: 'error',
            message: 'База данных недоступна'
        });

    }

});

// Основной запрос получения материалов

const contentQuery = `
    SELECT
        c.id,
        c.type,
        c.text,
        c.author,
        json_build_object(
            'id', cat.id,
            'name', cat.name
        ) AS category,
        c.metadata
    FROM content c
    JOIN categories cat
        ON c.category_id = cat.id
`;

// Получение всех материалов

app.get('/api/content', async (req, res) => {

    try {

        if (!process.env.DATABASE_URL) {
            return res.status(503).json({
                message: 'База данных не настроена'
            });
        }

        const result = await pool.query(`
            ${contentQuery}
            ORDER BY
                CASE WHEN c.type = 'quotes' THEN 0 ELSE 1 END,
                LENGTH(c.id),
                c.id
        `);

        res.json(result.rows);

    } catch (error) {

        console.error(
            'Ошибка получения материалов:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось загрузить материалы'
        });

    }

});

// Получение материала по ID

app.get('/api/content/:id', async (req, res) => {

    try {

        if (!process.env.DATABASE_URL) {
            return res.status(503).json({
                message: 'База данных не настроена'
            });
        }

        const result = await pool.query(`
            ${contentQuery}
            WHERE c.id = $1
        `, [req.params.id]);

        if (result.rows.length === 0) {

            return res.status(404).json({
                message: 'Материал не найден'
            });

        }

        res.json(result.rows[0]);

    } catch (error) {

        console.error(
            'Ошибка получения материала:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось загрузить материал'
        });

    }

});

// Локальный запуск сервера

if (require.main === module) {

    app.listen(PORT, '0.0.0.0', () => {

        console.log(
            `MindFlow API запущен: http://localhost:${PORT}`
        );

        console.log('Источник материалов: PostgreSQL');

    });

}

// Экспорт приложения для хостинга

module.exports = app;