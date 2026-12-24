import { create } from 'zustand';

import {
    persist,
    createJSONStorage
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useUserStore } from './useUserStore';

// Адреса API

const API_URL =
    'https://mindflow-api-ayv3.onrender.com/api/content';

const FAVORITES_API_URL =
    'https://mindflow-api-ayv3.onrender.com/api/favorites';

const EMPTY_FAVORITES = [];

// Защита от одновременной синхронизации

const syncingUsers = new Set();

// Получение текущей сессии

function getSession() {

    const {
        currentUserId,
        token,
        hasHydrated
    } = useUserStore.getState();

    if (!hasHydrated || !currentUserId || !token) {
        return null;
    }

    return {
        key: `user:${currentUserId}`,
        token
    };

}

// Проверка актуальности сессии

function isCurrentSession(session) {

    const current = getSession();

    return Boolean(
        current &&
        current.key === session.key &&
        current.token === session.token
    );

}

// Получение ключа пользователя

function getFavoritesKey() {

    return getSession()?.key || null;

}

// Получение активного списка избранного

function getActiveFavorites(favoritesByUser) {

    const key = getFavoritesKey();

    return key
        ? favoritesByUser[key] || EMPTY_FAVORITES
        : EMPTY_FAVORITES;

}

// Проверка формата материалов

function isValidContent(data) {

    return Array.isArray(data) &&
        data.every(item =>
            item &&
            typeof item.id === 'string' &&
            typeof item.text === 'string' &&
            ['quotes', 'affirmations'].includes(item.type) &&
            typeof item.category?.id === 'string' &&
            typeof item.category?.name === 'string'
        );

}

// Запросы к API избранного

