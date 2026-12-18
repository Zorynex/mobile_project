
import React, {
    createContext,
    useContext,
    useState
} from 'react';

const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
    const [favorites, setFavorites] = useState([]);

    // Проверяем, находится ли материал в избранном
    function isFavorite(id, type) {
        return favorites.some(
            item => item.id === id && item.type === type
        );
    }

    // Добавляем или удаляем материал
    function toggleFavorite(item, type) {
        setFavorites(previous => {
            const exists = previous.some(
                favorite =>
                    favorite.id === item.id &&
                    favorite.type === type
            );

            if (exists) {
                return previous.filter(
                    favorite =>
                        !(
                            favorite.id === item.id &&
                            favorite.type === type
                        )
                );
            }

            return [
                ...previous,
                {
                    ...item,
                    type
                }
            ];
        });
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
