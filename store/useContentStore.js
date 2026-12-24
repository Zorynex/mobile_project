import { create } from 'zustand';

import {
    persist,
    createJSONStorage
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { useUserStore } from './useUserStore';

// Адрес API

const API_URL =
    'https://mindflow-api-ayv3.onrender.com/api/content';

const GUEST_KEY = 'guest';
const EMPTY_FAVORITES = [];

// Получение ключа текущего пользователя

function getFavoritesKey() {

    const { currentUserId, hasHydrated } =
        useUserStore.getState();

    if (!hasHydrated) {
        return null;
    }

    return currentUserId
        ? `user:${currentUserId}`
        : GUEST_KEY;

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

export const useContentStore = create(

    persist(

        (set, get) => ({

            // Начальное состояние

            items: [],

            favorites: EMPTY_FAVORITES,
            favoritesByUser: {},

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

            // Синхронизация избранного

            syncFavorites: () => {

                if (!get().hasHydrated) {
                    return;
                }

                const favorites = getActiveFavorites(
                    get().favoritesByUser
                );

                if (get().favorites !== favorites) {
                    set({ favorites });
                }

            },

            // READ — загрузка материалов через API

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

                    // Проверка полученных данных

                    if (!isValidContent(data)) {

                        throw new Error(
                            'Некорректный формат данных API'
                        );

                    }

                    // Сохранение материалов с сервера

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

                    // При ошибке сохраняем предыдущий кеш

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

                    set({ loading: false });

                }

            },

            // Добавление или удаление из избранного

            toggleFavorite: (id) => {

                const key = getFavoritesKey();

                if (!key || !get().hasHydrated) {
                    return;
                }

                set(state => {

                    if (!state.items.some(
                        item => item.id === id
                    )) {
                        return state;
                    }

                    const currentFavorites =
                        state.favoritesByUser[key] || [];

                    const exists =
                        currentFavorites.includes(id);

                    const updatedFavorites = exists

                        ? currentFavorites.filter(
                            favoriteId => favoriteId !== id
                        )

                        : [
                            ...currentFavorites,
                            id
                        ];

                    return {
                        favorites: updatedFavorites,

                        favoritesByUser: {
                            ...state.favoritesByUser,
                            [key]: updatedFavorites
                        }
                    };

                });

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

            version: 1,

            storage: createJSONStorage(
                () => AsyncStorage
            ),

            // Сохранение данных

            partialize: (state) => ({

                items: state.items,
                favoritesByUser: state.favoritesByUser,
                hasCachedContent: state.hasCachedContent

            }),

            // Переход со старого хранилища

            migrate: (persistedState, version) => {

                if (version === 0) {

                    const saved = persistedState || {};

                    return {

                        items: [],

                        favoritesByUser:
                            saved.favoritesByUser || {
                                [GUEST_KEY]: saved.favorites || []
                            },

                        hasCachedContent: false

                    };

                }

                return persistedState;

            },

            // Восстановление сохранённых данных

            merge: (persistedState, currentState) => {

                const saved = persistedState || {};

                const favoritesByUser =
                    saved.favoritesByUser || {
                        [GUEST_KEY]: saved.favorites || []
                    };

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
        state.hasHydrated !== previousState.hasHydrated
    ) {

        useContentStore.getState().syncFavorites();

    }

});