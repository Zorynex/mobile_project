import { TouchableOpacity, StyleSheet } from 'react-native';
import { CircleUserRound } from 'lucide-react-native';
import { useAppTheme } from '../store/ThemeContext';

export default function ProfileButton({ onPress }) {
    const { palette } = useAppTheme();

    return (
        <TouchableOpacity
            style={styles.button}
            onPress={onPress}
            activeOpacity={0.7}
            accessibilityLabel="Открыть профиль"
            accessibilityRole="button"
        >
            <CircleUserRound
                size={48}
                color={palette.primary}
                strokeWidth={2}
            />
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center'
    }
});