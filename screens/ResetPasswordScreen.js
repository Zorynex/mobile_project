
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

import AuthInput from '../components/AuthInput';
import { useAppTheme } from '../store/ThemeContext';

export default function ResetPasswordScreen({ navigation, route }) {
    const { palette, theme } = useAppTheme();

    // Получаем логин с предыдущего экрана
    const login = route.params?.login || '';

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    function handleSavePassword() {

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

        Alert.alert(
            'Успешно!',
            `Проверка пройдена для аккаунта ${login}. Сохранение нового пароля подключим позже.`,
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

                {/* Проверка передачи логина */}

                <View style={[
                    styles.accountContainer,
                    {
                        backgroundColor: palette.surface,
                        borderColor: palette.border
                    }
                ]}>
                    <Text style={[
                        styles.accountLabel,
                        { color: palette.secondary }
                    ]}>
                        Аккаунт
                    </Text>

                    <Text style={[
                        styles.accountLogin,
                        { color: palette.primary }
                    ]}>
                        {login || 'Логин не получен'}
                    </Text>
                </View>

                {/* Поля пароля */}

                <View style={styles.form}>

                    <AuthInput
                        label="Новый пароль"
                        placeholder="Введите новый пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure
                    />

                    <AuthInput
                        label="Подтверждение пароля"
                        placeholder="Повторите новый пароль"
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        secure
                    />

                </View>

                {/* Кнопка */}

                <View style={styles.bottomContainer}>

                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            { backgroundColor: palette.primary }
                        ]}
                        onPress={handleSavePassword}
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
                            Сохранить пароль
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

    accountContainer: {
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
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

    bottomContainer: {
        marginTop: 'auto',
        paddingTop: 30
    },

    saveButton: {
        width: '100%',
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },

    buttonText: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    }
});
