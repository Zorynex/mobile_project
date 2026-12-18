
import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import { Eye, EyeOff } from 'lucide-react-native';
import { useAppTheme } from '../store/ThemeContext';

export default function AuthInput({
    label,
    placeholder,
    value,
    onChangeText,
    secure = false
}) {
    const { palette } = useAppTheme();

    const [passwordVisible, setPasswordVisible] = useState(false);
    const [focused, setFocused] = useState(false);

    return (
        <View style={styles.container}>

            <Text style={[
                styles.label,
                { color: palette.text }
            ]}>
                {label}
            </Text>

            <View style={[
                styles.inputContainer,
                {
                    backgroundColor: palette.surface,
                    borderColor: focused
                        ? palette.primary
                        : palette.border
                }
            ]}>

                <TextInput
                    style={[
                        styles.input,
                        { color: palette.text }
                    ]}
                    placeholder={placeholder}
                    placeholderTextColor={palette.secondary}
                    value={value}
                    onChangeText={onChangeText}
                    secureTextEntry={secure && !passwordVisible}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                {secure && (
                    <TouchableOpacity
                        onPress={() =>
                            setPasswordVisible(!passwordVisible)
                        }
                        style={styles.eyeButton}
                        accessibilityLabel={
                            passwordVisible
                                ? 'Скрыть пароль'
                                : 'Показать пароль'
                        }
                    >
                        {passwordVisible ? (
                            <EyeOff
                                size={20}
                                color={palette.secondary}
                            />
                        ) : (
                            <Eye
                                size={20}
                                color={palette.secondary}
                            />
                        )}
                    </TouchableOpacity>
                )}

            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: 16
    },

    label: {
        fontSize: 13,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 6
    },

    inputContainer: {
        height: 48,
        borderRadius: 14,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14
    },

    input: {
        flex: 1,
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        paddingVertical: 0
    },

    eyeButton: {
        padding: 6,
        marginLeft: 8
    }
});
