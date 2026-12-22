import { create } from 'zustand';

import {
    persist,
    createJSONStorage
} from 'zustand/middleware';

import AsyncStorage from '@react-native-async-storage/async-storage';

export const useUserStore = create(

    persist(

        (set, get) => ({

            // Зарегистрированные пользователи

            users: [],

            // ID текущего пользователя

            currentUserId: null,

            // Состояние восстановления данных

            hasHydrated: false,

            setHasHydrated: (value) => {

                set({ hasHydrated: value });

            },

            // Регистрация пользователя

            registerUser: (name, login) => {

                if (!get().hasHydrated) {

                    return {
                        success: false,
                        message: 'Дождитесь загрузки данных.'
                    };

                }

                const normalizedLogin =
                    login.trim().toLowerCase();

                const exists = get().users.some(
                    user =>
                        user.login.toLowerCase() ===
                        normalizedLogin
                );

                if (exists) {

                    return {
                        success: false,
                        message: 'Этот логин уже занят.'
                    };

                }

                if (!name.trim() || !normalizedLogin) {

                    return {
                        success: false,
                        message: 'Заполните все поля.'
                    };

                }

                const newUser = {

                    id: `user-${Date.now()}-${Math.random()
                        .toString(36)
                        .slice(2, 8)}`,

                    name: name.trim(),

                    login: login.trim(),

                    interests: [],

                    statistics: {

                        viewedQuotes: 0,

                        viewedAffirmations: 0

                    },

                    createdAt: new Date().toISOString()

                };

                set(state => ({

                    users: [
                        ...state.users,
                        newUser
                    ]

                }));

                return {
                    success: true,
                    user: newUser
                };

            },

            // Демонстрационный вход

            loginUser: (login) => {

                if (!get().hasHydrated) {

                    return {
                        success: false,
                        message: 'Дождитесь загрузки данных.'
                    };

                }

                const normalizedLogin =
                    login.trim().toLowerCase();

                const user = get().users.find(
                    item =>
                        item.login.toLowerCase() ===
                        normalizedLogin
                );

                if (!user) {

                    return {
                        success: false,
                        message: 'Пользователь не найден.'
                    };

                }

                set({

                    currentUserId: user.id

                });

                return {
                    success: true,
                    user
                };

            },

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

            // Обновление профиля

            updateProfile: (changes) => {

                const currentUser = get().getCurrentUser();

                if (!currentUser) {

                    return {
                        success: false,
                        message: 'Пользователь не авторизован.'
                    };

                }

                const name =
                    (changes.name ?? currentUser.name).trim();

                const login =
                    (changes.login ?? currentUser.login).trim();

                if (!name || !login) {

                    return {
                        success: false,
                        message: 'Имя и логин не могут быть пустыми.'
                    };

                }

                const loginExists = get().users.some(
                    user =>

                        user.id !== currentUser.id &&

                        user.login.toLowerCase() ===
                        login.toLowerCase()
                );

                if (loginExists) {

                    return {
                        success: false,
                        message: 'Этот логин уже занят.'
                    };

                }

                set(state => ({

                    users: state.users.map(user =>

                        user.id === currentUser.id

                            ? {

                                ...user,

                                name,

                                login,

                                interests:
                                    changes.interests ??
                                    user.interests

                            }

                            : user

                    )

                }));

                return {
                    success: true
                };

            },

            // Увеличение счётчика активности

            incrementActivity: (type) => {

                const currentUserId =
                    get().currentUserId;

                if (!currentUserId) return;

                if (
                    type !== 'quotes' &&
                    type !== 'affirmations'
                ) return;

                const field = type === 'quotes'

                    ? 'viewedQuotes'

                    : 'viewedAffirmations';

                set(state => ({

                    users: state.users.map(user =>

                        user.id === currentUserId

                            ? {

                                ...user,

                                statistics: {

                                    ...user.statistics,

                                    [field]:
                                        user.statistics[field] + 1

                                }

                            }

                            : user

                    )

                }));

            },

            // Выход из аккаунта

            logout: () => {

                if (!get().hasHydrated) return;

                set({

                    currentUserId: null

                });

            }

        }),

        // Постоянное хранение

        {

            name: 'mindflow-user-storage',

            storage: createJSONStorage(
                () => AsyncStorage
            ),

            partialize: (state) => ({

                users: state.users,

                currentUserId: state.currentUserId

            }),

            onRehydrateStorage: () => (state, error) => {

                if (error) {

                    console.log(
                        'Ошибка восстановления пользователей:',
                        error
                    );

                    return;

                }

                state?.setHasHydrated(true);

            }

        }

    )

);