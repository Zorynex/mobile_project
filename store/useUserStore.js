import { create } from 'zustand';

import {
    persist,
    createJSONStorage
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

// Настройки API

const API_URL =
    'https://mindflow-api-ayv3.onrender.com/api';

const SESSION_KEY = 'mindflow-auth-session';

// Очередь операций с защищённым хранилищем

let storageQueue = Promise.resolve();

function sessionStorageOperation(action) {

    const operation = storageQueue.then(action);

    storageQueue = operation.catch(() => {});

    return operation;

}

// Выполнение запросов к серверу

async function apiRequest(
    path,
    {
        method = 'GET',
        body,
        token
    } = {}
) {

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 90000);

    try {

        const response = await fetch(
            `${API_URL}${path}`,
            {
                method,

                headers: {
                    Accept: 'application/json',

                    ...(body !== undefined && {
                        'Content-Type': 'application/json'
                    }),

                    ...(token && {
                        Authorization: `Bearer ${token}`
                    })
                },

                ...(body !== undefined && {
                    body: JSON.stringify(body)
                }),

                signal: controller.signal

            }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {

            const error = new Error(
                data?.message || `Ошибка HTTP: ${response.status}`
            );

            error.status = response.status;

            throw error;

        }

        if (!data) {

            throw new Error(
                'Некорректный ответ сервера'
            );

        }

        return data;

    } catch (error) {

        if (
            error.name === 'AbortError' ||
            error instanceof TypeError
        ) {

            throw new Error(
                'Не удалось подключиться к серверу. Проверьте интернет.'
            );

        }

        throw error;

    } finally {

        clearTimeout(timeout);

    }

}

// Чтение срока действия ранее полученного JWT

function getTokenExpiration(token) {

    try {

        const payload = token.split('.')[1];

        const alphabet =
            'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

        const source = payload
            .replace(/-/g, '+')
            .replace(/_/g, '/')
            .replace(/=/g, '');

        let buffer = 0;
        let bits = 0;
        let decoded = '';

        for (const char of source) {

            const value = alphabet.indexOf(char);

            if (value === -1) return 0;

            buffer = (buffer << 6) | value;

            bits += 6;

            if (bits >= 8) {

                bits -= 8;

                decoded += String.fromCharCode(
                    (buffer >> bits) & 255
                );

            }

        }

        const claims = JSON.parse(decoded);

        return Number.isFinite(claims.exp)
            ? claims.exp * 1000
            : 0;

    } catch {

        return 0;

    }

}

// Проверка данных пользователя

function isValidUser(user) {

    return Boolean(

        user &&

        typeof user.id === 'string' &&

        typeof user.name === 'string' &&

        typeof user.login === 'string'

    );

}

// Проверка полного профиля

function isValidProfile(user) {

    return (

        isValidUser(user) &&

        Array.isArray(user.interests) &&

        user.interests.every(
            item => typeof item === 'string'
        )

    );

}

// Объединение профиля с локальной статистикой

function buildUser(user, localDataByUser) {

    const localData = localDataByUser[user.id] || {};

    return {

        id: user.id,

        name: user.name,

        login: user.login,

        createdAt: user.createdAt,

        interests: Array.isArray(user.interests)

            ? user.interests

            : localData.interests || [],

        statistics: {

            viewedQuotes: 0,

            viewedAffirmations: 0,

            ...localData.statistics

        }

    };

}

// Состояние после выхода

function signedOutState() {

    return {

        users: [],

        currentUserId: null,

        token: null,

        expiresAt: null,

        profileLoading: false,

        sessionStatus: 'signedOut'

    };

}

// Сохранение полученной сессии

async function saveSession(data, set, get) {

    if (
        !isValidUser(data.user) ||
        typeof data.token !== 'string'
    ) {

        throw new Error(
            'Сервер вернул некорректные данные авторизации'
        );

    }

    const expiresAt = getTokenExpiration(data.token);

    if (expiresAt <= Date.now()) {

        throw new Error(
            'Получена недействительная сессия'
        );

    }

    const session = {

        token: data.token,

        user: data.user,

        expiresAt

    };

    await sessionStorageOperation(() =>

        SecureStore.setItemAsync(
            SESSION_KEY,
            JSON.stringify(session)
        )

    );

    const user = buildUser(
        data.user,
        get().localDataByUser
    );

    set({

        users: [user],

        currentUserId: user.id,

        token: data.token,

        expiresAt,

        sessionStatus: 'online',

        profileLoading: false,

        authError: null

    });

    return user;

}

// Обновление сохранённого профиля

async function saveServerProfile(
    publicUser,
    token,
    set,
    get
) {

    if (
        !isValidProfile(publicUser) ||
        publicUser.id !== get().currentUserId ||
        get().token !== token
    ) {

        throw new Error(
            'Некорректные данные профиля или сессии'
        );

    }

    const session = {

        token,

        user: publicUser,

        expiresAt: get().expiresAt

    };

    let cacheSaved = true;

    try {

        await sessionStorageOperation(async () => {

            if (get().token !== token) {
                return;
            }

            await SecureStore.setItemAsync(
                SESSION_KEY,
                JSON.stringify(session)
            );

        });

    } catch {

        cacheSaved = false;

        console.log(
            'Не удалось обновить сохранённую копию профиля.'
        );

    }

    if (get().token !== token) {

        throw new Error(
            'Сессия пользователя изменилась'
        );

    }

    set(state => {

        const user = buildUser(
            publicUser,
            state.localDataByUser
        );

        return {

            users: [user],

            sessionStatus: 'online',

            authError: null,

            localDataByUser: {

                ...state.localDataByUser,

                [user.id]: {

                    interests: user.interests,

                    statistics: user.statistics

                }

            }

        };

    });

    return {

        user: get().getCurrentUser(),

        cacheSaved

    };

}

// Общая обработка операций авторизации

async function runAuthAction(set, get, action) {

    if (!get().hasHydrated) {

        return {

            success: false,

            message: 'Дождитесь загрузки данных.'

        };

    }

    if (get().authLoading) {

        return {

            success: false,

            message: 'Дождитесь окончания операции.'

        };

    }

    set({

        authLoading: true,

        authError: null

    });

    try {

        return await action();

    } catch (error) {

        const message = error.message ||
            'Не удалось выполнить операцию';

        set({
            authError: message
        });

        return {

            success: false,

            message

        };

    } finally {

        set({
            authLoading: false
        });

    }

}

export const useUserStore = create(

    persist(

        (set, get) => ({

            // Активный пользователь

            users: [],

            currentUserId: null,

            // Данные сессии

            token: null,

            expiresAt: null,

            sessionStatus: 'checking',

            // Локальные данные профиля

            localDataByUser: {},

            // Состояния авторизации

            hasHydrated: false,

            authLoading: false,

            profileLoading: false,

            authError: null,

            setHasHydrated: (value) => {

                set({
                    hasHydrated: value
                });

            },

            // Восстановление сессии

            restoreSession: async () => {

                try {

                    const saved = await SecureStore.getItemAsync(
                        SESSION_KEY
                    );

                    if (!saved) {

                        set(signedOutState());

                        return;

                    }

                    const session = JSON.parse(saved);

                    const expiresAt = getTokenExpiration(
                        session.token
                    );

                    if (

                        !isValidUser(session.user) ||

                        expiresAt <= Date.now()

                    ) {

                        await sessionStorageOperation(() =>

                            SecureStore.deleteItemAsync(
                                SESSION_KEY
                            )

                        );

                        set(signedOutState());

                        return;

                    }

                    const user = buildUser(
                        session.user,
                        get().localDataByUser
                    );

                    set({

                        users: [user],

                        currentUserId: user.id,

                        token: session.token,

                        expiresAt,

                        sessionStatus: 'cached'

                    });

                } catch {

                    set({

                        ...signedOutState(),

                        authError:
                            'Не удалось восстановить сессию.'

                    });

                } finally {

                    set({
                        hasHydrated: true
                    });

                }

                // Получаем актуальный профиль в фоне

                if (get().token) {

                    void get().refreshSession();

                }

            },

            // Получение профиля с сервера

            refreshSession: async () => {

                const token = get().token;

                if (

                    !token ||

                    get().profileLoading ||

                    get().authLoading

                ) {

                    return;

                }

                set({
                    profileLoading: true
                });

                try {

                    const data = await apiRequest(
                        '/profile',
                        { token }
                    );

                    if (
                        get().token !== token ||
                        get().authLoading
                    ) {

                        return;

                    }

                    await saveServerProfile(
                        data.user,
                        token,
                        set,
                        get
                    );

                } catch (error) {

                    if (
                        get().token !== token ||
                        get().authLoading
                    ) {

                        return;

                    }

                    // Сервер отклонил сессию

                    if (error.status === 401) {

                        await runAuthAction(
                            set,
                            get,

                            async () => {

                                try {

                                    await sessionStorageOperation(() =>

                                        SecureStore.deleteItemAsync(
                                            SESSION_KEY
                                        )

                                    );

                                } catch {

                                    console.log(
                                        'Не удалось удалить сохранённую сессию.'
                                    );

                                }

                                set({

                                    ...signedOutState(),

                                    authError:
                                        'Сессия истекла. Войдите снова.'

                                });

                                return {
                                    success: true
                                };

                            }

                        );

                    } else {

                        // При недоступности API используем кеш

                        set({

                            sessionStatus: 'unavailable'

                        });

                    }

                } finally {

                    if (get().token === token) {

                        set({
                            profileLoading: false
                        });

                    }

                }

            },

            // Регистрация пользователя

            registerUser: async (
                name,
                login,
                password,
                recoveryWord
            ) => {

                const result = await runAuthAction(
                    set,
                    get,

                    async () => {

                        const data = await apiRequest(
                            '/auth/register',
                            {
                                method: 'POST',

                                body: {
                                    name,
                                    login,
                                    password,
                                    recoveryWord
                                }
                            }
                        );

                        const user = await saveSession(
                            data,
                            set,
                            get
                        );

                        return {

                            success: true,

                            user

                        };

                    }

                );

                if (result.success) {

                    void get().refreshSession();

                }

                return result;

            },

            // Вход пользователя

            loginUser: async (
                login,
                password
            ) => {

                const result = await runAuthAction(
                    set,
                    get,

                    async () => {

                        const data = await apiRequest(
                            '/auth/login',
                            {
                                method: 'POST',

                                body: {
                                    login,
                                    password
                                }
                            }
                        );

                        const user = await saveSession(
                            data,
                            set,
                            get
                        );

                        return {

                            success: true,

                            user

                        };

                    }

                );

                if (result.success) {

                    void get().refreshSession();

                }

                return result;

            },

            // Проверка кодовой фразы

            recoverPassword: (
                login,
                recoveryWord
            ) => runAuthAction(set, get, async () => {

                const data = await apiRequest(
                    '/auth/recovery',
                    {
                        method: 'POST',

                        body: {
                            login,
                            recoveryWord
                        }
                    }
                );

                if (

                    typeof data.resetToken !== 'string' ||

                    !data.resetToken

                ) {

                    throw new Error(
                        'Не получен токен восстановления'
                    );

                }

                return {

                    success: true,

                    resetToken: data.resetToken

                };

            }),

            // Установка нового пароля

            resetPassword: (
                resetToken,
                newPassword
            ) => runAuthAction(set, get, async () => {

                const data = await apiRequest(
                    '/auth/reset-password',
                    {
                        method: 'POST',

                        body: {
                            resetToken,
                            newPassword
                        }
                    }
                );

                return {

                    success: true,

                    message: data.message

                };

            }),

            // Получение текущего пользователя

            getCurrentUser: () => {

                const {
                    users,
                    currentUserId
                } = get();

                return users.find(
                    user => user.id === currentUserId
                ) || null;

            },

            // Серверное обновление профиля

            updateProfile: (changes) =>

                runAuthAction(set, get, async () => {

                    const user = get().getCurrentUser();

                    const token = get().token;

                    if (!user || !token) {

                        throw new Error(
                            'Пользователь не авторизован.'
                        );

                    }

                    if (get().profileLoading) {

                        throw new Error(
                            'Дождитесь загрузки профиля.'
                        );

                    }

                    const body = {};

                    // Обновление имени

                    if (changes.name !== undefined) {

                        body.name = changes.name.trim();

                    }

                    // Обновление логина

                    if (changes.login !== undefined) {

                        body.login = changes.login.trim();

                    }

                    // Обновление интересов

                    if (changes.interests !== undefined) {

                        body.interests = changes.interests;

                    }

                    // Отправка запроса на сервер

                    let data;

                    try {

                        data = await apiRequest(
                            '/profile',
                            {
                                method: 'PATCH',

                                token,

                                body
                            }
                        );

                    } catch (error) {

                        if (
                            error.status === 401 &&
                            get().token === token
                        ) {

                            try {

                                await sessionStorageOperation(() =>

                                    SecureStore.deleteItemAsync(
                                        SESSION_KEY
                                    )

                                );

                            } catch {

                                console.log(
                                    'Не удалось удалить сохранённую сессию.'
                                );

                            }

                            set(signedOutState());

                        }

                        throw error;

                    }

                    if (get().token !== token) {

                        throw new Error(
                            'Сессия пользователя изменилась.'
                        );

                    }

                    const result = await saveServerProfile(
                        data.user,
                        token,
                        set,
                        get
                    );

                    return {

                        success: true,

                        user: result.user,

                        message: result.cacheSaved

                            ? data.message ||
                                'Изменения профиля сохранены.'

                            : 'Профиль сохранён на сервере, но не удалось обновить защищённую копию на устройстве.'

                    };

                }),

            // Увеличение счётчика активности

            incrementActivity: (type) => {

                const user = get().getCurrentUser();

                if (!user) return;

                if (

                    type !== 'quotes' &&

                    type !== 'affirmations'

                ) return;

                const field = type === 'quotes'

                    ? 'viewedQuotes'

                    : 'viewedAffirmations';

                const updatedUser = {

                    ...user,

                    statistics: {

                        ...user.statistics,

                        [field]:
                            (user.statistics[field] || 0) + 1

                    }

                };

                set(state => ({

                    users: [updatedUser],

                    localDataByUser: {

                        ...state.localDataByUser,

                        [user.id]: {

                            interests: updatedUser.interests,

                            statistics: updatedUser.statistics

                        }

                    }

                }));

            },

            // Выход из аккаунта на устройстве

            logout: async () =>

                runAuthAction(set, get, async () => {

                    await sessionStorageOperation(() =>

                        SecureStore.deleteItemAsync(
                            SESSION_KEY
                        )

                    );

                    set({

                        ...signedOutState(),

                        authError: null

                    });

                    return {

                        success: true

                    };

                })

        }),

        // Постоянное хранение локальных данных

        {

            name: 'mindflow-user-server-storage',

            storage: createJSONStorage(
                () => AsyncStorage
            ),

            // Токен сохраняется только в SecureStore

            partialize: (state) => ({

                localDataByUser: state.localDataByUser

            }),

            // Восстановление при запуске

            onRehydrateStorage: (initialState) =>

                (state, error) => {

                    if (error) {

                        console.log(
                            'Ошибка восстановления профиля:',
                            error
                        );

                    }

                    (state || initialState).restoreSession();

                }

        }

    )

);