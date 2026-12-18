import {
    View,
    Text,
    StyleSheet
} from 'react-native';

import {
    Palette,
    Bell,
    LayoutDashboard,
    ChevronRight
} from 'lucide-react-native';

import { useAppTheme } from '../store/ThemeContext';

import AppHeader from '../components/AppHeader';
import AppCard from '../components/ui/AppCard';

export default function SettingsScreen({ navigation }) {

    const { palette } = useAppTheme();

    const settings = [
        {
            title: 'Оформление',
            screen: 'Appearance',
            icon: Palette
        },
        {
            title: 'Уведомления',
            screen: 'Notifications',
            icon: Bell
        },
        {
            title: 'Виджеты',
            screen: 'Widgets',
            icon: LayoutDashboard
        }
    ];

    return (

        <View style={[
            styles.container,
            { backgroundColor: palette.background }
        ]}>

            <AppHeader navigation={navigation} />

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
                            contentStyle={styles.settingsItemContent}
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

        </View>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        paddingTop: 48,
        paddingHorizontal: 20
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
    }

});