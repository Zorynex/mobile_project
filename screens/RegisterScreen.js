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

    const authLoading = useUserStore(
        state => state.authLoading
    );

    const [name, setName] = useState('');
    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [secretWord, setSecretWord] = useState('');

    // Обработка регистрации

    async function handleRegister() {

        if (!hasHydrated || authLoading) {
            return;
        }

        const cleanName = name.trim();
        const cleanLogin = login.trim();

        if (
            !cleanName ||
            !cleanLogin ||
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

        if (cleanName.length > 100) {

            Alert.alert(
                'Ошибка',
                'Имя не должно превышать 100 символов.'
            );

            return;
        }

        if (!/^[a-zA-Z0-9_.-]{3,50}$/.test(cleanLogin)) {

            Alert.alert(
                'Ошибка',
                'Логин должен содержать от 3 до 50 символов. Допускаются латинские буквы, цифры, точка, дефис и нижнее подчёркивание.'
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

        if (
            secretWord.trim().length < 15 ||
            secretWord.length > 128
        ) {

            Alert.alert(
                'Ошибка',
                'Кодовая фраза должна содержать от 15 до 128 символов.'
            );

            return;
        }

        if (password === secretWord) {

            Alert.alert(
                'Ошибка',
                'Пароль и кодовая фраза не должны совпадать.'
            );

            return;
        }

        Keyboard.dismiss();

        // Регистрация через сервер

        const result = await registerUser(
            cleanName,
            cleanLogin,
            password,
            secretWord
        );

        if (!result.success) {

            Alert.alert(
                'Ошибка регистрации',
                result.message || 'Не удалось создать аккаунт.'
            );

            return;
        }

        // Очистка полей

        setName('');
        setLogin('');
        setPassword('');
        setConfirmPassword('');
        setSecretWord('');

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
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >

                {/* Кнопка назад */}

                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    disabled={authLoading}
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
                        label="Кодовая фраза"
                        placeholder="Придумайте кодовую фразу"
                        value={secretWord}
                        onChangeText={setSecretWord}
                        secure
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={[
                        styles.hint,
                        { color: palette.secondary }
                    ]}>

                        Пароль и кодовая фраза — минимум 15 символов.
                        Запомните кодовую фразу: она понадобится
                        для восстановления доступа к аккаунту.

                    </Text>

                </View>

                {/* Кнопка регистрации */}

                <View style={styles.bottomContainer}>

                    <AppButton
                        title={
                            authLoading
                                ? 'Регистрация...'
                                : 'Зарегистрироваться'
                        }
                        variant="primary"
                        size="md"
                        onPress={handleRegister}
                        disabled={!hasHydrated || authLoading}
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
                        disabled={authLoading}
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