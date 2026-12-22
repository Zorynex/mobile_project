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

import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useUserStore } from '../store/useUserStore';

export default function RegisterScreen({ navigation }) {

    const { palette } = useAppTheme();

    const registerUser = useUserStore(
        state => state.registerUser
    );

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    const [name, setName] = useState('');
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [secretWord, setSecretWord] = useState('');

    // Обработка регистрации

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

        // Создание локального профиля через Zustand

        const result = registerUser(
            name,
            login
        );

        if (!result.success) {

            Alert.alert(
                'Ошибка',
                result.message
            );

            return;

        }

        // Очищаем тестовые учётные данные

        setPassword('');
        setConfirmPassword('');
        setSecretWord('');

        Alert.alert(
            'Регистрация',
            'Локальный профиль успешно создан!',
            [
                {
                    text: 'Продолжить',

                    onPress: () => navigation.navigate(
                        'Login',
                        {
                            login: result.user.login
                        }
                    )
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

                {/* Форма регистрации */}

                <View style={styles.form}>

                    <AppInput
                        label="Ваше имя"
                        placeholder="Введите имя"
                        value={name}
                        onChangeText={setName}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Логин"
                        placeholder="Придумайте логин"
                        value={login}
                        onChangeText={setLogin}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Пароль"
                        placeholder="Придумайте пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Подтверждение пароля"
                        placeholder="Повторите пароль"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secure
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <AppInput
                        label="Кодовое слово"
                        placeholder="Придумайте кодовое слово"
                        value={secretWord}
                        onChangeText={setSecretWord}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={[
                        styles.hint,
                        { color: palette.secondary }
                    ]}>
                        Демонстрационный режим: пароль и кодовое
                        слово пока не сохраняются.
                        Используйте тестовые данные.
                    </Text>

                </View>

                {/* Кнопка регистрации */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title="Зарегистрироваться"
                        variant="primary"
                        size="md"
                        onPress={handleRegister}
                        disabled={!hasHydrated}
                        style={styles.registerButton}
                    />

                    <Text style={[
                        styles.accountText,
                        { color: palette.secondary }
                    ]}>
                        Уже есть аккаунт?
                    </Text>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() =>
                            navigation.navigate('Login')
                        }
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

    scrollView: {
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
        borderRadius: 16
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