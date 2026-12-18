
import React from 'react';

import {
    Modal,
    View,
    Text,
    Pressable,
    ScrollView,
    StyleSheet
} from 'react-native';

import { X } from 'lucide-react-native';

import { useAppTheme } from '../../store/ThemeContext';

export default function AppModal({

    visible = false,
    onClose,

    title,
    children,

    showCloseButton = true,
    closeOnBackdropPress = true,

    maxWidth = 420,

    style

}) {

    const { palette } = useAppTheme();

    return (

        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={onClose}
        >

            <View style={styles.overlay}>

                {/* Затемнение фона */}

                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={
                        closeOnBackdropPress
                            ? onClose
                            : undefined
                    }
                />

                {/* Основное окно */}

                <View
                    style={[
                        styles.modal,
                        {
                            backgroundColor: palette.surface,
                            borderColor: palette.border,
                            maxWidth
                        },
                        style
                    ]}
                >

                    {/* Заголовок */}

                    {(title || showCloseButton) && (

                        <View style={styles.header}>

                            <Text style={[
                                styles.title,
                                { color: palette.text }
                            ]}>
                                {title}
                            </Text>

                            {showCloseButton && (

                                <Pressable
                                    onPress={onClose}
                                    hitSlop={10}
                                    accessibilityRole="button"
                                    accessibilityLabel="Закрыть"
                                    style={styles.closeButton}
                                >
                                    <X
                                        size={21}
                                        color={palette.secondary}
                                    />
                                </Pressable>

                            )}

                        </View>

                    )}

                    {/* Содержимое */}

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {children}
                    </ScrollView>

                </View>

            </View>

        </Modal>

    );

}

const styles = StyleSheet.create({

    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.55)',

        justifyContent: 'center',
        alignItems: 'center',

        padding: 20
    },

    modal: {
        width: '100%',
        borderWidth: 1,
        borderRadius: 24,
        padding: 20,

        maxHeight: '85%',
        overflow: 'hidden',

        elevation: 10
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',

        marginBottom: 18
    },

    title: {
        flex: 1,
        fontSize: 19,
        fontFamily: 'Manrope_700Bold'
    },

    closeButton: {
        padding: 5,
        marginLeft: 10
    }

});
