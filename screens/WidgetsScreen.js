import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert
} from 'react-native';

import { Check } from 'lucide-react-native';

import BackButton from '../components/BackButton';
import AppCard from '../components/ui/AppCard';
import AppButton from '../components/ui/AppButton';

import { useAppTheme, accentOptions } from '../store/ThemeContext';
import { useWidget } from '../store/WidgetContext';

export default function WidgetsScreen({ navigation }) {

    const { palette, theme } = useAppTheme();

    const {
        config,
        updateConfig,
        saveConfig
    } = useWidget();

    const selectedAccent = accentOptions.find(
        item => item.id === config.accentId
    ) || accentOptions[0];

    const widgetBackground = selectedAccent[theme + 'Soft'];
    const widgetAccent = selectedAccent[theme];

    const buttonTextColor = theme === 'dark'
        ? palette.background
        : '#FFFFFF';

    const previewText = config.contentType === 'quotes'
        ? 'Каждый маленький шаг имеет значение.'
        : 'Я каждый день становлюсь лучше.';

    const previewCategory = config.contentType === 'quotes'
        ? 'Мотивация'
        : 'Саморазвитие';

    // Сохранение настроек

    function handleSave() {

        saveConfig();

        Alert.alert(
            'Настройки сохранены',
            'Параметры виджета сохранены.'
        );

    }

    return (

        <ScrollView
            style={[
                styles.container,
                { backgroundColor: palette.background }
            ]}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >

            {/* Кнопка возврата */}

            <BackButton
                navigation={navigation}
                title="Настройки"
            />

            {/* Заголовок */}

            <View style={styles.heading}>

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>
                    Виджеты
                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>
                    Вдохновение на главном экране.
                </Text>

            </View>

            {/* Предпросмотр */}

            <View style={styles.section}>

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.secondary }
                ]}>
                    Предпросмотр
                </Text>

                <AppCard
                    variant="default"
                    padding={15}
                    radius={23}
                    backgroundColor={widgetBackground}
                    borderColor={palette.border}
                    style={styles.previewCard}
                    contentStyle={styles.previewCardContent}
                >

                    <Text style={[
                        styles.previewBrand,
                        { color: widgetAccent }
                    ]}>
                        MindFlow  •  {config.contentType === 'quotes'
                            ? 'Цитата дня'
                            : 'Аффирмация дня'}
                    </Text>

                    <Text style={[
                        styles.previewText,
                        { color: palette.text }
                    ]}>
                        {previewText}
                    </Text>

                    <Text style={[
                        styles.previewCategory,
                        { color: palette.secondary }
                    ]}>
                        {previewCategory}
                    </Text>

                </AppCard>

            </View>

            {/* Размер виджета */}

            <View style={styles.optionSection}>

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.secondary }
                ]}>
                    Размер виджета
                </Text>

                <View style={styles.optionsRow}>

                    <TouchableOpacity
                        style={[
                            styles.optionButton,
                            {
                                backgroundColor: config.size === '2x2'
                                    ? palette.primary
                                    : palette.soft
                            }
                        ]}
                        onPress={() =>
                            updateConfig('size', '2x2')
                        }
                        activeOpacity={0.75}
                    >

                        <Text style={[
                            styles.optionText,
                            {
                                color: config.size === '2x2'
                                    ? buttonTextColor
                                    : palette.secondary
                            }
                        ]}>
                            2 на 2
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.optionButton,
                            {
                                backgroundColor: config.size === '4x2'
                                    ? palette.primary
                                    : palette.soft
                            }
                        ]}
                        onPress={() =>
                            updateConfig('size', '4x2')
                        }
                        activeOpacity={0.75}
                    >

                        <Text style={[
                            styles.optionText,
                            {
                                color: config.size === '4x2'
                                    ? buttonTextColor
                                    : palette.secondary
                            }
                        ]}>
                            4 на 2
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>

            {/* Тип контента */}

            <View style={styles.optionSection}>

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.secondary }
                ]}>
                    Тип контента
                </Text>

                <View style={styles.optionsRow}>

                    <TouchableOpacity
                        style={[
                            styles.optionButton,
                            {
                                backgroundColor: config.contentType === 'quotes'
                                    ? palette.primary
                                    : palette.soft
                            }
                        ]}
                        onPress={() =>
                            updateConfig('contentType', 'quotes')
                        }
                        activeOpacity={0.75}
                    >

                        <Text style={[
                            styles.optionText,
                            {
                                color: config.contentType === 'quotes'
                                    ? buttonTextColor
                                    : palette.secondary
                            }
                        ]}>
                            Цитаты
                        </Text>

                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.optionButton,
                            {
                                backgroundColor: config.contentType === 'affirmations'
                                    ? palette.primary
                                    : palette.soft
                            }
                        ]}
                        onPress={() =>
                            updateConfig('contentType', 'affirmations')
                        }
                        activeOpacity={0.75}
                    >

                        <Text style={[
                            styles.optionText,
                            {
                                color: config.contentType === 'affirmations'
                                    ? buttonTextColor
                                    : palette.secondary
                            }
                        ]}>
                            Аффирмации
                        </Text>

                    </TouchableOpacity>

                </View>

            </View>

            {/* Цвет виджета */}

            <View style={styles.colorSection}>

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.secondary }
                ]}>
                    Цвет виджета
                </Text>

                <View style={styles.colorsRow}>

                    {accentOptions.map(accent => {

                        const selected =
                            config.accentId === accent.id;

                        return (

                            <TouchableOpacity
                                key={accent.id}
                                style={[
                                    styles.colorButton,
                                    {
                                        backgroundColor: accent.color,
                                        borderColor: selected
                                            ? palette.text
                                            : 'transparent'
                                    }
                                ]}
                                onPress={() =>
                                    updateConfig('accentId', accent.id)
                                }
                                activeOpacity={0.75}
                            >

                                {selected && (

                                    <Check
                                        size={22}
                                        color="#17131F"
                                        strokeWidth={2.5}
                                    />

                                )}

                            </TouchableOpacity>

                        );

                    })}

                </View>

            </View>

            {/* Сохранение */}

            <AppButton
                title="Сохранить"
                variant="primary"
                size="md"
                onPress={handleSave}
                style={styles.saveButton}
            />

            <Text style={[
                styles.footerText,
                { color: palette.secondary }
            ]}>
                Добавьте виджет через меню рабочего экрана.
            </Text>

        </ScrollView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 42,
        paddingBottom: 32
    },

    heading: {
        marginTop: 24
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold'
    },

    subtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    section: {
        marginTop: 26
    },

    sectionTitle: {
        fontSize: 14,
        fontFamily: 'Manrope_500Medium',
        marginBottom: 10
    },

    previewCard: {
        height: 164
    },

    previewCardContent: {
        flex: 1,
        justifyContent: 'space-between'
    },

    previewBrand: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    previewText: {
        fontSize: 22,
        lineHeight: 30,
        fontFamily: 'Manrope_500Medium',
        textAlign: 'center',
        paddingHorizontal: 5
    },

    previewCategory: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'center'
    },

    optionSection: {
        marginTop: 24
    },

    optionsRow: {
        flexDirection: 'row',
        gap: 12
    },

    optionButton: {
        flex: 1,
        height: 42,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center'
    },

    optionText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    },

    colorSection: {
        marginTop: 24
    },

    colorsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 8,
        marginTop: 2
    },

    colorButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center'
    },

    saveButton: {
        height: 48,
        borderRadius: 15,
        marginTop: 28
    },

    footerText: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'center',
        marginTop: 22
    }

});