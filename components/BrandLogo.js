
import { View, Text, StyleSheet } from 'react-native';
import { Waves } from 'lucide-react-native';

import { useAppTheme } from '../store/ThemeContext';

export default function BrandLogo({ size = 26 }) {

    const { palette } = useAppTheme();

    return (
        <View style={styles.container}>

            <Text style={[
                styles.logo,
                {
                    fontSize: size,
                    color: palette.text
                }
            ]}>
                Mind
                <Text style={{
                    color: palette.primary,
                    fontFamily: 'Manrope_700Bold'
                }}>
                    Flow
                </Text>
            </Text>

            <Waves
                size={size + 3}
                color={palette.primary}
                strokeWidth={2.5}
            />

        </View>
    );
}

const styles = StyleSheet.create({

    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5
    },

    logo: {
        fontFamily: 'Manrope_400Regular'
    }

});