async function favoritesRequest(
    path,
    token,
    method = 'GET'
) {

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 90000);

    try {

        const response = await fetch(
            `${FAVORITES_API_URL}${path}`,
            {
                method,

                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`
                },

                signal: controller.signal
            }
        );

        if (!response.ok) {

            const error = new Error(
                `Ошибка HTTP: ${response.status}`
            );

            error.status = response.status;

            throw error;

        }

        return await response.json();

    } finally {

        clearTimeout(timeout);

    }

}

// Применение локальных изменений к списку

function applyPendingChanges(favorites, pending) {

    const result = new Set(favorites);

    Object.entries(pending).forEach(([id, selected]) => {

        if (selected) {
            result.add(id);
        } else {
            result.delete(id);
        }

    });

    return [...result];

}

export const useContentStore = create(

    persist(

        (set, get) => ({

            // Начальное состояние

            items: [],

            favorites: EMPTY_FAVORITES,

            favoritesByUser: {},

            pendingFavoritesByUser: {},

            favoritesSyncError: null,

            loading: false,

            networkError: null,

            dataSource: 'none',

            hasCachedContent: false,

            hasHydrated: false,

            // Завершение восстановления данных

            setHasHydrated: (value) => {

                set(state => ({

                    hasHydrated: value,

                    favorites: getActiveFavorites(
                        state.favoritesByUser
                    )

                }));

            },

            // Обновление активного пользователя

            syncActiveFavorites: () => {

                if (!get().hasHydrated) {
                    return;
                }

                const favorites = getActiveFavorites(
                    get().favoritesByUser
                );

                set({
                    favorites,
                    favoritesSyncError: null
                });

            },

            // Синхронизация избранного с сервером

            syncFavorites: async () => {

                const session = getSession();

                if (
                    !session ||
                    !get().hasHydrated ||
                    syncingUsers.has(session.key)
                ) {
                    return;
                }

                const { key, token } = session;

                syncingUsers.add(key);

                try {

                    while (isCurrentSession(session)) {

                        const pending =

                            get().pendingFavoritesByUser[key] || {};

                        const entries = Object.entries(pending);

                        // Отправка накопленных изменений

                        if (entries.length > 0) {

                            for (const [id, selected] of entries) {

                                if (!isCurrentSession(session)) {
                                    return;
                                }

                                const latest =

                                    get().pendingFavoritesByUser[key]
                                        || {};

                                // Пропускаем устаревшие действия

                                if (latest[id] !== selected) {
                                    continue;
                                }

                                let materialMissing = false;

                                try {

                                    await favoritesRequest(
                                        `/${encodeURIComponent(id)}`,
                                        token,
                                        selected
                                            ? 'PUT'
                                            : 'DELETE'
                                    );

                                } catch (error) {

                                    // Материал удалён с сервера

                                    if (
                                        error.status === 404 &&
                                        selected
                                    ) {

                                        materialMissing = true;

                                    } else {

                                        throw error;

                                    }

                                }

                                if (!isCurrentSession(session)) {
                                    return;
                                }

                                // Удаление подтверждённого действия

                                set(state => {

                                    const currentPending = {

                                        ...state.pendingFavoritesByUser[key]

                                    };

                                    if (
                                        currentPending[id] !== selected
                                    ) {

                                        return state;

                                    }

                                    delete currentPending[id];

                                    const currentFavorites =

                                        state.favoritesByUser[key] || [];

                                    const updatedFavorites = materialMissing

                                        ? currentFavorites.filter(
                                            favoriteId =>
                                                favoriteId !== id
                                        )

                                        : currentFavorites;

                                    return {

                                        favorites: updatedFavorites,

                                        favoritesByUser: {

                                            ...state.favoritesByUser,

                                            [key]: updatedFavorites

                                        },

                                        pendingFavoritesByUser: {

                                            ...state.pendingFavoritesByUser,

                                            [key]: currentPending

                                        }

                                    };

                                });

                            }

                            // Проверяем новые действия пользователя

                            continue;

                        }

                        // Получение актуального списка с сервера

                        const data = await favoritesRequest(
                            '',
                            token
                        );

                        if (!isCurrentSession(session)) {
                            return;
                        }

                        if (
                            !Array.isArray(data.favorites) ||
                            !data.favorites.every(
                                id => typeof id === 'string'
                            )
                        ) {

                            throw new Error(
                                'Некорректный формат избранного'
                            );

                        }

                        set(state => {

                            const pendingChanges =

                                state.pendingFavoritesByUser[key] || {};

                            const favorites = applyPendingChanges(
                                data.favorites,
                                pendingChanges
                            );

                            return {

                                favorites,

                                favoritesByUser: {

                                    ...state.favoritesByUser,

                                    [key]: favorites

                                },

                                favoritesSyncError: null

                            };

                        });

                        // Если новых изменений нет,
                        // синхронизация завершена

                        const remaining =

                            get().pendingFavoritesByUser[key] || {};

                        if (Object.keys(remaining).length === 0) {

                            break;

                        }

                    }

                } catch (error) {

                    if (isCurrentSession(session)) {

                        set({
                            favoritesSyncError: error.message
                        });

                        console.log(
                            'Избранное: синхронизация отложена.',
                            error.message
                        );

                    }

                } finally {

                    syncingUsers.delete(key);

                }

            },

            // Загрузка материалов через API

            loadContent: async () => {

                if (!get().hasHydrated || get().loading) {

                    return get().items;

                }

                set({

                    loading: true,

                    networkError: null

                });

                const controller = new AbortController();

                const timeout = setTimeout(() => {

                    controller.abort();

                }, 90000);

                try {

                    const response = await fetch(API_URL, {

                        method: 'GET',

                        headers: {
                            Accept: 'application/json'
                        },

                        signal: controller.signal

                    });

                    if (!response.ok) {

                        throw new Error(
                            `Ошибка HTTP: ${response.status}`
                        );

                    }

                    const data = await response.json();

                    if (!isValidContent(data)) {

                        throw new Error(
                            'Некорректный формат данных API'
                        );

                    }

                    // Сохранение полученных материалов

                    set({

                        items: data,

                        dataSource: 'api',

                        hasCachedContent: true,

                        networkError: null

                    });

                    console.log(
                        `API: загружено материалов — ${data.length}`
                    );

                    return get().items;

                } catch (error) {

                    const hasCache = get().hasCachedContent;

                    set({

                        networkError: error.message,

                        dataSource: hasCache
                            ? 'cache'
                            : 'none'

                    });

                    if (hasCache) {

                        console.log(
                            'API недоступно. Используется кеш.',
                            error.message
                        );

                    } else {

                        console.log(
                            'API недоступно. Кеш отсутствует.',
                            error.message
                        );

                    }

                    return get().items;

                } finally {

                    clearTimeout(timeout);

                    set({
                        loading: false
                    });

                }

            },

            // Добавление или удаление из избранного

            toggleFavorite: (id) => {

                const key = getFavoritesKey();

                if (!key || !get().hasHydrated) {

                    return;

                }

                if (!get().items.some(item => item.id === id)) {

                    return;

                }

                set(state => {

                    const currentFavorites =

                        state.favoritesByUser[key] || [];

                    const exists = currentFavorites.includes(id);

                    const updatedFavorites = exists

                        ? currentFavorites.filter(
                            favoriteId => favoriteId !== id
                        )

                        : [
                            ...currentFavorites,
                            id
                        ];

                    return {

                        // Немедленное обновление интерфейса

                        favorites: updatedFavorites,

                        favoritesByUser: {

                            ...state.favoritesByUser,

                            [key]: updatedFavorites

                        },

                        // Сохранение действия до синхронизации

                        pendingFavoritesByUser: {

                            ...state.pendingFavoritesByUser,

                            [key]: {

                                ...state.pendingFavoritesByUser[key],

                                [id]: !exists

                            }

                        }

                    };

                });

                // Отправляем изменения в фоне

                void get().syncFavorites();

            },

            // Проверка наличия в избранном

            isFavorite: (id) => {

                return get().favorites.includes(id);

            },

            // Получение материалов выбранного типа

            getByType: (type) => {

                return get().items.filter(
                    item => item.type === type
                );

            },

            // Получение материалов категории

            getByCategory: (categoryId) => {

                return get().items.filter(
                    item => item.category.id === categoryId
                );

            },

            // Получение сохранённых материалов

            getFavorites: () => {

                const { items, favorites } = get();

                return items.filter(
                    item => favorites.includes(item.id)
                );

            }

        }),

        // Настройки Persist

        {

            name: 'mindflow-content-storage',

            version: 2,

            storage: createJSONStorage(
                () => AsyncStorage
            ),

            // Сохранение данных

            partialize: (state) => ({

                items: state.items,

                favoritesByUser: state.favoritesByUser,

                pendingFavoritesByUser:
                    state.pendingFavoritesByUser,

                hasCachedContent: state.hasCachedContent

            }),

            // Переход на новую версию хранилища

            migrate: (persistedState, version) => {

                const saved = persistedState || {};

                if (version < 2) {

                    const favoritesByUser =

                        saved.favoritesByUser || {};

                    const pendingFavoritesByUser = {};

                    // Перенос существующего избранного
                    // серверных аккаунтов

                    Object.entries(favoritesByUser).forEach(
                        ([key, ids]) => {

                            if (
                                key.startsWith('user:') &&
                                Array.isArray(ids)
                            ) {

                                pendingFavoritesByUser[key] =

                                    Object.fromEntries(

                                        ids
                                            .filter(
                                                id =>
                                                    typeof id === 'string'
                                            )
                                            .map(id => [id, true])

                                    );

                            }

                        }
                    );

                    return {

                        items: version === 0
                            ? []
                            : saved.items || [],

                        favoritesByUser,

                        pendingFavoritesByUser,

                        hasCachedContent: version === 0

                            ? false

                            : saved.hasCachedContent === true

                    };

                }

                return saved;

            },

            // Восстановление сохранённых данных

            merge: (persistedState, currentState) => {

                const saved = persistedState || {};

                const favoritesByUser =

                    saved.favoritesByUser || {};

                const pendingFavoritesByUser =

                    saved.pendingFavoritesByUser || {};

                const hasCache =

                    saved.hasCachedContent === true &&

                    isValidContent(saved.items);

                return {

                    ...currentState,

                    items: hasCache
                        ? saved.items
                        : [],

                    hasCachedContent: hasCache,

                    dataSource: hasCache
                        ? 'cache'
                        : 'none',

                    favoritesByUser,

                    pendingFavoritesByUser,

                    favorites: getActiveFavorites(
                        favoritesByUser
                    )

                };

            },

            // Восстановление при запуске

            onRehydrateStorage: (initialState) =>

                (state, error) => {

                    if (error) {

                        console.log(
                            'Ошибка восстановления материалов:',
                            error
                        );

                    }

                    (state || initialState)
                        .setHasHydrated(true);

                }

        }

    )

);

// Отслеживание смены пользователя

useUserStore.subscribe((state, previousState) => {

    if (

        state.currentUserId !== previousState.currentUserId ||

        state.hasHydrated !== previousState.hasHydrated ||

        state.token !== previousState.token

    ) {

        useContentStore.getState().syncActiveFavorites();

    }

});