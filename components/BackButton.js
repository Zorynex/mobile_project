
import {
    Text,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import { ChevronLeft } from 'lucide-react-native';
import { useAppTheme } from '../store/ThemeContext';

export default function BackButton({
    navigation,
    title = 'Назад',
    color,
    style
}) {

    const { palette } = useAppTheme();

    const buttonColor = color || palette.primary;

    return (
        <TouchableOpacity
            style={[styles.button, style]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel={title}
        >

            <ChevronLeft
                size={18}
                color={buttonColor}
                strokeWidth={2}
            />

            <Text style={[
                styles.text,
                { color: buttonColor }
            ]}>
                {title}
            </Text>

        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({

    button: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        minHeight: 44,
        gap: 4
    },

    text: {
        fontSize: 14,
        fontFamily: 'Manrope_500Medium'
    }

});
