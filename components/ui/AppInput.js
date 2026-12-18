
import React, { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet
} from 'react-native';

import {
    Eye,
    EyeOff
} from 'lucide-react-native';

import { useAppTheme } from '../../store/ThemeContext';

export default function AppInput({

    label,
    placeholder = '',

    value = '',
    onChangeText,

    secure = false,

    error = null,
    helperText = null,

    leftIcon = null,
    rightIcon = null,

    multiline = false,
    numberOfLines = 4,

    maxLength,
    showCharacterCount = false,

    disabled = false,
    editable = true,

    keyboardType = 'default',
    autoCapitalize,
    autoCorrect = false,

    returnKeyType,
    onSubmitEditing,

    onFocus,
    onBlur,

    style,
    inputStyle

}) {

    const { palette, theme } = useAppTheme();

    const [focused, setFocused] = useState(false);
    const [passwordVisible, setPasswordVisible] = useState(false);

    const isEditable = editable && !disabled;

    const errorColor = palette.error ||
        (theme === 'dark' ? '#FF7777' : '#C64545');

    // Цвет рамки

    const borderColor = error
        ? errorColor
        : focused
            ? palette.primary
            : palette.border;

    // Цвет фона

    const backgroundColor = disabled
        ? palette.soft
        : palette.surface;

    // Цвет текста

    const textColor = disabled
        ? palette.navInactive
        : palette.text;

    // Размер иконок

    const iconSize = 19;

    // Универсальное отображение иконок

    function renderIcon(icon, color) {

        if (!icon) {
            return null;
        }

        if (React.isValidElement(icon)) {
            return React.cloneElement(icon, {
                size: iconSize,
                color
            });
        }

        return React.createElement(icon, {
            size: iconSize,
            color
        });

    }

    return (

        <View style={[
            styles.container,
            style
        ]}>

            {/* Подпись */}

            {label && (

                <Text style={[
                    styles.label,
                    { color: palette.text }
                ]}>
                    {label}
                </Text>

            )}

            {/* Поле ввода */}

            <View style={[
                styles.inputContainer,
                {
                    backgroundColor,
                    borderColor,

                    minHeight: multiline ? 120 : 50,

                    alignItems: multiline
                        ? 'flex-start'
                        : 'center',

                    paddingVertical: multiline ? 10 : 0
                }
            ]}>

                {/* Левая иконка */}

                {leftIcon && (

                    <View style={[
                        styles.leftIcon,
                        {
                            marginTop: multiline ? 5 : 0
                        }
                    ]}>
                        {renderIcon(
                            leftIcon,
                            palette.secondary
                        )}
                    </View>

                )}

                {/* TextInput */}

                <TextInput

                    style={[
                        styles.input,
                        {
                            color: textColor,

                            minHeight: multiline ? 96 : 48,

                            textAlignVertical: multiline
                                ? 'top'
                                : 'center'
                        },
                        inputStyle
                    ]}

                    placeholder={placeholder}

                    placeholderTextColor={
                        palette.secondary
                    }

                    value={value ?? ''}

                    onChangeText={onChangeText}

                    secureTextEntry={
                        secure && !passwordVisible
                    }

                    multiline={multiline}

                    numberOfLines={
                        multiline ? numberOfLines : 1
                    }

                    maxLength={maxLength}

                    editable={isEditable}

                    keyboardType={keyboardType}

                    autoCapitalize={
                        autoCapitalize ??
                        (secure ? 'none' : 'sentences')
                    }

                    autoCorrect={autoCorrect}

                    returnKeyType={returnKeyType}

                    onSubmitEditing={onSubmitEditing}

                    onFocus={(event) => {
                        setFocused(true);
                        onFocus?.(event);
                    }}

                    onBlur={(event) => {
                        setFocused(false);
                        onBlur?.(event);
                    }}

                    accessibilityLabel={label || placeholder}

                />

                {/* Правая иконка */}

                {secure ? (

                    <TouchableOpacity

                        style={[
                            styles.rightIcon,
                            {
                                marginTop: multiline ? 4 : 0
                            }
                        ]}

                        onPress={() =>
                            setPasswordVisible(
                                previous => !previous
                            )
                        }

                        disabled={!isEditable}

                        accessibilityRole="button"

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

                ) : rightIcon ? (

                    <View style={styles.rightIcon}>
                        {renderIcon(
                            rightIcon,
                            palette.secondary
                        )}
                    </View>

                ) : null}

            </View>

            {/* Ошибка или подсказка */}

            {(error || helperText) && (

                <Text style={[
                    styles.helperText,
                    {
                        color: error
                            ? errorColor
                            : palette.secondary
                    }
                ]}>
                    {error || helperText}
                </Text>

            )}

            {/* Счётчик символов */}

            {showCharacterCount && maxLength && (

                <Text style={[
                    styles.counter,
                    { color: palette.secondary }
                ]}>
                    {String(value ?? '').length}/{maxLength}
                </Text>

            )}

        </View>

    );

}

const styles = StyleSheet.create({

    container: {
        marginBottom: 16,
        width: '100%'
    },

    label: {
        fontSize: 13,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 7
    },

    inputContainer: {
        borderRadius: 14,
        borderWidth: 1,
        flexDirection: 'row',
        paddingHorizontal: 14
    },

    input: {
        flex: 1,
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        paddingVertical: 0
    },

    leftIcon: {
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },

    rightIcon: {
        marginLeft: 8,
        padding: 5,
        justifyContent: 'center',
        alignItems: 'center'
    },

    helperText: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        marginTop: 6
    },

    counter: {
        fontSize: 10,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'right',
        marginTop: 5
    }

});
