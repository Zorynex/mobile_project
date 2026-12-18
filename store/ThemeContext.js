
import React, {
    createContext,
    useContext,
    useState,
    useEffect
} from 'react';

import { useColorScheme } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { colors } from '../constants/colors';

export const accentOptions = [
    {
        id: 'lavender',
        name: 'Лавандовый',
        color: '#8B61D4',
        light: '#7959C2',
        dark: '#A78BFA',
        lightSoft: '#F0EAFE',
        darkSoft: '#363044',
        lightBackground: '#F8F7FC',
        darkBackground: '#14121C',
        lightSurface: '#FFFFFF',
        darkSurface: '#211D2D',
        lightBorder: '#E8E3F0',
        darkBorder: '#393345',
        lightMuted: '#9584B5',
        darkMuted: '#B9A6DF'
    },
    {
        id: 'pink',
        name: 'Розовый',
        color: '#C96F98',
        light: '#B95D87',
        dark: '#D982A7',
        lightSoft: '#F9EAF0',
        darkSoft: '#402633',
        lightBackground: '#FCF5F8',
        darkBackground: '#1A1219',
        lightSurface: '#FFFCFD',
        darkSurface: '#291D26',
        lightBorder: '#F0DFE7',
        darkBorder: '#44313D',
        lightMuted: '#AD788F',
        darkMuted: '#D5A0B8'
    },
    {
        id: 'blue',
        name: 'Голубой',
        color: '#5598C5',
        light: '#397FA8',
        dark: '#68A9D1',
        lightSoft: '#E6F3FA',
        darkSoft: '#203746',
        lightBackground: '#F3F8FC',
        darkBackground: '#111923',
        lightSurface: '#FBFDFF',
        darkSurface: '#1C2630',
        lightBorder: '#DFEAF2',
        darkBorder: '#344654',
        lightMuted: '#668DA8',
        darkMuted: '#9BC5DF'
    },
    {
        id: 'mint',
        name: 'Мятный',
        color: '#58A88F',
        light: '#398B73',
        dark: '#70BDA4',
        lightSoft: '#E6F5EF',
        darkSoft: '#203A32',
        lightBackground: '#F3F9F6',
        darkBackground: '#111B18',
        lightSurface: '#FBFEFC',
        darkSurface: '#1D2925',
        lightBorder: '#DFEEE7',
        darkBorder: '#34483F',
        lightMuted: '#648F80',
        darkMuted: '#9BCDBB'
    },
    {
        id: 'sand',
        name: 'Песочный',
        color: '#C99655',
        light: '#B17B3E',
        dark: '#D3A064',
        lightSoft: '#F8EFE2',
        darkSoft: '#403326',
        lightBackground: '#FAF7F1',
        darkBackground: '#1C1712',
        lightSurface: '#FFFDFA',
        darkSurface: '#2B241B',
        lightBorder: '#EEE5D8',
        darkBorder: '#493C2D',
        lightMuted: '#9A805F',
        darkMuted: '#D0B18A'
    }
];

export function buildPalette(theme, accentId) {
    const accent = accentOptions.find(
        item => item.id === accentId
    ) || accentOptions[0];

    return {
        ...colors[theme],

        primary: accent[theme],
        soft: accent[theme + 'Soft'],

        background: accent[theme + 'Background'],
        surface: accent[theme + 'Surface'],
        border: accent[theme + 'Border'],

        navInactive: accent[theme + 'Muted']
    };
}

const ThemeContext = createContext(null);

const STORAGE_KEY = 'mindflow_appearance';

export function ThemeProvider({ children }) {
    const systemTheme = useColorScheme();

    const [themeMode, setThemeMode] = useState('dark');
    const [accentName, setAccentName] = useState('lavender');

    const [settingsLoaded, setSettingsLoaded] = useState(false);

    // Загрузка сохранённых настроек
    useEffect(() => {

        async function loadSettings() {
            try {
                const saved = await AsyncStorage.getItem(
                    STORAGE_KEY
                );

                if (saved) {
                    const settings = JSON.parse(saved);

                    if (['light', 'dark', 'system'].includes(
                        settings.themeMode
                    )) {
                        setThemeMode(settings.themeMode);
                    }

                    if (accentOptions.some(
                        item => item.id === settings.accentName
                    )) {
                        setAccentName(settings.accentName);
                    }
                }

            } catch (error) {
                console.log(
                    'Ошибка загрузки настроек:',
                    error
                );

            } finally {
                setSettingsLoaded(true);
            }
        }

        loadSettings();

    }, []);

    // Сохранение настроек при изменении
    useEffect(() => {

        if (!settingsLoaded) {
            return;
        }

        async function saveSettings() {
            try {
                const settings = {
                    themeMode,
                    accentName
                };

                await AsyncStorage.setItem(
                    STORAGE_KEY,
                    JSON.stringify(settings)
                );

            } catch (error) {
                console.log(
                    'Ошибка сохранения настроек:',
                    error
                );
            }
        }

        saveSettings();

    }, [themeMode, accentName, settingsLoaded]);

    const theme = themeMode === 'system'
        ? (systemTheme === 'dark' ? 'dark' : 'light')
        : themeMode;

    const palette = buildPalette(theme, accentName);

    return (
        <ThemeContext.Provider value={{
            theme,
            themeMode,
            setThemeMode,
            setTheme: setThemeMode,
            accentName,
            setAccentName,
            palette,
            settingsLoaded
        }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useAppTheme() {
    const context = useContext(ThemeContext);

    if (!context) {
        throw new Error(
            'useAppTheme must be used inside ThemeProvider'
        );
    }

    return context;
}
