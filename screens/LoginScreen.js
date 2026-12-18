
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

export default function LoginScreen({ navigation }) {
    const { palette, theme } = useAppTheme();

    const [login, setLogin] = useState('');
    const [password, setPassword] = useState('');

    function handleLogin() {
        if (!login.trim() || !password) {
            Alert.alert(
                'Вход',
                'Введите логин и пароль.'
            );

            return;
        }

        // Временный вход для проверки навигации
        navigation.reset({
            index: 0,
            routes: [{ name: 'Main' }]
        });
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

                    <AuthInput
                        label="Логин"
                        placeholder="Введите логин"
                        value={login}
                        onChangeText={setLogin}
                    />

                    <AuthInput
                        label="Пароль"
                        placeholder="Введите пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure={true}
                    />

                    <TouchableOpacity
                        style={styles.forgotButton}
                        onPress={() =>
                            navigation.navigate('ForgotPassword')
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

                    <TouchableOpacity
                        style={[
                            styles.loginButton,
                            { backgroundColor: palette.primary }
                        ]}
                        onPress={handleLogin}
                        activeOpacity={0.8}
                    >

                        <Text style={[
                            styles.loginButtonText,
                            {
                                color: theme === 'dark'
                                    ? palette.background
                                    : '#FFFFFF'
                            }
                        ]}>
                            Войти
                        </Text>

                    </TouchableOpacity>

                    <Text style={[
                        styles.accountText,
                        { color: palette.secondary }
                    ]}>
                        Нет аккаунта?
                    </Text>

                    <TouchableOpacity
                        style={styles.registerButton}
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
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },

    loginButtonText: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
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
