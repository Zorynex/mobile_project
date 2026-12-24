const express = require('express');

const pool = require('../db');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

// Все маршруты доступны только
// авторизованным пользователям

router.use(requireAuth);

// Получение избранного

router.get('/', async (req, res) => {

    try {

        const userId = req.user.id;

        const result = await pool.query(`

            SELECT content_id
            FROM favorites
            WHERE user_id = $1
            ORDER BY created_at ASC, content_id ASC

        `, [userId]);

        const favorites = result.rows.map(
            item => item.content_id
        );

        res.json({
            favorites
        });

    } catch (error) {

        console.error(
            'Ошибка получения избранного:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось загрузить избранное'
        });

    }

});

// Добавление материала в избранное

router.put('/:contentId', async (req, res) => {

    try {

        const userId = req.user.id;
        const contentId = req.params.contentId;

        // Проверка существования материала

        const content = await pool.query(`

            SELECT id
            FROM content
            WHERE id = $1

        `, [contentId]);

        if (content.rows.length === 0) {

            return res.status(404).json({
                message: 'Материал не найден'
            });

        }

        // Добавление в избранное без дубликатов

        await pool.query(`

            INSERT INTO favorites (
                user_id,
                content_id
            )
            VALUES ($1, $2)

            ON CONFLICT (user_id, content_id)
            DO NOTHING

        `, [userId, contentId]);

        res.json({
            message: 'Материал добавлен в избранное',
            id: contentId,
            isFavorite: true
        });

    } catch (error) {

        console.error(
            'Ошибка добавления в избранное:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось добавить материал'
        });

    }

});

// Удаление материала из избранного

router.delete('/:contentId', async (req, res) => {

    try {

        const userId = req.user.id;
        const contentId = req.params.contentId;

        await pool.query(`

            DELETE FROM favorites

            WHERE user_id = $1
            AND content_id = $2

        `, [userId, contentId]);

        res.json({
            message: 'Материал удалён из избранного',
            id: contentId,
            isFavorite: false
        });

    } catch (error) {

        console.error(
            'Ошибка удаления из избранного:',
            error.code
        );

        res.status(503).json({
            message: 'Не удалось удалить материал'
        });

    }

});

module.exports = router;