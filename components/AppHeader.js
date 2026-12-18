import { View, StyleSheet } from 'react-native';
import BrandLogo from './BrandLogo';
import ProfileButton from './ProfileButton';

export default function AppHeader({ navigation }) {
    return (
        <View style={styles.header}>
            <BrandLogo size={27} />

            <ProfileButton
                onPress={() => navigation.navigate('Profile')}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%'
    }
});