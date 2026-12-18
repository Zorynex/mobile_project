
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

export default function AppBottomSheet({

    visible = false,
    onClose,

    title,
    children,

    showCloseButton = true,
    closeOnBackdropPress = true,

    maxHeight = '85%',

    style

}) {

    const { palette } = useAppTheme();

    return (

        <Modal
            visible={visible}
            transparent
            animationType="slide"
            statusBarTranslucent
            onRequestClose={onClose}
        >

            <View style={styles.overlay}>

                <Pressable
                    style={StyleSheet.absoluteFill}
                    onPress={
                        closeOnBackdropPress
                            ? onClose
                            : undefined
                    }
                />

                <View
                    style={[
                        styles.sheet,
                        {
                            backgroundColor: palette.surface,
                            borderColor: palette.border,
                            maxHeight
                        },
                        style
                    ]}
                >

                    <View style={styles.handleContainer}>
                        <View
                            style={[
                                styles.handle,
                                {
                                    backgroundColor: palette.border
                                }
                            ]}
                        />
                    </View>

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
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end'
    },

    sheet: {
        width: '100%',
        borderTopLeftRadius: 26,
        borderTopRightRadius: 26,
        borderWidth: 1,
        borderBottomWidth: 0,
        paddingHorizontal: 20,
        paddingBottom: 30,
        overflow: 'hidden'
    },

    handleContainer: {
        alignItems: 'center',
        paddingVertical: 12
    },

    handle: {
        width: 40,
        height: 5,
        borderRadius: 5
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
