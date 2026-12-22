import React, { useState, useEffect } from 'react';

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

    const users = useUserStore(state => state.users);

    const hasHydrated = useUserStore(
        state => state.hasHydrated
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

    // Проверка заполненности полей

    function handleContinue() {

        if (!login.trim() || !secretWord.trim()) {

            Alert.alert(
                'Восстановление пароля',
                'Заполните все поля.'
            );

            return;
        }

        if (!hasHydrated) {
            return;
        }

        // Поиск зарегистрированного пользователя

        const normalizedLogin =
            login.trim().toLowerCase();

        const user = users.find(
            item =>
                item.login.toLowerCase() === normalizedLogin
        );

        if (!user) {

            Alert.alert(
                'Восстановление пароля',
                'Пользователь с таким логином не найден.'
            );

            return;
        }

        // Проверка кодового слова пока демонстрационная

        setSecretWord('');

        navigation.navigate('ResetPassword', {
            login: user.login
        });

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
                    Введите логин и кодовое слово,
                    указанное при регистрации.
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
                        label="Кодовое слово"
                        placeholder="Введите кодовое слово"
                        value={secretWord}
                        onChangeText={setSecretWord}
                        autoCapitalize="none"
                        autoCorrect={false}
                        secure
                    />

                    <Text style={[
                        styles.hint,
                        { color: palette.secondary }
                    ]}>
                        Демонстрационный режим: проверяется
                        только наличие аккаунта. Кодовое
                        слово пока не проверяется.
                        Используйте тестовые данные.
                    </Text>

                </View>

                {/* Кнопки */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title="Продолжить"
                        variant="primary"
                        size="md"
                        onPress={handleContinue}
                        disabled={!hasHydrated}
                        style={styles.continueButton}
                    />

                    <TouchableOpacity
                        style={styles.loginButton}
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

    hint: {
        fontSize: 11,
        lineHeight: 17,
        fontFamily: 'Manrope_400Regular',
        marginTop: 16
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