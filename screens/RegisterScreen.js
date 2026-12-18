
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

import BrandLogo from '../components/BrandLogo';
import AuthInput from '../components/AuthInput';

import { useAppTheme } from '../store/ThemeContext';

export default function RegisterScreen({ navigation }) {
    const { palette, theme } = useAppTheme();

    const [name, setName] = useState('');
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [secretWord, setSecretWord] = useState('');

    function handleRegister() {
        if (
            !name.trim() ||
            !login.trim() ||
            !password ||
            !confirmPassword ||
            !secretWord.trim()
        ) {
            Alert.alert(
                'Регистрация',
                'Заполните все поля.'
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

        if (password.length < 6) {
            Alert.alert(
                'Ошибка',
                'Пароль должен содержать минимум 6 символов.'
            );
            return;
        }

        Alert.alert(
            'Регистрация',
            'Проверка пройдена! Сохранение аккаунта будет подключено позже.',
            [
                {
                    text: 'Продолжить',
                    onPress: () => navigation.navigate('Login')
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
                Platform.OS === 'ios' ? 'padding' : undefined
            }
        >

            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                {/* Кнопка назад */}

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

                {/* Логотип */}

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
                    Создать аккаунт
                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>
                    Начните вдохновлять себя.
                </Text>

                {/* Форма */}

                <View style={styles.form}>

                    <AuthInput
                        label="Ваше имя"
                        placeholder="Введите имя"
                        value={name}
                        onChangeText={setName}
                    />

                    <AuthInput
                        label="Логин"
                        placeholder="Придумайте логин"
                        value={login}
                        onChangeText={setLogin}
                    />

                    <AuthInput
                        label="Пароль"
                        placeholder="Придумайте пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure
                    />

                    <AuthInput
                        label="Подтверждение пароля"
                        placeholder="Повторите пароль"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secure
                    />

                    <AuthInput
                        label="Кодовое слово"
                        placeholder="Придумайте кодовое слово"
                        value={secretWord}
                        onChangeText={setSecretWord}
                    />

                    <Text style={[
                        styles.hint,
                        { color: palette.secondary }
                    ]}>
                        Понадобится для восстановления пароля.
                        Запомните его.
                    </Text>

                </View>

                {/* Кнопка регистрации */}

                <View style={styles.bottomContainer}>

                    <TouchableOpacity
                        style={[
                            styles.registerButton,
                            { backgroundColor: palette.primary }
                        ]}
                        onPress={handleRegister}
                        activeOpacity={0.8}
                    >

                        <Text style={[
                            styles.buttonText,
                            {
                                color: theme === 'dark'
                                    ? palette.background
                                    : '#FFFFFF'
                            }
                        ]}>
                            Зарегистрироваться
                        </Text>

                    </TouchableOpacity>

                    <Text style={[
                        styles.accountText,
                        { color: palette.secondary }
                    ]}>
                        Уже есть аккаунт?
                    </Text>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() => navigation.navigate('Login')}
                    >

                        <Text style={[
                            styles.loginText,
                            { color: palette.primary }
                        ]}>
                            Войти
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
        paddingTop: 40,
        paddingBottom: 30
    },

    backButton: {
        alignSelf: 'flex-start',
        marginBottom: 20,
        paddingVertical: 5
    },

    backText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    },

    brandContainer: {
        alignItems: 'center',
        marginBottom: 26
    },

    slogan: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4
    },

    title: {
        fontSize: 25,
        fontFamily: 'Manrope_700Bold'
    },

    subtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4
    },

    form: {
        marginTop: 22
    },

    hint: {
        fontSize: 10,
        fontFamily: 'Manrope_400Regular',
        marginTop: -8,
        marginBottom: 5
    },

    bottomContainer: {
        marginTop: 'auto',
        paddingTop: 22,
        alignItems: 'center'
    },

    registerButton: {
        width: '100%',
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },

    buttonText: {
        fontSize: 13,
        fontFamily: 'Manrope_600SemiBold'
    },

    accountText: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        marginTop: 14
    },

    loginButton: {
        marginTop: 6,
        paddingVertical: 4
    },

    loginText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    }
});
