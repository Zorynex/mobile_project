import React, { useState, useEffect } from 'react';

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

import { KeyRound } from 'lucide-react-native';

import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useUserStore } from '../store/useUserStore';

export default function ForgotPasswordScreen({
    navigation,
    route
}) {

    const { palette } = useAppTheme();

    const recoverPassword = useUserStore(
        state => state.recoverPassword
    );

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    const authLoading = useUserStore(
        state => state.authLoading
    );

    const incomingLogin = route?.params?.login;

    const [login, setLogin] = useState(
        incomingLogin ?? ''
    );

    const [secretWord, setSecretWord] = useState('');

    // Получение логина с экрана входа

    useEffect(() => {

        if (typeof incomingLogin === 'string') {
            setLogin(incomingLogin);
            setSecretWord('');
        }

    }, [incomingLogin]);

    // Восстановление пароля

    async function handleContinue() {

        if (!hasHydrated || authLoading) {
            return;
        }

        const cleanLogin = login.trim();

        if (!cleanLogin || !secretWord.trim()) {

            Alert.alert(
                'Восстановление пароля',
                'Заполните все поля.'
            );

            return;
        }

        Keyboard.dismiss();

        // Проверка данных через сервер

        const result = await recoverPassword(
            cleanLogin,
            secretWord
        );

        if (!result.success) {

            Alert.alert(
                'Восстановление пароля',
                result.message || 'Не удалось проверить данные.'
            );

            return;
        }

        // Проверка получения токена

        if (!result.resetToken) {

            Alert.alert(
                'Ошибка',
                'Не удалось получить токен восстановления.'
            );

            return;
        }

        setSecretWord('');

        // Переход на экран нового пароля

        navigation.navigate('ResetPassword', {
            login: cleanLogin,
            resetToken: result.resetToken
        });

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

                    <KeyRound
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

                    Забыли пароль?

                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>

                    Введите логин и кодовую фразу,
                    указанную при регистрации.

                </Text>

                {/* Поля ввода */}

                <View style={styles.form}>

                    <AppInput
                        label="Логин"
                        placeholder="Введите ваш логин"
                        value={login}
                        onChangeText={setLogin}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Кодовая фраза"
                        placeholder="Введите кодовую фразу"
                        value={secretWord}
                        onChangeText={setSecretWord}
                        autoCapitalize="none"
                        autoCorrect={false}
                        secure
                    />

                </View>

                {/* Кнопки */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title={
                            authLoading
                                ? 'Проверка...'
                                : 'Продолжить'
                        }
                        variant="primary"
                        size="md"
                        onPress={handleContinue}
                        disabled={!hasHydrated || authLoading}
                        style={styles.continueButton}
                    />

                    <TouchableOpacity
                        style={styles.loginButton}
                        disabled={authLoading}
                        onPress={() => {

                            if (navigation.canGoBack()) {

                                navigation.goBack();

                            } else {

                                navigation.navigate('Login');

                            }

                        }}
                    >

                        <Text style={[
                            styles.loginText,
                            { color: palette.primary }
                        ]}>

                            Вернуться ко входу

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

    form: {
        marginTop: 28
    },

    bottomContainer: {
        marginTop: 'auto',
        paddingTop: 30,
        alignItems: 'center'
    },

    continueButton: {
        width: '100%',
        height: 48,
        borderRadius: 16
    },

    loginButton: {
        marginTop: 16,
        paddingVertical: 5
    },

    loginText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    }

});