import { create } from 'zustand';

import {
    persist,
    createJSONStorage
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

import initialContent from '../data/content.json';
import { useUserStore } from './useUserStore';

// Имитация задержки загрузки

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

export const useContentStore = create(

    persist(

        (set, get) => ({

            // Начальное состояние

            items: initialContent,

            favorites: EMPTY_FAVORITES,

            favoritesByUser: {},

            loading: false,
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

            // READ — загрузка материалов

            loadContent: async () => {

                set({ loading: true });

                try {

                    await delay(500);

                    return get().items;

                } finally {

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
                    ]

                }));

                return newItem;

            },

            // UPDATE — обновление материала

            updateContent: async (id, changes) => {

                await delay(300);

                set(state => ({

                    items: state.items.map(item =>

                        item.id === id

                            ? {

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

                            }

                            : item
                    )

                }));

            },

            // DELETE — удаление материала

            deleteContent: async (id) => {

                await delay(300);

                set(state => {

                    const updatedFavorites = {};

                    // Удаляем материал из всех списков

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

            // Сохраняем только необходимые данные

            partialize: (state) => ({

                items: state.items,

                favoritesByUser: state.favoritesByUser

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