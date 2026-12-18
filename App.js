
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';

import { useFonts } from 'expo-font';

import {
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold
} from '@expo-google-fonts/manrope';

import AppNavigator from './navigation/AppNavigator';
import SplashScreen from './screens/SplashScreen';

import {
    ThemeProvider,
    useAppTheme
} from './store/ThemeContext';

function AppContent() {
    const { settingsLoaded, palette } = useAppTheme();

    const [showSplash, setShowSplash] = useState(true);

    // Ожидаем загрузку сохранённых настроек
    if (!settingsLoaded) {
        return null;
    }

    return (
        <View style={[
            styles.container,
            { backgroundColor: palette.background }
        ]}>

            <View style={styles.navigationContainer}>
                <AppNavigator />
            </View>

            {showSplash && (
                <View style={styles.splashOverlay}>
                    <SplashScreen
                        onFinish={() => setShowSplash(false)}
                    />
                </View>
            )}

        </View>
    );
}

export default function App() {

    const [fontsLoaded] = useFonts({
        Manrope_400Regular,
        Manrope_500Medium,
        Manrope_600SemiBold,
        Manrope_700Bold
    });

    if (!fontsLoaded) {
        return null;
    }

    return (
        <ThemeProvider>
            <AppContent />
        </ThemeProvider>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: 'relative'
    },

    navigationContainer: {
        flex: 1
    },

    splashOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 999,
        elevation: 999
    }
});
