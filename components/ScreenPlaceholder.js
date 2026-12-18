import { View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '../store/ThemeContext';

export default function ScreenPlaceholder({ title }) {
    const { palette } = useAppTheme();

    return (
        <View style={[
            styles.container,
            { backgroundColor: palette.background }
        ]}>
            <Text style={[
                styles.title,
                { color: palette.text }
            ]}>
                {title}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold'
    }
});