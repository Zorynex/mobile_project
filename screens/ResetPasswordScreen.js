import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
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

    const resetPassword = useUserStore(
        state => state.resetPassword
    );

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    const authLoading = useUserStore(
        state => state.authLoading
    );

    // Получаем данные с предыдущего экрана

    const login = route?.params?.login ?? '';

    const resetToken = route?.params?.resetToken ?? '';

    const hasRecoveryData = Boolean(
        login.trim() && resetToken
    );

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Сохранение нового пароля

    async function handleSavePassword() {

        if (!hasHydrated || authLoading) {
            return;
        }

        if (!hasRecoveryData) {

            Alert.alert(
                'Ошибка',
                'Необходимо повторно пройти проверку кодовой фразы.'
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

        if (
            password.trim().length < 15 ||
            password.length > 128
        ) {

            Alert.alert(
                'Ошибка',
                'Пароль должен содержать от 15 до 128 символов.'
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

        Keyboard.dismiss();

        // Изменение пароля через сервер

        const result = await resetPassword(
            resetToken,
            password
        );

        if (!result.success) {

            Alert.alert(
                'Ошибка',
                result.message || 'Не удалось изменить пароль.'
            );

            return;
        }

        // Очистка полей

        setPassword('');
        setConfirmPassword('');

        // Возвращение на экран входа

        Alert.alert(
            'Пароль изменён',
            'Теперь вы можете войти в аккаунт с новым паролем.',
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
                                        login
                                    }
                                }
                            ]
                        });

                    }
                }
            ],
            {
                cancelable: false
            }
        );

    }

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

                {/* Назад */}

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
                            color: hasRecoveryData
                                ? palette.primary
                                : palette.error || '#C64545'
                        }
                    ]}>

                        {!hasHydrated
                            ? 'Загрузка...'
                            : hasRecoveryData
                                ? login
                                : 'Требуется проверка'}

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

                        Новый пароль должен содержать минимум
                        15 символов и отличаться от предыдущего
                        пароля и кодовой фразы.

                    </Text>

                </View>

                {/* Кнопка */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title={
                            authLoading
                                ? 'Сохранение...'
                                : 'Сохранить пароль'
                        }
                        variant="primary"
                        size="md"
                        onPress={handleSavePassword}
                        disabled={
                            !hasHydrated ||
                            authLoading ||
                            !hasRecoveryData
                        }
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