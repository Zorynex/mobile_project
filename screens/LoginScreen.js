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

import BrandLogo from '../components/BrandLogo';
import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useUserStore } from '../store/useUserStore';

export default function LoginScreen({ navigation, route }) {

    const { palette } = useAppTheme();

    const loginUser = useUserStore(
        state => state.loginUser
    );

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    const authLoading = useUserStore(
        state => state.authLoading
    );

    const incomingLogin = route?.params?.login;

    const [login, setLogin] = useState(incomingLogin ?? '');
    const [password, setPassword] = useState('');

    // Получение логина при переходе между экранами

    useEffect(() => {

        if (typeof incomingLogin === 'string') {
            setLogin(incomingLogin);
            setPassword('');
        }

    }, [incomingLogin]);

    // Обработка входа

    async function handleLogin() {

        if (!hasHydrated || authLoading) {
            return;
        }

        const cleanLogin = login.trim();

        if (!cleanLogin || !password) {

            Alert.alert(
                'Вход',
                'Введите логин и пароль.'
            );

            return;
        }

        Keyboard.dismiss();

        // Авторизация через сервер

        const result = await loginUser(
            cleanLogin,
            password
        );

        if (!result.success) {

            Alert.alert(
                'Ошибка входа',
                result.message || 'Не удалось войти в аккаунт.'
            );

            return;
        }

        setPassword('');

        // Переход выполняется автоматически
        // через AppNavigator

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
                style={{ flex: 1 }}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                {/* Логотип и слоган */}

                <View style={styles.brandContainer}>

                    <BrandLogo size={30} />

                    <Text style={[
                        styles.slogan,
                        { color: palette.secondary }
                    ]}>

                        Вдохновение в каждом дне

                    </Text>

                </View>

                {/* Заголовок */}

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>

                    С возвращением!

                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>

                    Войдите в свой аккаунт.

                </Text>

                {/* Поля ввода */}

                <View style={styles.form}>

                    <AppInput
                        label="Логин"
                        placeholder="Введите логин"
                        value={login}
                        onChangeText={setLogin}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Пароль"
                        placeholder="Введите пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    {/* Восстановление пароля */}

                    <TouchableOpacity
                        style={styles.forgotButton}
                        disabled={authLoading}
                        onPress={() =>
                            navigation.navigate(
                                'ForgotPassword',
                                {
                                    login: login.trim()
                                }
                            )
                        }
                    >

                        <Text style={[
                            styles.forgotText,
                            { color: palette.primary }
                        ]}>

                            Забыли пароль?

                        </Text>

                    </TouchableOpacity>

                </View>

                {/* Нижняя часть экрана */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title={
                            authLoading
                                ? 'Выполняется вход...'
                                : 'Войти'
                        }
                        variant="primary"
                        size="md"
                        onPress={handleLogin}
                        disabled={!hasHydrated || authLoading}
                        style={styles.loginButton}
                    />

                    <Text style={[
                        styles.accountText,
                        { color: palette.secondary }
                    ]}>

                        Нет аккаунта?

                    </Text>

                    <TouchableOpacity
                        style={styles.registerButton}
                        disabled={authLoading}
                        onPress={() =>
                            navigation.navigate('Register')
                        }
                    >

                        <Text style={[
                            styles.registerText,
                            { color: palette.primary }
                        ]}>

                            Зарегистрироваться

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

    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 88,
        paddingBottom: 44
    },

    brandContainer: {
        alignItems: 'center',
        marginBottom: 40
    },

    slogan: {
        fontSize: 12,
        lineHeight: 18,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'center',
        marginTop: 4
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold',
        lineHeight: 38
    },

    subtitle: {
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4
    },

    form: {
        marginTop: 28
    },

    forgotButton: {
        alignSelf: 'flex-end',
        paddingVertical: 4
    },

    forgotText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    bottomContainer: {
        marginTop: 'auto',
        paddingTop: 32,
        alignItems: 'center'
    },

    loginButton: {
        width: '100%',
        height: 48,
        borderRadius: 16
    },

    accountText: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 20
    },

    registerButton: {
        marginTop: 12,
        paddingVertical: 4
    },

    registerText: {
        fontSize: 14,
        fontFamily: 'Manrope_500Medium'
    }

});