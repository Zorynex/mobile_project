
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

import { KeyRound } from 'lucide-react-native';

import AuthInput from '../components/AuthInput';
import { useAppTheme } from '../store/ThemeContext';

export default function ForgotPasswordScreen({ navigation }) {
    const { palette, theme } = useAppTheme();

    const [login, setLogin] = useState('');
    const [secretWord, setSecretWord] = useState('');

    function handleContinue() {
        if (!login.trim() || !secretWord.trim()) {
            Alert.alert(
                'Восстановление пароля',
                'Заполните все поля.'
            );

            return;
        }

        // Пока проверка демонстрационная.
        // Реальная проверка будет подключена к БД.

        navigation.navigate('ResetPassword', {
            login: login.trim()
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

                {/* Поля */}

                <View style={styles.form}>

                    <AuthInput
                        label="Логин"
                        placeholder="Введите ваш логин"
                        value={login}
                        onChangeText={setLogin}
                    />

                    <AuthInput
                        label="Кодовое слово"
                        placeholder="Введите кодовое слово"
                        value={secretWord}
                        onChangeText={setSecretWord}
                    />

                </View>

                {/* Кнопки */}

                <View style={styles.bottomContainer}>

                    <TouchableOpacity
                        style={[
                            styles.continueButton,
                            { backgroundColor: palette.primary }
                        ]}
                        onPress={handleContinue}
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
                            Продолжить
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.loginButton}
                        onPress={() => navigation.navigate('Login')}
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
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },

    buttonText: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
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
