
import { View, StyleSheet } from 'react-native';

import {
    NavigationContainer,
    DefaultTheme,
    DarkTheme
} from '@react-navigation/native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import {
    House,
    LayoutGrid,
    Heart,
    Settings
} from 'lucide-react-native';

// Основные экраны

import HomeScreen from '../screens/HomeScreen';
import CategoriesScreen from '../screens/CategoriesScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import SettingsScreen from '../screens/SettingsScreen';

// Дополнительные настройки

import AppearanceScreen from '../screens/AppearanceScreen';
import NotificationsScreen from '../screens/NotificationsScreen';
import WidgetsScreen from '../screens/WidgetsScreen';

// Авторизация и профиль

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import ResetPasswordScreen from '../screens/ResetPasswordScreen';
import ProfileScreen from '../screens/ProfileScreen';

// Тестирование компонентов

import ComponentTestScreen from '../screens/ComponentTestScreen';
import ContentStoreTestScreen from '../screens/ContentStoreTestScreen';

// Контексты

import { useAppTheme } from '../store/ThemeContext';
import { FavoritesProvider } from '../store/FavoritesContext';
import { WidgetProvider } from '../store/WidgetContext';
import { NotificationProvider } from '../store/NotificationContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const icons = {
    Home: House,
    Categories: LayoutGrid,
    Favorites: Heart,
    Settings: Settings
};

// Нижняя панель навигации

function BottomTabs() {

    const { palette } = useAppTheme();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,

                tabBarActiveTintColor: palette.primary,
                tabBarInactiveTintColor: palette.navInactive,

                tabBarStyle: {
                    backgroundColor: palette.surface,
                    borderTopColor: palette.border,
                    borderTopWidth: 1,
                    height: 80,
                    paddingTop: 8
                },

                tabBarLabelStyle: {
                    fontSize: 12,
                    fontFamily: 'Manrope_500Medium'
                },

                tabBarIcon: ({ color, focused }) => {

                    const Icon = icons[route.name];

                    return (
                        <View
                            style={[
                                styles.iconContainer,
                                {
                                    backgroundColor: focused
                                        ? palette.soft
                                        : 'transparent'
                                }
                            ]}
                        >
                            <Icon
                                size={24}
                                color={color}
                            />
                        </View>
                    );
                }
            })}
        >

            <Tab.Screen
                name="Home"
                component={HomeScreen}
                options={{ title: 'Главная' }}
            />

            <Tab.Screen
                name="Categories"
                component={CategoriesScreen}
                options={{ title: 'Категории' }}
            />

            <Tab.Screen
                name="Favorites"
                component={FavoritesScreen}
                options={{ title: 'Избранное' }}
            />

            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{ title: 'Настройки' }}
            />

        </Tab.Navigator>
    );
}

// Главный навигатор

export default function AppNavigator() {

    const { palette, theme } = useAppTheme();

    const baseTheme = theme === 'dark'
        ? DarkTheme
        : DefaultTheme;

    const navigationTheme = {
        ...baseTheme,

        colors: {
            ...baseTheme.colors,
            primary: palette.primary,
            background: palette.background,
            card: palette.surface,
            text: palette.text,
            border: palette.border,
            notification: palette.primary
        }
    };

    return (

        <FavoritesProvider>

            <WidgetProvider>

                <NotificationProvider>

                    <NavigationContainer theme={navigationTheme}>

                        <Stack.Navigator
                            initialRouteName="Main"

                            screenOptions={{
                                headerShown: false,

                                animation: 'fade_from_bottom',
                                presentation: 'card',
                                freezeOnBlur: false,

                                contentStyle: {
                                    backgroundColor: palette.background
                                }
                            }}
                        >

                            {/* Основное приложение */}

                            <Stack.Screen
                                name="Main"
                                component={BottomTabs}
                            />

                            {/* Настройки */}

                            <Stack.Screen
                                name="Appearance"
                                component={AppearanceScreen}
                            />

                            <Stack.Screen
                                name="Notifications"
                                component={NotificationsScreen}
                            />

                            <Stack.Screen
                                name="Widgets"
                                component={WidgetsScreen}
                            />

                            {/* Профиль и авторизация */}

                            <Stack.Screen
                                name="Profile"
                                component={ProfileScreen}
                            />

                            <Stack.Screen
                                name="Login"
                                component={LoginScreen}
                            />

                            <Stack.Screen
                                name="Register"
                                component={RegisterScreen}
                            />

                            <Stack.Screen
                                name="ForgotPassword"
                                component={ForgotPasswordScreen}
                            />

                            <Stack.Screen
                                name="ResetPassword"
                                component={ResetPasswordScreen}
                            />

                            {/* Временные экраны тестирования */}

                            <Stack.Screen
                                name="InputTest"
                                component={ComponentTestScreen}
                            />

                             <Stack.Screen
                                name="ContentStoreTest"
                                component={ContentStoreTestScreen}
                            />
                            

                        </Stack.Navigator>

                    </NavigationContainer>

                </NotificationProvider>

            </WidgetProvider>

        </FavoritesProvider>

    );
}

const styles = StyleSheet.create({

    iconContainer: {
        width: 56,
        height: 32,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center'
    }

});
