import { create } from 'zustand';

import {
    persist,
    createJSONStorage
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import initialContent from '../data/content.json';
import { useUserStore } from './useUserStore';

// Адрес API

const API_URL =
    'https://mindflow-api-ayv3.onrender.com/api/content';

// Имитация задержки локальных CRUD-операций

const delay = (ms) =>
    new Promise(resolve => setTimeout(resolve, ms));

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

// Применение локальных CRUD-изменений

function applyLocalChanges(items, localChanges) {

    const materials = new Map(
        items.map(item => [item.id, item])
    );

    Object.entries(localChanges).forEach(
        ([id, item]) => {

            if (item === null) {
                materials.delete(id);
            } else {
                materials.set(id, item);
            }

        }
    );

    return Array.from(materials.values());

}

// Перенос ранее сохранённых локальных изменений

function migrateLocalChanges(savedItems) {

    if (!Array.isArray(savedItems)) {
        return {};
    }

    const changes = {};

    savedItems.forEach(item => {

        const original = initialContent.find(
            originalItem => originalItem.id === item.id
        );

        if (
            !original ||
            JSON.stringify(original) !== JSON.stringify(item)
        ) {
            changes[item.id] = item;
        }

    });

    initialContent.forEach(item => {

        if (!savedItems.some(saved => saved.id === item.id)) {
            changes[item.id] = null;
        }

    });

    return changes;

}

export const useContentStore = create(

    persist(

        (set, get) => ({

            // Начальное состояние

            items: initialContent,

            favorites: EMPTY_FAVORITES,
            favoritesByUser: {},

            localChanges: {},

            loading: false,
            networkError: null,
            dataSource: 'local',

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

                    const isValid = Array.isArray(data) &&
                        data.every(item =>
                            item &&
                            typeof item.id === 'string' &&
                            typeof item.text === 'string' &&
                            typeof item.type === 'string' &&
                            typeof item.category?.id === 'string'
                        );

                    if (!isValid) {

                        throw new Error(
                            'Некорректный формат данных API'
                        );

                    }

                    // Сохранение полученных материалов

                    set(state => ({

                        items: applyLocalChanges(
                            data,
                            state.localChanges
                        ),

                        dataSource: 'api',

                        networkError: null

                    }));

                    console.log(
                        `API: загружено материалов — ${data.length}`
                    );

                    return get().items;

                } catch (error) {

                    // При ошибке используем локальный кеш

                    set({
                        networkError: error.message,
                        dataSource: 'cache'
                    });

                    console.log(
                        'API недоступно. Используются локальные данные.',
                        error.message
                    );

                    return get().items;

                } finally {

                    clearTimeout(timeout);

                    set({ loading: false });

                }

            },

            // CREATE — добавление материала

            addContent: async (item) => {

                await delay(300);

                const newItem = {
                    ...item,

                    id: `item-${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2, 8)}`
                };

                set(state => ({

                    items: [
                        ...state.items,
                        newItem
                    ],

                    localChanges: {
                        ...state.localChanges,
                        [newItem.id]: newItem
                    }

                }));

                return newItem;

            },

            // UPDATE — обновление материала

            updateContent: async (id, changes) => {

                await delay(300);

                set(state => {

                    const item = state.items.find(
                        item => item.id === id
                    );

                    if (!item) {
                        return state;
                    }

                    const updatedItem = {

                        ...item,
                        ...changes,

                        id: item.id,

                        author: {
                            ...item.author,
                            ...changes.author
                        },

                        category: {
                            ...item.category,
                            ...changes.category
                        },

                        metadata: {
                            ...item.metadata,
                            ...changes.metadata
                        }

                    };

                    return {

                        items: state.items.map(item =>
                            item.id === id
                                ? updatedItem
                                : item
                        ),

                        localChanges: {
                            ...state.localChanges,
                            [id]: updatedItem
                        }

                    };

                });

            },

            // DELETE — удаление материала

            deleteContent: async (id) => {

                await delay(300);

                set(state => {

                    const updatedFavorites = {};

                    Object.entries(
                        state.favoritesByUser
                    ).forEach(([key, favorites]) => {

                        updatedFavorites[key] =
                            favorites.filter(
                                favoriteId => favoriteId !== id
                            );

                    });

                    return {

                        items: state.items.filter(
                            item => item.id !== id
                        ),

                        localChanges: {
                            ...state.localChanges,
                            [id]: null
                        },

                        favoritesByUser: updatedFavorites,

                        favorites: getActiveFavorites(
                            updatedFavorites
                        )

                    };

                });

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

            // Проверка избранного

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

            storage: createJSONStorage(
                () => AsyncStorage
            ),

            // Сохранение данных

            partialize: (state) => ({

                items: state.items,

                favoritesByUser: state.favoritesByUser,

                localChanges: state.localChanges

            }),

            // Поддержка ранее сохранённых данных

            merge: (persistedState, currentState) => {

                const saved = persistedState || {};

                const favoritesByUser =
                    saved.favoritesByUser || {
                        [GUEST_KEY]: saved.favorites || []
                    };

                return {

                    ...currentState,

                    items: saved.items || currentState.items,

                    localChanges: saved.localChanges ??
                        migrateLocalChanges(saved.items),

                    favoritesByUser,

                    favorites: getActiveFavorites(
                        favoritesByUser
                    )

                };

            },

            // Восстановление при запуске

            onRehydrateStorage: () => (state, error) => {

                if (error) {

                    console.log(
                        'Ошибка восстановления материалов:',
                        error
                    );

                    return;

                }

                state?.setHasHydrated(true);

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