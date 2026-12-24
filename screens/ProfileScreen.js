import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator
} from 'react-native';

import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useUserStore } from '../store/useUserStore';

const interestOptions = [
    'Мотивация',
    'Саморазвитие',
    'Осознанность',
    'Отношения'
];

export default function ProfileScreen({ navigation }) {

    const { palette } = useAppTheme();

    const currentUser = useUserStore(state =>
        state.users.find(
            user => user.id === state.currentUserId
        ) || null
    );

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    const authLoading = useUserStore(
        state => state.authLoading
    );

    const updateProfile = useUserStore(
        state => state.updateProfile
    );

    const logout = useUserStore(
        state => state.logout
    );

    const [interests, setInterests] = useState(
        currentUser?.interests || []
    );

    // Данные серверного пользователя

    const name = currentUser?.name || '';
    const login = currentUser?.login || '';

    // Загрузка интересов пользователя

    useEffect(() => {

        setInterests(
            currentUser?.interests || []
        );

    }, [currentUser?.id, currentUser?.interests]);

    // Переключение интересов

    function toggleInterest(item) {

        if (authLoading) {
            return;
        }

        setInterests(previous => {

            if (previous.includes(item)) {

                return previous.filter(
                    interest => interest !== item
                );

            }

            return [...previous, item];

        });

    }

    // Сохранение интересов

    function handleSave() {

        if (!currentUser || authLoading) {
            return;
        }

        const result = updateProfile({
            interests
        });

        if (!result.success) {

            Alert.alert(
                'Ошибка',
                result.message || 'Не удалось сохранить изменения.'
            );

            return;
        }

        Alert.alert(
            'Готово!',
            'Ваши интересы сохранены на устройстве.'
        );

    }

    // Выход из аккаунта

    function handleLogout() {

        if (authLoading) {
            return;
        }

        Alert.alert(
            'Выход из аккаунта',
            'Вы действительно хотите выйти?',
            [
                {
                    text: 'Отмена',
                    style: 'cancel'
                },
                {
                    text: 'Выйти',
                    style: 'destructive',

                    onPress: async () => {

                        const result = await logout();

                        if (result?.success === false) {

                            Alert.alert(
                                'Ошибка',
                                result.message ||
                                'Не удалось выйти из аккаунта.'
                            );

                        }

                        // Переход на Login выполняется
                        // автоматически через AppNavigator

                    }
                }
            ]
        );

    }

    // Ожидание загрузки пользователя

    if (!hasHydrated || !currentUser) {

        return (

            <View style={[
                styles.loadingContainer,
                {
                    backgroundColor: palette.background
                }
            ]}>

                <ActivityIndicator
                    size="large"
                    color={palette.primary}
                />

            </View>

        );

    }

    // Первая буква имени для аватара

    const avatarLetter = name.trim()
        ? name.trim().charAt(0).toUpperCase()
        : 'A';

    return (

        <KeyboardAvoidingView
            style={[
                styles.container,
                { backgroundColor: palette.background }
            ]}
            behavior={
                Platform.OS === 'ios'
                    ? 'padding'
                    : 'height'
            }
        >

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                {/* Кнопка назад */}

                <TouchableOpacity
                    style={styles.backButton}
                    disabled={authLoading}
                    onPress={() => navigation.goBack()}
                >

                    <Text style={[
                        styles.backText,
                        { color: palette.primary }
                    ]}>

                        ‹ Назад

                    </Text>

                </TouchableOpacity>

                {/* Заголовок */}

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>

                    Профиль

                </Text>

                {/* Аватар и информация */}

                <View style={styles.profileHeader}>

                    <View style={[
                        styles.avatar,
                        { backgroundColor: palette.soft }
                    ]}>

                        <Text style={[
                            styles.avatarLetter,
                            { color: palette.primary }
                        ]}>

                            {avatarLetter}

                        </Text>

                    </View>

                    <Text style={[
                        styles.profileName,
                        { color: palette.text }
                    ]}>

                        {name || 'Пользователь'}

                    </Text>

                    <Text style={[
                        styles.profileLogin,
                        { color: palette.secondary }
                    ]}>

                        @{login}

                    </Text>

                </View>

                {/* Личные данные */}

                <View style={styles.section}>

                    <Text style={[
                        styles.sectionTitle,
                        { color: palette.text }
                    ]}>

                        Личные данные

                    </Text>

                    <View style={styles.inputGroup}>

                        <AppInput
                            label="Имя"
                            value={name}
                            editable={false}
                        />

                        <AppInput
                            label="Логин"
                            value={login}
                            editable={false}
                        />

                    </View>

                    <Text style={[
                        styles.hint,
                        { color: palette.secondary }
                    ]}>

                        Редактирование личных данных
                        пока недоступно.

                    </Text>

                </View>

                {/* Интересы */}

                <View style={styles.interestsSection}>

                    <Text style={[
                        styles.sectionTitle,
                        { color: palette.text }
                    ]}>

                        Мои интересы

                    </Text>

                    <View style={styles.interestsContainer}>

                        {interestOptions.map(item => {

                            const selected =
                                interests.includes(item);

                            return (

                                <TouchableOpacity
                                    key={item}
                                    style={[
                                        styles.interestChip,
                                        {
                                            backgroundColor: selected
                                                ? palette.soft
                                                : palette.surface,
                                            borderColor: selected
                                                ? palette.primary
                                                : palette.border
                                        }
                                    ]}
                                    onPress={() =>
                                        toggleInterest(item)
                                    }
                                    disabled={authLoading}
                                    activeOpacity={0.75}
                                    accessibilityRole="button"
                                    accessibilityState={{
                                        selected,
                                        disabled: authLoading
                                    }}
                                >

                                    <Text style={[
                                        styles.interestText,
                                        {
                                            color: selected
                                                ? palette.primary
                                                : palette.secondary
                                        }
                                    ]}>

                                        {item}

                                    </Text>

                                </TouchableOpacity>

                            );

                        })}

                    </View>

                </View>

                {/* Кнопки */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title="Сохранить изменения"
                        variant="primary"
                        size="md"
                        onPress={handleSave}
                        disabled={authLoading}
                        style={styles.saveButton}
                    />

                    <TouchableOpacity
                        style={[
                            styles.logoutButton,
                            {
                                borderColor: '#C05D7D',
                                opacity: authLoading ? 0.6 : 1
                            }
                        ]}
                        onPress={handleLogout}
                        disabled={authLoading}
                        activeOpacity={0.8}
                    >

                        <Text style={styles.logoutText}>

                            {authLoading
                                ? 'Выход...'
                                : 'Выйти из аккаунта'}

                        </Text>

                    </TouchableOpacity>

                </View>

            </ScrollView>

        </KeyboardAvoidingView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    scrollView: {
        flex: 1
    },

    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 32
    },

    backButton: {
        alignSelf: 'flex-start',
        paddingVertical: 5,
        marginBottom: 22
    },

    backText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold'
    },

    profileHeader: {
        alignItems: 'center',
        marginTop: 22,
        marginBottom: 24
    },

    avatar: {
        width: 88,
        height: 88,
        borderRadius: 44,
        justifyContent: 'center',
        alignItems: 'center'
    },

    avatarLetter: {
        fontSize: 36,
        fontFamily: 'Manrope_600SemiBold'
    },

    profileName: {
        fontSize: 22,
        fontFamily: 'Manrope_700Bold',
        marginTop: 12
    },

    profileLogin: {
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    section: {
        marginTop: 0
    },

    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 10
    },

    inputGroup: {
        gap: 12
    },

    hint: {
        fontSize: 11,
        lineHeight: 16,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4
    },

    interestsSection: {
        marginTop: 22
    },

    interestsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },

    interestChip: {
        minHeight: 34,
        paddingHorizontal: 14,
        borderRadius: 18,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    interestText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    bottomContainer: {
        marginTop: 12,
        gap: 12
    },

    saveButton: {
        width: '100%',
        height: 48,
        borderRadius: 16
    },

    logoutButton: {
        width: '100%',
        height: 48,
        borderRadius: 16,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    logoutText: {
        color: '#C05D7D',
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    }

});