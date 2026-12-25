const fs = require('fs');
const path = require('path');

const pool = require('./db');

const content = require('./data/content.json');
const additionalContent = require('./data/content-expansion');

// Загрузка материалов в PostgreSQL

async function importContent(
    client,
    migrationName,
    materials
) {

    // Проверяем, выполнялась ли миграция

    const migration = await client.query(`
        INSERT INTO app_migrations (name)
        VALUES ($1)
        ON CONFLICT (name) DO NOTHING
        RETURNING name
    `, [migrationName]);

    if (migration.rowCount === 0) {

        console.log(
            `Миграция уже выполнена: ${migrationName}`
        );

        return;

    }

    let insertedCount = 0;

    for (const item of materials) {

        // Добавление категории

        await client.query(`
            INSERT INTO categories (
                id,
                name
            )
            VALUES ($1, $2)
            ON CONFLICT (id) DO NOTHING
        `, [
            item.category.id,
            item.category.name
        ]);

        // Добавление материала

        const result = await client.query(`
            INSERT INTO content (
                id,
                type,
                text,
                author,
                category_id,
                metadata
            )
            VALUES ($1, $2, $3, $4, $5, $6)
            ON CONFLICT (id) DO NOTHING
        `, [
            item.id,
            item.type,
            item.text,
            JSON.stringify(item.author ?? null),
            item.category.id,
            JSON.stringify(item.metadata ?? {})
        ]);

        insertedCount += result.rowCount;

    }

    console.log(
        `Миграция выполнена: ${migrationName}`
    );

    console.log(
        `Добавлено материалов: ${insertedCount}`
    );

}

// Инициализация базы данных

async function initializeDatabase() {

    if (!process.env.DATABASE_URL) {

        console.log(
            'Инициализация БД пропущена'
        );

        return;

    }

    const client = await pool.connect();

    try {

        await client.query('BEGIN');

        // Создание таблиц

        const schema = fs.readFileSync(
            path.join(__dirname, 'schema.sql'),
            'utf8'
        );

        await client.query(schema);

        console.log(
            'Таблицы PostgreSQL созданы'
        );

        // Первоначальное заполнение базы

        await importContent(
            client,
            'initial_content',
            content
        );

        // Расширение базы материалов

        await importContent(
            client,
            'content_expansion_v1',
            additionalContent
        );

        // Получение общего количества материалов

        const result = await client.query(`
            SELECT COUNT(*)::INTEGER AS count
            FROM content
        `);

        await client.query('COMMIT');

        console.log(
            'Всего материалов в PostgreSQL:',
            result.rows[0].count
        );

        console.log(
            'База данных готова к работе'
        );

    } catch (error) {

        await client.query('ROLLBACK');

        throw error;

    } finally {

        client.release();

    }

}

initializeDatabase()

    .catch(error => {

        console.error(
            'Ошибка инициализации PostgreSQL:',
            error.code || error.name
        );

        process.exitCode = 1;

    })

    .finally(() => pool.end());