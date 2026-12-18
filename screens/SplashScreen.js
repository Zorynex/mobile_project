
import React, { useEffect, useRef } from 'react';

import {
    View,
    Text,
    Animated,
    Easing,
    StyleSheet
} from 'react-native';

import BrandLogo from '../components/BrandLogo';
import { useAppTheme } from '../store/ThemeContext';

export default function SplashScreen({ onFinish }) {
    const { palette } = useAppTheme();

    const logoOpacity = useRef(new Animated.Value(0)).current;
    const sloganOpacity = useRef(new Animated.Value(0)).current;
    const screenOpacity = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const animation = Animated.sequence([

            // Появление логотипа и слогана
            Animated.parallel([

                Animated.timing(logoOpacity, {
                    toValue: 1,
                    duration: 650,
                    easing: Easing.out(Easing.ease),
                    useNativeDriver: true
                }),

                Animated.sequence([

                    Animated.delay(350),

                    Animated.timing(sloganOpacity, {
                        toValue: 1,
                        duration: 600,
                        easing: Easing.out(Easing.ease),
                        useNativeDriver: true
                    })

                ])

            ]),

            // Удержание заставки
            Animated.delay(850),

            // Плавное исчезновение всей заставки
            Animated.timing(screenOpacity, {
                toValue: 0,
                duration: 600,
                easing: Easing.inOut(Easing.ease),
                useNativeDriver: true
            })

        ]);

        animation.start(({ finished }) => {
            if (finished && onFinish) {
                onFinish();
            }
        });

        return () => animation.stop();

    }, []);

    return (
        <Animated.View style={[
            styles.container,
            {
                backgroundColor: palette.background,
                opacity: screenOpacity
            }
        ]}>

            <View style={styles.brandContainer}>

                <Animated.View style={{
                    opacity: logoOpacity
                }}>
                    <BrandLogo size={34} />
                </Animated.View>

                <Animated.View style={{
                    opacity: sloganOpacity
                }}>
                    <Text style={[
                        styles.slogan,
                        { color: palette.secondary }
                    ]}>
                        Вдохновение в каждом дне
                    </Text>
                </Animated.View>

            </View>

        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    brandContainer: {
        alignItems: 'center',
        gap: 12
    },

    slogan: {
        fontSize: 14,
        lineHeight: 20,
        fontFamily: 'Manrope_500Medium',
        textAlign: 'center'
    }
});
