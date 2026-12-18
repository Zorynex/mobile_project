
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

import AuthInput from '../components/AuthInput';

import { useAppTheme } from '../store/ThemeContext';

const interestOptions = [
    'Мотивация',
    'Саморазвитие',
    'Осознанность',
    'Отношения'
];

export default function ProfileScreen({ navigation }) {

    const { palette, theme } = useAppTheme();

    const [name, setName] = useState('Александр');
    const [login, setLogin] = useState('alexander');

    const [interests, setInterests] = useState([
        'Мотивация',
        'Осознанность'
    ]);

    // Переключение интересов
    function toggleInterest(item) {
        setInterests(previous => {
            if (previous.includes(item)) {
                return previous.filter(
                    interest => interest !== item
                );
            }

            return [...previous, item];
        });
    }

    // Сохранение изменений
    function handleSave() {

        if (!name.trim() || !login.trim()) {
            Alert.alert(
                'Ошибка',
                'Имя и логин не могут быть пустыми.'
            );

            return;
        }

        Alert.alert(
            'Готово!',
            'Изменения профиля сохранены.'
        );
    }

    // Выход из аккаунта
    function handleLogout() {

        Alert.alert(
            'Выход из аккаунта',
            'Вы действительно хотите выйти?',
            [
                {
                    text: 'Отмена',
                    style: 'cancel'
                },
                {
                    text: 'Выйти',
                    style: 'destructive',
                    onPress: () => {
                        navigation.reset({
                            index: 0,
                            routes: [
                                { name: 'Login' }
                            ]
                        });
                    }
                }
            ]
        );
    }

    const avatarLetter = name.trim()
        ? name.trim().charAt(0).toUpperCase()
        : 'A';

    const buttonTextColor = theme === 'dark'
        ? palette.background
        : '#FFFFFF';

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

                {/* Заголовок */}

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>
                    Профиль
                </Text>

                {/* Аватар и информация */}

                <View style={styles.profileHeader}>

                    <View style={[
                        styles.avatar,
                        { backgroundColor: palette.soft }
                    ]}>

                        <Text style={[
                            styles.avatarLetter,
                            { color: palette.primary }
                        ]}>
                            {avatarLetter}
                        </Text>

                    </View>

                    <Text style={[
                        styles.profileName,
                        { color: palette.text }
                    ]}>
                        {name || 'Пользователь'}
                    </Text>

                    <Text style={[
                        styles.profileLogin,
                        { color: palette.secondary }
                    ]}>
                        @{login}
                    </Text>

                </View>

                {/* Личные данные */}

                <View style={styles.section}>

                    <Text style={[
                        styles.sectionTitle,
                        { color: palette.text }
                    ]}>
                        Личные данные
                    </Text>

                    <View style={styles.inputGroup}>

                        <AuthInput
                            label="Имя"
                            placeholder="Введите имя"
                            value={name}
                            onChangeText={setName}
                        />

                        <AuthInput
                            label="Логин"
                            placeholder="Введите логин"
                            value={login}
                            onChangeText={setLogin}
                        />

                    </View>

                </View>

                {/* Интересы */}

                <View style={styles.interestsSection}>

                    <Text style={[
                        styles.sectionTitle,
                        { color: palette.text }
                    ]}>
                        Мои интересы
                    </Text>

                    <View style={styles.interestsContainer}>

                        {interestOptions.map(item => {

                            const selected =
                                interests.includes(item);

                            return (
                                <TouchableOpacity
                                    key={item}
                                    style={[
                                        styles.interestChip,
                                        {
                                            backgroundColor: selected
                                                ? palette.soft
                                                : palette.surface,

                                            borderColor: selected
                                                ? palette.primary
                                                : palette.border
                                        }
                                    ]}
                                    onPress={() => toggleInterest(item)}
                                    activeOpacity={0.75}
                                >

                                    <Text style={[
                                        styles.interestText,
                                        {
                                            color: selected
                                                ? palette.primary
                                                : palette.secondary
                                        }
                                    ]}>
                                        {item}
                                    </Text>

                                </TouchableOpacity>
                            );
                        })}

                    </View>

                </View>

                {/* Кнопки */}

                <View style={styles.bottomContainer}>

                    <TouchableOpacity
                        style={[
                            styles.saveButton,
                            { backgroundColor: palette.primary }
                        ]}
                        onPress={handleSave}
                        activeOpacity={0.8}
                    >

                        <Text style={[
                            styles.saveButtonText,
                            { color: buttonTextColor }
                        ]}>
                            Сохранить изменения
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.logoutButton,
                            { borderColor: '#C05D7D' }
                        ]}
                        onPress={handleLogout}
                        activeOpacity={0.8}
                    >

                        <Text style={styles.logoutText}>
                            Выйти из аккаунта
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
        paddingBottom: 32
    },

    backButton: {
        alignSelf: 'flex-start',
        paddingVertical: 5,
        marginBottom: 22
    },

    backText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold'
    },

    profileHeader: {
        alignItems: 'center',
        marginTop: 22,
        marginBottom: 24
    },

    avatar: {
        width: 88,
        height: 88,
        borderRadius: 44,
        justifyContent: 'center',
        alignItems: 'center'
    },

    avatarLetter: {
        fontSize: 36,
        fontFamily: 'Manrope_600SemiBold'
    },

    profileName: {
        fontSize: 22,
        fontFamily: 'Manrope_700Bold',
        marginTop: 12
    },

    profileLogin: {
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    section: {
        marginTop: 0
    },

    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 10
    },

    inputGroup: {
        gap: 12
    },

    interestsSection: {
        marginTop: 22
    },

    interestsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },

    interestChip: {
        minHeight: 34,
        paddingHorizontal: 14,
        borderRadius: 18,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    interestText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    bottomContainer: {
        marginTop: 12,
        gap: 12
    },

    saveButton: {
        width: '100%',
        height: 48,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    },

    saveButtonText: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    },

    logoutButton: {
        width: '100%',
        height: 48,
        borderRadius: 16,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    logoutText: {
        color: '#C05D7D',
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    }

});
