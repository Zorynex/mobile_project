import React, {
    createContext,
    useContext,
    useEffect
} from 'react';

import { AppState } from 'react-native';

import { useContentStore } from './useContentStore';
import { useUserStore } from './useUserStore';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {

    // Получаем данные из Zustand

    const items = useContentStore(
        state => state.items
    );

    const favoriteIds = useContentStore(
        state => state.favorites
    );

    const hasHydrated = useContentStore(
        state => state.hasHydrated
    );

    const toggleStoreFavorite = useContentStore(
        state => state.toggleFavorite
    );

    const syncFavorites = useContentStore(
        state => state.syncFavorites
    );

    const currentUserId = useUserStore(
        state => state.currentUserId
    );

    const token = useUserStore(
        state => state.token
    );

    // Автоматическая синхронизация

    useEffect(() => {

        if (!hasHydrated || !currentUserId || !token) {
            return;
        }

        // Загрузка избранного при авторизации

        void syncFavorites();

        // Синхронизация при возвращении в приложение

        const subscription = AppState.addEventListener(
            'change',
            (nextState) => {

                if (nextState === 'active') {

                    void syncFavorites();

                }

            }
        );

        // Повторная синхронизация

        const interval = setInterval(() => {

            if (AppState.currentState === 'active') {

                void syncFavorites();

            }

        }, 30000);

        return () => {

            subscription.remove();

            clearInterval(interval);

        };

    }, [
        hasHydrated,
        currentUserId,
        token,
        syncFavorites
    ]);

    // Получаем полные объекты избранных материалов

    const favorites = favoriteIds

        .map(id => items.find(
            item => item.id === id
        ))

        .filter(Boolean)

        .map(item => ({

            ...item,

            category: item.category.name

        }));

    // Проверяем наличие материала в избранном

    function isFavorite(id, type) {

        return favorites.some(
            item =>
                item.id === id &&
                item.type === type
        );

    }

    // Добавляем или удаляем материал

    function toggleFavorite(item, type) {

        if (!hasHydrated) return;

        const exists = items.some(
            content =>
                content.id === item.id &&
                content.type === type
        );

        if (!exists) return;

        toggleStoreFavorite(item.id);

    }

    return (

        <FavoritesContext.Provider
            value={{

                favorites,

                isFavorite,

                toggleFavorite

            }}
        >

            {children}

        </FavoritesContext.Provider>

    );

}

export function useFavorites() {

    const context = useContext(FavoritesContext);

    if (!context) {

        throw new Error(
            'useFavorites must be used inside FavoritesProvider'
        );

    }

    return context;

}