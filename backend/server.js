const express = require('express');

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

    app.listen(PORT, '127.0.0.1', () => {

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