import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal,
    Alert
} from 'react-native';

import BackButton from '../components/BackButton';
import AppCard from '../components/ui/AppCard';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';

import {
    useNotificationSettings
} from '../store/NotificationContext';

const contentOptions = [
    { id: 'quotes', title: 'Цитаты' },
    { id: 'affirmations', title: 'Аффирмации' },
    { id: 'both', title: 'Оба' }
];

export default function NotificationsScreen({ navigation }) {

    const { palette, theme } = useAppTheme();

    const {
        config,
        updateConfig,
        saveConfig
    } = useNotificationSettings();

    const [timeModalVisible, setTimeModalVisible] = useState(false);

    const [tempHour, setTempHour] = useState('09');
    const [tempMinute, setTempMinute] = useState('00');

    const buttonTextColor = theme === 'dark'
        ? palette.background
        : '#FFFFFF';

    const switchThumbColor = theme === 'dark'
        ? '#17131F'
        : '#FFFFFF';

    const previewMessage = {
        quotes: 'Маленькая привычка — большое изменение.',
        affirmations: 'Ты способен на большее, чем думаешь.',
        both: 'Вдохновение и поддержка каждый день.'
    };

    // Открытие выбора времени

    function openTimePicker() {

        const [hour, minute] = config.time.split(':');

        setTempHour(hour);
        setTempMinute(minute);

        setTimeModalVisible(true);

    }

    // Изменение часов

    function changeHour(value) {

        setTempHour(previous => {

            const next =
                (Number(previous) + value + 24) % 24;

            return String(next).padStart(2, '0');

        });

    }

    // Изменение минут

    function changeMinute(value) {

        setTempMinute(previous => {

            const next =
                (Number(previous) + value + 60) % 60;

            return String(next).padStart(2, '0');

        });

    }

    // Подтверждение времени

    function confirmTime() {

        updateConfig(
            'time',
            `${tempHour}:${tempMinute}`
        );

        setTimeModalVisible(false);

    }

    // Сохранение настроек

    function handleSave() {

        saveConfig();

        Alert.alert(
            'Настройки сохранены',
            'Ваши настройки уведомлений успешно сохранены.'
        );

    }

    return (

        <>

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
                        Уведомления
                    </Text>

                    <Text style={[
                        styles.subtitle,
                        { color: palette.secondary }
                    ]}>
                        Пусть вдохновение приходит вовремя.
                    </Text>

                </View>

                {/* Ежедневные уведомления */}

                <AppCard
                    variant="default"
                    padding={15}
                    radius={21}
                    style={styles.notificationCard}
                    contentStyle={styles.notificationCardContent}
                >

                    <View style={styles.notificationInfo}>

                        <Text style={[
                            styles.notificationTitle,
                            { color: palette.text }
                        ]}>
                            Ежедневные уведомления
                        </Text>

                        <Text style={[
                            styles.notificationSubtitle,
                            { color: palette.secondary }
                        ]}>
                            Напоминать о цитатах
                        </Text>

                    </View>

                    {/* Переключатель */}

                    <TouchableOpacity
                        style={[
                            styles.switchTrack,
                            {
                                backgroundColor: config.enabled
                                    ? palette.primary
                                    : palette.border
                            }
                        ]}
                        onPress={() =>
                            updateConfig(
                                'enabled',
                                !config.enabled
                            )
                        }
                        activeOpacity={0.8}
                        accessibilityRole="switch"
                        accessibilityState={{
                            checked: config.enabled
                        }}
                    >

                        <View style={[
                            styles.switchThumb,
                            {
                                backgroundColor: switchThumbColor,
                                alignSelf: config.enabled
                                    ? 'flex-end'
                                    : 'flex-start'
                            }
                        ]}/>

                    </TouchableOpacity>

                </AppCard>

                {/* Время напоминания */}

                <View style={styles.timeSection}>

                    <Text style={[
                        styles.sectionTitle,
                        { color: palette.text }
                    ]}>
                        Время напоминания
                    </Text>

                    <AppCard
                        variant="default"
                        padding={0}
                        radius={21}
                        style={[
                            styles.timeCard,
                            {
                                opacity: config.enabled
                                    ? 1
                                    : 0.55
                            }
                        ]}
                        contentStyle={styles.timeCardContent}
                        onPress={openTimePicker}
                        accessibilityLabel="Изменить время напоминания"
                    >

                        <View>

                            <Text style={[
                                styles.timeValue,
                                { color: palette.text }
                            ]}>
                                {config.time}
                            </Text>

                            <Text style={[
                                styles.timeDescription,
                                { color: palette.secondary }
                            ]}>
                                Каждый день
                            </Text>

                        </View>

                        <Text style={[
                            styles.editText,
                            { color: palette.primary }
                        ]}>
                            Изменить
                        </Text>

                    </AppCard>

                </View>

                {/* Что присылать */}

                <View style={styles.contentSection}>

                    <Text style={[
                        styles.sectionTitle,
                        { color: palette.text }
                    ]}>
                        Что присылать
                    </Text>

                    <View style={styles.contentOptions}>

                        {contentOptions.map(option => {

                            const selected =
                                config.contentType === option.id;

                            return (

                                <TouchableOpacity
                                    key={option.id}
                                    style={[
                                        styles.contentButton,
                                        {
                                            backgroundColor: selected
                                                ? palette.primary
                                                : palette.soft
                                        }
                                    ]}
                                    onPress={() =>
                                        updateConfig(
                                            'contentType',
                                            option.id
                                        )
                                    }
                                    activeOpacity={0.75}
                                >

                                    <Text style={[
                                        styles.contentButtonText,
                                        {
                                            color: selected
                                                ? buttonTextColor
                                                : palette.secondary
                                        }
                                    ]}>
                                        {option.title}
                                    </Text>

                                </TouchableOpacity>

                            );

                        })}

                    </View>

                </View>

                {/* Информационная карточка */}

                <AppCard
                    variant="soft"
                    padding={0}
                    radius={17}
                    style={styles.infoCard}
                    contentStyle={styles.infoCardContent}
                >

                    <Text style={[
                        styles.infoTitle,
                        { color: palette.primary }
                    ]}>
                        {previewMessage[config.contentType]}
                    </Text>

                    <Text style={[
                        styles.infoDescription,
                        { color: palette.secondary }
                    ]}>
                        Время можно изменить в любой момент.
                    </Text>

                </AppCard>

                {/* Сохранение */}

                <AppButton
                    title="Сохранить"
                    variant="primary"
                    size="md"
                    onPress={handleSave}
                    style={styles.saveButton}
                />

            </ScrollView>

            {/* Модальное окно выбора времени */}

            <Modal
                visible={timeModalVisible}
                transparent
                animationType="fade"
                statusBarTranslucent
                onRequestClose={() =>
                    setTimeModalVisible(false)
                }
            >

                <View style={styles.modalOverlay}>

                    <AppCard
                        variant="default"
                        padding={22}
                        radius={24}
                        style={styles.modalCard}
                    >

                        <Text style={[
                            styles.modalTitle,
                            { color: palette.text }
                        ]}>
                            Время напоминания
                        </Text>

                        <Text style={[
                            styles.modalSubtitle,
                            { color: palette.secondary }
                        ]}>
                            Выберите удобное время
                        </Text>

                        <View style={styles.timePickerRow}>

                            {/* Часы */}

                            <View style={styles.timeColumn}>

                                <TouchableOpacity
                                    style={[
                                        styles.timeArrow,
                                        {
                                            backgroundColor:
                                                palette.soft
                                        }
                                    ]}
                                    onPress={() => changeHour(1)}
                                >

                                    <Text style={[
                                        styles.arrowText,
                                        { color: palette.primary }
                                    ]}>
                                        +
                                    </Text>

                                </TouchableOpacity>

                                <Text style={[
                                    styles.pickerNumber,
                                    { color: palette.text }
                                ]}>
                                    {tempHour}
                                </Text>

                                <TouchableOpacity
                                    style={[
                                        styles.timeArrow,
                                        {
                                            backgroundColor:
                                                palette.soft
                                        }
                                    ]}
                                    onPress={() => changeHour(-1)}
                                >

                                    <Text style={[
                                        styles.arrowText,
                                        { color: palette.primary }
                                    ]}>
                                        −
                                    </Text>

                                </TouchableOpacity>

                            </View>

                            <Text style={[
                                styles.timeColon,
                                { color: palette.text }
                            ]}>
                                :
                            </Text>

                            {/* Минуты */}

                            <View style={styles.timeColumn}>

                                <TouchableOpacity
                                    style={[
                                        styles.timeArrow,
                                        {
                                            backgroundColor:
                                                palette.soft
                                        }
                                    ]}
                                    onPress={() => changeMinute(1)}
                                >

                                    <Text style={[
                                        styles.arrowText,
                                        { color: palette.primary }
                                    ]}>
                                        +
                                    </Text>

                                </TouchableOpacity>

                                <Text style={[
                                    styles.pickerNumber,
                                    { color: palette.text }
                                ]}>
                                    {tempMinute}
                                </Text>

                                <TouchableOpacity
                                    style={[
                                        styles.timeArrow,
                                        {
                                            backgroundColor:
                                                palette.soft
                                        }
                                    ]}
                                    onPress={() => changeMinute(-1)}
                                >

                                    <Text style={[
                                        styles.arrowText,
                                        { color: palette.primary }
                                    ]}>
                                        −
                                    </Text>

                                </TouchableOpacity>

                            </View>

                        </View>

                        {/* Кнопки модального окна */}

                        <View style={styles.modalActions}>

                            <AppButton
                                title="Отмена"
                                variant="secondary"
                                size="md"
                                style={styles.modalButton}
                                onPress={() =>
                                    setTimeModalVisible(false)
                                }
                            />

                            <AppButton
                                title="Готово"
                                variant="primary"
                                size="md"
                                style={styles.modalButton}
                                onPress={confirmTime}
                            />

                        </View>

                    </AppCard>

                </View>

            </Modal>

        </>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 42,
        paddingBottom: 36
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

    notificationCard: {
        marginTop: 29
    },

    notificationCardContent: {
        minHeight: 56,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    notificationInfo: {
        flex: 1,
        paddingRight: 8
    },

    notificationTitle: {
        fontSize: 15,
        fontFamily: 'Manrope_600SemiBold'
    },

    notificationSubtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 7
    },

    switchTrack: {
        width: 52,
        height: 30,
        borderRadius: 16,
        padding: 3,
        justifyContent: 'center'
    },

    switchThumb: {
        width: 24,
        height: 24,
        borderRadius: 12
    },

    timeSection: {
        marginTop: 33
    },

    sectionTitle: {
        fontSize: 15,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 13
    },

    timeCard: {
        paddingHorizontal: 15,
        paddingVertical: 10
    },

    timeCardContent: {
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },

    timeValue: {
        fontSize: 32,
        lineHeight: 39,
        fontFamily: 'Manrope_700Bold'
    },

    timeDescription: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    editText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium',
        paddingHorizontal: 4
    },

    contentSection: {
        marginTop: 32
    },

    contentOptions: {
        flexDirection: 'row',
        gap: 8
    },

    contentButton: {
        flex: 1,
        height: 40,
        borderRadius: 22,
        justifyContent: 'center',
        alignItems: 'center'
    },

    contentButtonText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    infoCard: {
        paddingHorizontal: 16,
        paddingVertical: 13,
        marginTop: 34
    },

    infoCardContent: {
        minHeight: 60,
        justifyContent: 'center'
    },

    infoTitle: {
        fontSize: 13,
        lineHeight: 20,
        fontFamily: 'Manrope_600SemiBold'
    },

    infoDescription: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4
    },

    saveButton: {
        height: 48,
        borderRadius: 15,
        marginTop: 52
    },

    // Модальное окно

    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24
    },

    modalCard: {
        width: '100%',
        maxWidth: 360
    },

    modalTitle: {
        fontSize: 19,
        fontFamily: 'Manrope_700Bold',
        textAlign: 'center'
    },

    modalSubtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'center',
        marginTop: 6
    },

    timePickerRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 18,
        marginTop: 25,
        marginBottom: 25
    },

    timeColumn: {
        alignItems: 'center',
        gap: 12
    },

    timeArrow: {
        width: 54,
        height: 42,
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center'
    },

    arrowText: {
        fontSize: 24,
        fontFamily: 'Manrope_600SemiBold'
    },

    pickerNumber: {
        fontSize: 36,
        fontFamily: 'Manrope_700Bold'
    },

    timeColon: {
        fontSize: 30,
        fontFamily: 'Manrope_700Bold'
    },

    modalActions: {
        flexDirection: 'row',
        gap: 10
    },

    modalButton: {
        flex: 1,
        height: 46,
        borderRadius: 14
    }

});