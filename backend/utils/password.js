const {
    randomBytes,
    scrypt,
    timingSafeEqual
} = require('node:crypto');

const { promisify } = require('node:util');

const scryptAsync = promisify(scrypt);

const options = {
    N: 32768,
    r: 8,
    p: 3,
    maxmem: 64 * 1024 * 1024
};

// Создание хеша

async function hashPassword(password) {

    const salt = randomBytes(16).toString('hex');

    const hash = await scryptAsync(
        password,
        salt,
        64,
        options
    );

    return `scrypt-v1:${salt}:${hash.toString('hex')}`;

}

// Проверка пароля

async function verifyPassword(password, savedHash) {

    if (
        typeof password !== 'string' ||
        typeof savedHash !== 'string'
    ) {
        return false;
    }

    const [version, salt, hash] = savedHash.split(':');

    if (
        version !== 'scrypt-v1' ||
        !/^[a-f0-9]{32}$/.test(salt) ||
        !/^[a-f0-9]{128}$/.test(hash)
    ) {
        return false;
    }

    const calculatedHash = await scryptAsync(
        password,
        salt,
        64,
        options
    );

    const originalHash = Buffer.from(hash, 'hex');

    return timingSafeEqual(
        originalHash,
        calculatedHash
    );

}

module.exports = {
    hashPassword,
    verifyPassword
};