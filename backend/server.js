const express = require('express');

const pool = require('./db');
const content = require('./data/content.json');

const app = express();

const PORT = Number(process.env.PORT) || 3000;

// Поддержка JSON

app.use(express.json());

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

        await pool.query('SELECT 1');

        res.json({
            status: 'success',
            message: 'PostgreSQL успешно подключена'
        });

    } catch (error) {

        console.error(
            'Ошибка подключения к БД:',
            error.code
        );

        res.status(503).json({
            status: 'error',
            message: 'Ошибка подключения к PostgreSQL'
        });

    }

});

// Получение всех материалов

app.get('/api/content', (req, res) => {

    res.json(content);

});

// Получение материала по ID

app.get('/api/content/:id', (req, res) => {

    const item = content.find(
        item => item.id === req.params.id
    );

    if (!item) {

        return res.status(404).json({
            message: 'Материал не найден'
        });

    }

    res.json(item);

});

// Локальный запуск сервера

if (require.main === module) {

    app.listen(PORT, '0.0.0.0', () => {

        console.log(
            `MindFlow API запущен: http://localhost:${PORT}`
        );

        console.log(
            `Количество материалов: ${content.length}`
        );

    });

}

// Экспорт приложения для хостинга

module.exports = app;