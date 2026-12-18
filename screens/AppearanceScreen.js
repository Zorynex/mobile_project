import React, { useState, useEffect } from 'react';

import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    useColorScheme
} from 'react-native';

import BackButton from '../components/BackButton';
import AppCard from '../components/ui/AppCard';

import {
    useAppTheme,
    accentOptions,
    buildPalette
} from '../store/ThemeContext';

const themeOptions = [
    { id: 'light', name: 'Светлая' },
    { id: 'dark', name: 'Тёмная' },
    { id: 'system', name: 'Системная' }
];

export default function AppearanceScreen({ navigation }) {

    const {
        themeMode,
        setThemeMode,
        accentName,
        setAccentName
    } = useAppTheme();

    const systemTheme = useColorScheme();

    const [draftTheme, setDraftTheme] = useState(themeMode);
    const [draftAccent, setDraftAccent] = useState(accentName);

    useEffect(() => {

        setDraftTheme(themeMode);
        setDraftAccent(accentName);

    }, [themeMode, accentName]);

    const previewTheme = draftTheme === 'system'
        ? (systemTheme === 'dark' ? 'dark' : 'light')
        : draftTheme;

    const draftPalette = buildPalette(
        previewTheme,
        draftAccent
    );

    // Применение выбранных настроек

    function applySettings() {

        setThemeMode(draftTheme);
        setAccentName(draftAccent);

    }

    return (

        <ScrollView
            style={[
                styles.container,
                { backgroundColor: draftPalette.background }
            ]}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >

            {/* Кнопка возврата */}

            <BackButton
                navigation={navigation}
                title="Настройки"
                color={draftPalette.primary}
                style={styles.backButton}
            />

            {/* Заголовок */}

            <Text style={[
                styles.title,
                { color: draftPalette.text }
            ]}>
                Оформление
            </Text>

            <Text style={[
                styles.subtitle,
                { color: draftPalette.secondary }
            ]}>
                Выберите комфортный для себя стиль.
            </Text>

            {/* Выбор темы */}

            <Text style={[
                styles.sectionTitle,
                { color: draftPalette.text }
            ]}>
                Тема приложения
            </Text>

            <View style={styles.themeRow}>

                {themeOptions.map(option => {

                    const selected =
                        draftTheme === option.id;

                    const cardTheme = option.id === 'system'
                        ? (systemTheme === 'dark' ? 'dark' : 'light')
                        : option.id;

                    const miniPalette = buildPalette(
                        cardTheme,
                        draftAccent
                    );

                    return (

                        <AppCard
                            key={option.id}
                            variant="default"
                            padding={8}
                            radius={16}
                            backgroundColor={draftPalette.surface}
                            borderColor={
                                selected
                                    ? draftPalette.primary
                                    : draftPalette.border
                            }
                            style={styles.themeCard}
                            contentStyle={styles.themeCardContent}
                            onPress={() => setDraftTheme(option.id)}
                            accessibilityLabel={option.name}
                        >

                            {/* Миниатюра темы */}

                            <View style={[
                                styles.miniPreview,
                                {
                                    backgroundColor:
                                        miniPalette.background
                                }
                            ]}>

                                <View style={[
                                    styles.miniLine,
                                    {
                                        backgroundColor:
                                            miniPalette.primary,
                                        width: '75%'
                                    }
                                ]}/>

                                <View style={[
                                    styles.miniLine,
                                    {
                                        backgroundColor:
                                            miniPalette.soft,
                                        width: '90%',
                                        height: 15
                                    }
                                ]}/>

                                <View style={[
                                    styles.miniLine,
                                    {
                                        backgroundColor:
                                            miniPalette.primary,
                                        width: '85%'
                                    }
                                ]}/>

                            </View>

                            <Text style={[
                                styles.themeName,
                                {
                                    color: selected
                                        ? draftPalette.primary
                                        : draftPalette.secondary
                                }
                            ]}>
                                {option.name}
                            </Text>

                        </AppCard>

                    );

                })}

            </View>

            {/* Цветовой акцент */}

            <Text style={[
                styles.sectionTitle,
                { color: draftPalette.text }
            ]}>
                Цветовой акцент
            </Text>

            <View style={styles.accentRow}>

                {accentOptions.map(option => {

                    const selected =
                        draftAccent === option.id;

                    return (

                        <TouchableOpacity
                            key={option.id}
                            style={styles.accentItem}
                            onPress={() => setDraftAccent(option.id)}
                        >

                            <View style={[
                                styles.colorCircle,
                                {
                                    backgroundColor: option.color,
                                    borderColor: selected
                                        ? draftPalette.text
                                        : 'transparent'
                                }
                            ]}/>

                            <Text style={[
                                styles.accentLabel,
                                { color: draftPalette.secondary }
                            ]}>
                                {option.name}
                            </Text>

                        </TouchableOpacity>

                    );

                })}

            </View>

            {/* Предпросмотр */}

            <Text style={[
                styles.sectionTitle,
                { color: draftPalette.text }
            ]}>
                Предпросмотр
            </Text>

            <AppCard
                variant="default"
                padding={16}
                radius={20}
                backgroundColor={draftPalette.surface}
                borderColor={draftPalette.border}
                style={styles.previewCard}
            >

                <Text style={[
                    styles.category,
                    { color: draftPalette.primary }
                ]}>
                    Мотивация
                </Text>

                <Text style={[
                    styles.quote,
                    { color: draftPalette.text }
                ]}>
                    Всё начинается с маленького шага.
                </Text>

            </AppCard>

            {/* Применить */}

            <TouchableOpacity
                style={[
                    styles.applyButton,
                    { backgroundColor: draftPalette.primary }
                ]}
                onPress={applySettings}
                activeOpacity={0.8}
            >

                <Text style={[
                    styles.applyText,
                    {
                        color: previewTheme === 'dark'
                            ? draftPalette.background
                            : '#FFFFFF'
                    }
                ]}>
                    Применить
                </Text>

            </TouchableOpacity>

        </ScrollView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 24,
        paddingBottom: 35
    },

    backButton: {
        marginBottom: 26
    },

    title: {
        fontSize: 27,
        fontFamily: 'Manrope_700Bold'
    },

    subtitle: {
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4,
        marginBottom: 32
    },

    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 14
    },

    themeRow: {
        flexDirection: 'row',
        gap: 9,
        marginBottom: 30
    },

    themeCard: {
        flex: 1,
        borderWidth: 1.5
    },

    themeCardContent: {
        alignItems: 'center'
    },

    miniPreview: {
        width: '100%',
        height: 80,
        borderRadius: 11,
        padding: 8,
        justifyContent: 'space-around'
    },

    miniLine: {
        height: 7,
        borderRadius: 5
    },

    themeName: {
        fontSize: 11,
        fontFamily: 'Manrope_500Medium',
        marginTop: 9
    },

    accentRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 30
    },

    accentItem: {
        alignItems: 'center',
        flex: 1
    },

    colorCircle: {
        width: 43,
        height: 43,
        borderRadius: 22,
        borderWidth: 2,
        marginBottom: 7
    },

    accentLabel: {
        fontSize: 10,
        fontFamily: 'Manrope_400Regular'
    },

    previewCard: {
        minHeight: 115,
        marginBottom: 38
    },

    category: {
        fontSize: 12,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 9
    },

    quote: {
        fontSize: 19,
        lineHeight: 27,
        fontFamily: 'Manrope_500Medium'
    },

    applyButton: {
        height: 48,
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center'
    },

    applyText: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    }

});