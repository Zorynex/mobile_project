import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Alert
} from 'react-native';

import { LockKeyhole } from 'lucide-react-native';

import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';
import AppCard from '../components/ui/AppCard';

import { useAppTheme } from '../store/ThemeContext';
import { useUserStore } from '../store/useUserStore';

export default function ResetPasswordScreen({
    navigation,
    route
}) {

    const { palette } = useAppTheme();

    const users = useUserStore(state => state.users);

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    // Получаем логин с предыдущего экрана

    const login = route?.params?.login ?? '';

    // Проверяем существование аккаунта

    const user = users.find(
        item =>
            item.login.toLowerCase() ===
            login.trim().toLowerCase()
    );

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Проверка нового пароля

    function handleSavePassword() {

        if (!hasHydrated) {
            return;
        }

        if (!login.trim()) {

            Alert.alert(
                'Ошибка',
                'Не удалось получить логин. Вернитесь на предыдущий экран.'
            );

            return;
        }

        if (!user) {

            Alert.alert(
                'Ошибка',
                'Пользователь не найден.'
            );

            return;
        }

        if (!password || !confirmPassword) {

            Alert.alert(
                'Новый пароль',
                'Заполните все поля.'
            );

            return;
        }

        if (password.length < 6) {

            Alert.alert(
                'Ошибка',
                'Пароль должен содержать минимум 6 символов.'
            );

            return;
        }

        if (password !== confirmPassword) {

            Alert.alert(
                'Ошибка',
                'Пароли не совпадают.'
            );

            return;
        }

        // Очистка введённых данных

        setPassword('');
        setConfirmPassword('');

        // Демонстрационное восстановление пароля

        Alert.alert(
            'Проверка пройдена',
            `Проверка полей для аккаунта ${user.login} завершена. Пароль не изменён. Сохранение будет доступно после подключения сервера.`,
            [
                {
                    text: 'Продолжить',

                    onPress: () => {

                        navigation.reset({
                            index: 0,
                            routes: [
                                {
                                    name: 'Login',

                                    params: {
                                        login: user.login
                                    }
                                }
                            ]
                        });

                    }
                }
            ]
        );

    }

    return (

        <KeyboardAvoidingView
            style={[
                styles.container,
                { backgroundColor: palette.background }
            ]}
            behavior={
                Platform.OS === 'ios' ? 'padding' : 'height'
            }
        >

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                {/* Назад */}

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >

                    <Text style={[
                        styles.backText,
                        { color: palette.primary }
                    ]}>
                        ‹ Назад
                    </Text>

                </TouchableOpacity>

                {/* Иконка */}

                <View style={[
                    styles.iconContainer,
                    { backgroundColor: palette.soft }
                ]}>

                    <LockKeyhole
                        size={28}
                        color={palette.primary}
                        strokeWidth={1.8}
                    />

                </View>

                {/* Заголовок */}

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>
                    Новый пароль
                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>
                    Придумайте новый пароль для своего аккаунта.
                </Text>

                {/* Аккаунт */}

                <AppCard
                    variant="default"
                    padding={12}
                    radius={12}
                    style={styles.accountContainer}
                >

                    <Text style={[
                        styles.accountLabel,
                        { color: palette.secondary }
                    ]}>
                        Аккаунт
                    </Text>

                    <Text style={[
                        styles.accountLogin,
                        {
                            color: user
                                ? palette.primary
                                : palette.error || '#C64545'
                        }
                    ]}>
                        {!hasHydrated
                            ? 'Загрузка...'
                            : user
                                ? user.login
                                : 'Аккаунт не найден'}
                    </Text>

                </AppCard>

                {/* Поля пароля */}

                <View style={styles.form}>

                    <AppInput
                        label="Новый пароль"
                        placeholder="Введите новый пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Подтверждение пароля"
                        placeholder="Повторите новый пароль"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secure
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={[
                        styles.hint,
                        { color: palette.secondary }
                    ]}>
                        Демонстрационный режим: проверяется
                        корректность заполнения полей.
                        Новый пароль пока не сохраняется.
                        Используйте тестовые данные.
                    </Text>

                </View>

                {/* Кнопка */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title="Проверить пароль"
                        variant="primary"
                        size="md"
                        onPress={handleSavePassword}
                        disabled={!hasHydrated}
                        style={styles.saveButton}
                    />

                </View>

            </ScrollView>

        </KeyboardAvoidingView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    scrollView: {
        flex: 1
    },

    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 35
    },

    backButton: {
        alignSelf: 'flex-start',
        paddingVertical: 5,
        marginBottom: 55
    },

    backText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    },

    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 24
    },

    title: {
        fontSize: 25,
        fontFamily: 'Manrope_700Bold'
    },

    subtitle: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: 'Manrope_400Regular',
        marginTop: 6
    },

    accountContainer: {
        marginTop: 22,
        marginBottom: 8
    },

    accountLabel: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular'
    },

    accountLogin: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold',
        marginTop: 3
    },

    form: {
        marginTop: 18
    },

    hint: {
        fontSize: 11,
        lineHeight: 17,
        fontFamily: 'Manrope_400Regular',
        marginTop: 16
    },

    bottomContainer: {
        marginTop: 'auto',
        paddingTop: 30
    },

    saveButton: {
        width: '100%',
        height: 48,
        borderRadius: 16
    }

});