
import React from 'react';

import {
    View,
    Text,
    StyleSheet
} from 'react-native';

import {
    CheckCircle,
    AlertTriangle,
    XCircle,
    Info,
    CircleMinus
} from 'lucide-react-native';

import { useAppTheme } from '../../store/ThemeContext';

export default function StatusBadge({

    label,

    status = 'info',

    variant = 'soft',

    size = 'md',

    icon = undefined,

    style

}) {

    const { palette, theme } = useAppTheme();

    const isDark = theme === 'dark';

    const errorColor = palette.error ||
        (isDark ? '#FF7777' : '#C64545');

    // Автоматические иконки

    const defaultIcons = {

        success: CheckCircle,
        warning: AlertTriangle,
        error: XCircle,
        info: Info,
        neutral: CircleMinus

    };

    const selectedIcon = icon === null
        ? null
        : icon || defaultIcons[status] || Info;

    // Цветовые схемы

    const statusColors = {

        success: {
            color: isDark ? '#83D6A5' : '#287A50',
            background: isDark ? '#203A2D' : '#E7F5EC',
            border: isDark ? '#315640' : '#C9EAD5'
        },

        warning: {
            color: isDark ? '#F0C36A' : '#956515',
            background: isDark ? '#40351F' : '#FBF1D9',
            border: isDark ? '#66532D' : '#F0DFAD'
        },

        error: {
            color: errorColor,
            background: isDark ? '#40282D' : '#F6E6E6',
            border: isDark ? '#654047' : '#EBCBCD'
        },

        info: {
            color: palette.primary,
            background: palette.soft,
            border: palette.border
        },

        neutral: {
            color: isDark ? '#C0BBCB' : '#62616B',
            background: isDark ? '#292832' : '#F1F2F4',
            border: isDark ? '#403D49' : '#E2E3E8'
        }

    };

    const currentStatus =
        statusColors[status] || statusColors.info;

    // Размеры

    const sizes = {

        sm: {
            paddingVertical: 4,
            paddingHorizontal: 8,
            fontSize: 10,
            iconSize: 12
        },

        md: {
            paddingVertical: 6,
            paddingHorizontal: 11,
            fontSize: 12,
            iconSize: 14
        },

        lg: {
            paddingVertical: 8,
            paddingHorizontal: 14,
            fontSize: 13,
            iconSize: 16
        }

    };

    const currentSize = sizes[size] || sizes.md;

    // Варианты оформления

    const backgroundColor = variant === 'solid'
        ? currentStatus.color
        : variant === 'outline'
            ? 'transparent'
            : currentStatus.background;

    const borderColor = variant === 'outline'
        ? currentStatus.color
        : variant === 'solid'
            ? currentStatus.color
            : currentStatus.border;

    const textColor = variant === 'solid'
        ? status === 'warning'
            ? '#30240E'
            : status === 'info' && isDark
                ? palette.background
                : '#FFFFFF'
        : currentStatus.color;

    // Отображение иконки


function renderIcon() {

    if (!selectedIcon) {
        return null;
    }

    const iconProps = {
        size: currentSize.iconSize,
        color: textColor
    };

    if (React.isValidElement(selectedIcon)) {
        return React.cloneElement(
            selectedIcon,
            iconProps
        );
    }

    return React.createElement(
        selectedIcon,
        iconProps
    );
}


    return (

        <View
            style={[
                styles.badge,

                {
                    backgroundColor,
                    borderColor,

                    paddingVertical:
                        currentSize.paddingVertical,

                    paddingHorizontal:
                        currentSize.paddingHorizontal
                },

                style
            ]}

            accessibilityRole="text"
            accessibilityLabel={label}
        >

            {selectedIcon && (

                <View style={styles.icon}>
                    {renderIcon()}
                </View>

            )}

            <Text style={[
                styles.text,
                {
                    color: textColor,
                    fontSize: currentSize.fontSize
                }
            ]}>
                {label}
            </Text>

        </View>

    );

}

const styles = StyleSheet.create({

    badge: {
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        borderRadius: 30,
        borderWidth: 1
    },

    icon: {
        marginRight: 5,
        justifyContent: 'center',
        alignItems: 'center'
    },

    text: {
        fontFamily: 'Manrope_600SemiBold'
    }

});
