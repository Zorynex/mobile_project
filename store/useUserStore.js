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
            throw new Error('Некорректный ответ сервера');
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
// Подлинность токена всегда проверяет сервер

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

// Объединение профиля с локальной статистикой

function buildUser(user, localDataByUser) {

    const localData = localDataByUser[user.id] || {};

    return {
        id: user.id,
        name: user.name,
        login: user.login,
        createdAt: user.createdAt,

        interests: localData.interests || [],

        statistics: {
            viewedQuotes: 0,
            viewedAffirmations: 0,
            ...localData.statistics
        }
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
        throw new Error('Получена недействительная сессия');
    }

    const session = {
        token: data.token,
        user: data.user,
        expiresAt
    };

    await SecureStore.setItemAsync(
        SESSION_KEY,
        JSON.stringify(session)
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
        authError: null
    });

    return user;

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

        set({ authError: message });

        return {
            success: false,
            message
        };

    } finally {

        set({ authLoading: false });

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

            authError: null,

            setHasHydrated: (value) => {

                set({ hasHydrated: value });

            },

            // Восстановление сессии

            restoreSession: async () => {

                try {

                    const saved = await SecureStore.getItemAsync(
                        SESSION_KEY
                    );

                    if (!saved) {

                        set({
                            sessionStatus: 'signedOut'
                        });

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

                        await SecureStore.deleteItemAsync(
                            SESSION_KEY
                        );

                        set({
                            users: [],
                            currentUserId: null,
                            token: null,
                            expiresAt: null,
                            sessionStatus: 'signedOut'
                        });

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

                } catch (error) {

                    set({
                        users: [],
                        currentUserId: null,
                        token: null,
                        expiresAt: null,
                        sessionStatus: 'signedOut',
                        authError: 'Не удалось восстановить сессию.'
                    });

                } finally {

                    set({ hasHydrated: true });

                }

                // Проверяем сессию на сервере в фоне

                if (get().token) {
                    get().refreshSession();
                }

            },

            // Проверка сохранённой сессии

            refreshSession: async () => {

                const token = get().token;

                if (!token) return;

                try {

                    const data = await apiRequest(
                        '/auth/me',
                        { token }
                    );

                    if (get().token !== token) return;

                    if (
                        !isValidUser(data.user) ||
                        data.user.id !== get().currentUserId
                    ) {

                        throw new Error(
                            'Некорректные данные профиля'
                        );

                    }

                    const user = buildUser(
                        data.user,
                        get().localDataByUser
                    );

                    set({
                        users: [user],
                        sessionStatus: 'online',
                        authError: null
                    });

                } catch (error) {

                    if (get().token !== token) return;

                    // Сервер отклонил сессию

                    if (error.status === 401) {

                        try {

                            await SecureStore.deleteItemAsync(
                                SESSION_KEY
                            );

                        } catch {

                            // Даже при ошибке хранилища
                            // закрываем текущую сессию

                        }

                        if (get().token !== token) return;

                        set({
                            users: [],
                            currentUserId: null,
                            token: null,
                            expiresAt: null,
                            sessionStatus: 'signedOut',
                            authError: 'Сессия истекла. Войдите снова.'
                        });

                    } else {

                        // При недоступности API используем кеш

                        set({
                            sessionStatus: 'unavailable'
                        });

                    }

                }

            },

            // Регистрация пользователя

            registerUser: (
                name,
                login,
                password,
                recoveryWord
            ) => runAuthAction(set, get, async () => {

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

            }),

            // Вход пользователя

            loginUser: (
                login,
                password
            ) => runAuthAction(set, get, async () => {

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

            }),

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

            // Предварительное обновление профиля
            // Серверное редактирование подключим отдельно

            updateProfile: (changes) => {

                const user = get().getCurrentUser();

                if (!user) {

                    return {
                        success: false,
                        message: 'Пользователь не авторизован.'
                    };

                }

                if (
                    (
                        changes.name !== undefined &&
                        changes.name.trim() !== user.name
                    ) ||
                    (
                        changes.login !== undefined &&
                        changes.login.trim() !== user.login
                    )
                ) {

                    return {
                        success: false,
                        message: 'Серверное редактирование профиля ещё не подключено.'
                    };

                }

                const updatedUser = {
                    ...user,

                    interests: changes.interests ??
                        user.interests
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

                return {
                    success: true
                };

            },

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

                    await SecureStore.deleteItemAsync(
                        SESSION_KEY
                    );

                    set({
                        users: [],
                        currentUserId: null,
                        token: null,
                        expiresAt: null,
                        sessionStatus: 'signedOut',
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

            // Токен и активная сессия
            // не сохраняются в AsyncStorage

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