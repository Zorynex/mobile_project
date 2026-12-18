
import React from 'react';

import {
    View,
    Pressable,
    StyleSheet
} from 'react-native';

import { useAppTheme } from '../../store/ThemeContext';

export default function AppCard({

    children,

    variant = 'default',

    padding = 16,
    radius = 20,

    onPress,
    disabled = false,

    backgroundColor,
    borderColor,

    style,
    contentStyle,

    accessibilityLabel

}) {

    const { palette } = useAppTheme();

    // Варианты оформления

    const variants = {

        default: {
            backgroundColor: palette.surface,
            borderColor: palette.border,
            borderWidth: 1
        },

        soft: {
            backgroundColor: palette.soft,
            borderColor: 'transparent',
            borderWidth: 0
        },

        outlined: {
            backgroundColor: 'transparent',
            borderColor: palette.border,
            borderWidth: 1
        }

    };

    const currentVariant =
        variants[variant] || variants.default;

    const cardStyle = [
        styles.card,

        {
            backgroundColor:
                backgroundColor || currentVariant.backgroundColor,

            borderColor:
                borderColor || currentVariant.borderColor,

            borderWidth: currentVariant.borderWidth,

            borderRadius: radius,

            padding
        },

        style
    ];

    const content = (
        <View style={contentStyle}>
            {children}
        </View>
    );

    // Интерактивная карточка

    if (onPress) {

        return (
            <Pressable

                onPress={onPress}
                disabled={disabled}

                accessibilityRole="button"
                accessibilityLabel={accessibilityLabel}

                accessibilityState={{
                    disabled
                }}

                style={({ pressed }) => [

                    ...cardStyle,

                    pressed && !disabled && styles.pressed,

                    disabled && styles.disabled

                ]}
            >
                {content}
            </Pressable>
        );

    }

    // Обычная карточка

    return (
        <View style={[
            ...cardStyle,
            disabled && styles.disabled
        ]}>
            {content}
        </View>
    );

}

const styles = StyleSheet.create({

    card: {
        overflow: 'hidden'
    },

    pressed: {
        opacity: 0.85
    },

    disabled: {
        opacity: 0.5
    }

});
