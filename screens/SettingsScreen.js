import React, {
    useState,
    useCallback
} from 'react';

import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    ActivityIndicator,
    AppState
} from 'react-native';

import { useFocusEffect } from '@react-navigation/native';

import {
    Palette,
    ChevronRight,
    Wifi,
    WifiOff,
    Info
} from 'lucide-react-native';

import { useAppTheme } from '../store/ThemeContext';
import { useContentStore } from '../store/useContentStore';

import AppHeader from '../components/AppHeader';
import AppCard from '../components/ui/AppCard';

// Адрес проверки подключения

const STATUS_API_URL =
    'https://mindflow-api-ayv3.onrender.com/api/db-test';

export default function SettingsScreen({ navigation }) {

    const { palette, theme } = useAppTheme();

    const hasCachedContent = useContentStore(
        state => state.hasCachedContent
    );

    const [connectionStatus, setConnectionStatus] =
        useState('checking');

    const settings = [

        {
            title: 'Оформление',
            screen: 'Appearance',
            icon: Palette
        },

        {
            title: 'О приложении',
            screen: 'About',
            icon: Info
        }

    ];

    // Проверка подключения к серверу

    useFocusEffect(

        useCallback(() => {

            let active = true;
            let checking = false;
            let controller = null;
            let timeout = null;

            async function checkConnection() {

                if (!active || checking) {
                    return;
                }

                checking = true;

                controller = new AbortController();

                timeout = setTimeout(() => {
                    controller.abort();
                }, 20000);

                try {

                    const response = await fetch(
                        STATUS_API_URL,
                        {
                            method: 'GET',
                            headers: {
                                Accept: 'application/json'
                            },
                            signal: controller.signal
                        }
                    );

                    if (!response.ok) {
                        throw new Error(
                            'Сервер недоступен'
                        );
                    }

                    const data = await response.json();

                    if (data.status !== 'success') {
                        throw new Error(
                            'База данных недоступна'
                        );
                    }

                    if (active) {
                        setConnectionStatus('online');
                    }

                } catch {

                    if (active) {
                        setConnectionStatus('offline');
                    }

                } finally {

                    clearTimeout(timeout);

                    controller = null;
                    checking = false;

                }

            }

            // Проверка при открытии настроек

            setConnectionStatus('checking');

            void checkConnection();

            // Повторная проверка

            const interval = setInterval(() => {

                if (AppState.currentState === 'active') {
                    void checkConnection();
                }

            }, 30000);

            // Проверка при возвращении в приложение

            const subscription = AppState.addEventListener(
                'change',
                nextState => {

                    if (nextState === 'active') {
                        void checkConnection();
                    }

                }
            );

            // Очистка после выхода с экрана

            return () => {

                active = false;

                clearInterval(interval);
                clearTimeout(timeout);

                controller?.abort();

                subscription.remove();

            };

        }, [])

    );

    // Оформление статуса подключения

    const isOnline = connectionStatus === 'online';

    const isChecking = connectionStatus === 'checking';

    const statusColor = isChecking
        ? palette.secondary
        : isOnline
            ? theme === 'dark'
                ? '#70BDA4'
                : '#398B73'
            : theme === 'dark'
                ? '#D982A7'
                : '#B95D87';

    const statusTitle = isChecking
        ? 'Проверка подключения...'
        : isOnline
            ? 'Онлайн'
            : 'Офлайн';

    const statusDescription = isChecking
        ? 'Проверяем доступность сервера'
        : isOnline
            ? 'Сервер доступен'
            : hasCachedContent
                ? 'Доступны сохранённые материалы'
                : 'Сервер недоступен, кеш отсутствует';

    const ConnectionIcon = isOnline
        ? Wifi
        : WifiOff;

    return (

        <View style={[
            styles.container,
            {
                backgroundColor: palette.background
            }
        ]}>

            <AppHeader navigation={navigation} />

            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
            >

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>

                    Настройки

                </Text>

                {/* Список настроек */}

                <View style={styles.settingsList}>

                    {settings.map(item => {

                        const Icon = item.icon;

                        return (

                            <AppCard
                                key={item.screen}
                                variant="default"
                                padding={0}
                                radius={16}
                                style={styles.settingsItem}
                                contentStyle={
                                    styles.settingsItemContent
                                }
                                onPress={() =>
                                    navigation.navigate(item.screen)
                                }
                                accessibilityLabel={item.title}
                            >

                                <Icon
                                    size={24}
                                    color={palette.primary}
                                />

                                <Text style={[
                                    styles.itemText,
                                    { color: palette.text }
                                ]}>

                                    {item.title}

                                </Text>

                                <ChevronRight
                                    size={20}
                                    color={palette.secondary}
                                />

                            </AppCard>

                        );

                    })}

                </View>

                {/* Состояние подключения */}

                <AppCard
                    variant="default"
                    padding={14}
                    radius={16}
                    style={styles.connectionCard}
                    contentStyle={styles.connectionContent}
                >

                    <View style={[
                        styles.connectionIcon,
                        { backgroundColor: palette.soft }
                    ]}>

                        {isChecking ? (

                            <ActivityIndicator
                                size="small"
                                color={statusColor}
                            />

                        ) : (

                            <ConnectionIcon
                                size={23}
                                color={statusColor}
                            />

                        )}

                    </View>

                    <View style={styles.connectionInfo}>

                        <Text style={[
                            styles.connectionTitle,
                            { color: palette.text }
                        ]}>

                            {statusTitle}

                        </Text>

                        <Text style={[
                            styles.connectionDescription,
                            { color: palette.secondary }
                        ]}>

                            {statusDescription}

                        </Text>

                    </View>

                    {!isChecking && (

                        <View style={[
                            styles.statusDot,
                            { backgroundColor: statusColor }
                        ]} />

                    )}

                </AppCard>

            </ScrollView>

        </View>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        paddingTop: 48,
        paddingHorizontal: 20
    },

    scrollView: {
        flex: 1
    },

    content: {
        paddingBottom: 24
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold',
        marginTop: 32,
        marginBottom: 24
    },

    settingsList: {
        gap: 12
    },

    settingsItem: {
        height: 64,
        paddingHorizontal: 16
    },

    settingsItemContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 14
    },

    itemText: {
        flex: 1,
        fontSize: 15,
        fontFamily: 'Manrope_500Medium'
    },

    connectionCard: {
        marginTop: 24
    },

    connectionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12
    },

    connectionIcon: {
        width: 44,
        height: 44,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center'
    },

    connectionInfo: {
        flex: 1
    },

    connectionTitle: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    },

    connectionDescription: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        marginTop: 3
    },

    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4
    }

});