
import React from 'react';

import {
    View,
    Text,
    Pressable,
    ActivityIndicator,
    StyleSheet
} from 'react-native';

import { useAppTheme } from '../../store/ThemeContext';

export default function AppButton({
    title,
    onPress,

    variant = 'primary',
    size = 'md',

    loading = false,
    disabled = false,

    leftIcon = null,
    style
}) {

    const { palette, theme } = useAppTheme();

    const isDisabled = disabled || loading;

    const errorColor = palette.error || '#C64545';

    // Обычные варианты кнопок

    const variants = {

        primary: {
            backgroundColor: palette.primary,
            borderColor: palette.primary,
            textColor: theme === 'dark'
                ? palette.background
                : '#FFFFFF'
        },

        secondary: {
            backgroundColor: palette.soft,
            borderColor: palette.soft,
            textColor: palette.primary
        },

        outline: {
            backgroundColor: 'transparent',
            borderColor: palette.primary,
            textColor: palette.primary
        },

        danger: {
            backgroundColor: errorColor,
            borderColor: errorColor,
            textColor: '#FFFFFF'
        }

    };

    // Варианты заблокированных кнопок

    const disabledVariants = {

        primary: {
            backgroundColor: palette.soft,
            borderColor: palette.soft,
            textColor: palette.navInactive
        },

        secondary: {
            backgroundColor: palette.border,
            borderColor: palette.border,
            textColor: palette.navInactive
        },

        outline: {
            backgroundColor: 'transparent',
            borderColor: palette.border,
            textColor: palette.navInactive
        },

        danger: {
            backgroundColor: theme === 'dark'
                ? '#40282D'
                : '#F6E6E6',

            borderColor: theme === 'dark'
                ? '#40282D'
                : '#F6E6E6',

            textColor: theme === 'dark'
                ? '#B9878D'
                : '#B77C82'
        }

    };

    // Размеры

    const sizes = {

        sm: {
            minHeight: 36,
            paddingHorizontal: 14,
            fontSize: 12
        },

        md: {
            minHeight: 46,
            paddingHorizontal: 18,
            fontSize: 14
        },

        lg: {
            minHeight: 54,
            paddingHorizontal: 22,
            fontSize: 16
        }

    };

    const currentVariant = isDisabled
        ? disabledVariants[variant] || disabledVariants.primary
        : variants[variant] || variants.primary;

    const currentSize = sizes[size] || sizes.md;

    const iconSize = size === 'sm'
        ? 16
        : size === 'lg'
            ? 22
            : 18;

    // Отображение иконки

    function renderIcon() {

        if (!leftIcon) {
            return null;
        }

        if (React.isValidElement(leftIcon)) {

            return React.cloneElement(leftIcon, {
                size: iconSize,
                color: currentVariant.textColor
            });

        }

        if (typeof leftIcon === 'function') {

            const Icon = leftIcon;

            return (
                <Icon
                    size={iconSize}
                    color={currentVariant.textColor}
                />
            );

        }

        return null;
    }

    return (

        <Pressable
            onPress={onPress}
            disabled={isDisabled}

            accessibilityRole="button"

            accessibilityState={{
                disabled: isDisabled,
                busy: loading
            }}

            style={({ pressed }) => [

                styles.button,

                style,

                {
                    backgroundColor:
                        currentVariant.backgroundColor,

                    borderColor:
                        currentVariant.borderColor,

                    minHeight: currentSize.minHeight,

                    paddingHorizontal:
                        currentSize.paddingHorizontal

                },

                pressed && !isDisabled && styles.pressed

            ]}
        >

            {loading ? (

                <ActivityIndicator
                    size="small"
                    color={currentVariant.textColor}
                />

            ) : (

                <View style={styles.content}>

                    {leftIcon && (
                        <View style={styles.icon}>
                            {renderIcon()}
                        </View>
                    )}

                    <Text
                        style={[
                            styles.text,
                            {
                                color: currentVariant.textColor,
                                fontSize: currentSize.fontSize
                            }
                        ]}
                    >
                        {title}
                    </Text>

                </View>

            )}

        </Pressable>

    );
}

const styles = StyleSheet.create({

    button: {
        borderRadius: 14,
        borderWidth: 1,
        alignSelf: 'stretch',
        justifyContent: 'center',
        alignItems: 'center'
    },

    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },

    icon: {
        marginRight: 8
    },

    text: {
        fontFamily: 'Manrope_600SemiBold',
        textAlign: 'center'
    },

    pressed: {
        opacity: 0.85
    }

});
