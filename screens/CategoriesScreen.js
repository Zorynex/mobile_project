import React from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Alert
} from 'react-native';

import {
    TrendingUp,
    Sparkles,
    UserRound,
    Waves,
    Heart,
    Trophy,
    Sun,
    UsersRound,
    CircleUserRound
} from 'lucide-react-native';

import BrandLogo from '../components/BrandLogo';
import AppCard from '../components/ui/AppCard';

import { useAppTheme } from '../store/ThemeContext';

const categories = [
    {
        id: 'motivation',
        title: 'Мотивация',
        description: 'Двигайтесь вперёд',
        icon: TrendingUp
    },
    {
        id: 'development',
        title: 'Саморазвитие',
        description: 'Растите каждый день',
        icon: Sparkles
    },
    {
        id: 'confidence',
        title: 'Уверенность',
        description: 'Верьте в себя',
        icon: UserRound
    },
    {
        id: 'calm',
        title: 'Спокойствие',
        description: 'Найдите баланс',
        icon: Waves
    },
    {
        id: 'selflove',
        title: 'Любовь к себе',
        description: 'Цените себя',
        icon: Heart
    },
    {
        id: 'success',
        title: 'Успех',
        description: 'Маленькие победы',
        icon: Trophy
    },
    {
        id: 'happiness',
        title: 'Счастье',
        description: 'Радость в простом',
        icon: Sun
    },
    {
        id: 'relationships',
        title: 'Отношения',
        description: 'Будьте ближе',
        icon: UsersRound
    }
];

export default function CategoriesScreen({ navigation }) {

    const { palette } = useAppTheme();

    function handleCategoryPress(category) {

        Alert.alert(
            category.title,
            'Экран материалов этой категории подключим следующим этапом.'
        );

    }

    return (

        <ScrollView
            style={[
                styles.container,
                { backgroundColor: palette.background }
            ]}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
        >

            {/* Верхняя панель */}

            <View style={styles.header}>

                <BrandLogo size={30} />

                <TouchableOpacity
                    style={styles.profileButton}
                    onPress={() => navigation.navigate('Profile')}
                    activeOpacity={0.7}
                >

                    <CircleUserRound
                        size={44}
                        color={palette.primary}
                        strokeWidth={1.5}
                    />

                </TouchableOpacity>

            </View>

            {/* Заголовок */}

            <View style={styles.heading}>

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>
                    Категории
                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>
                    Выберите то, что важно именно вам.
                </Text>

            </View>

            {/* Карточки категорий */}

            <View style={styles.categoriesGrid}>

                {categories.map(category => {

                    const Icon = category.icon;

                    return (

                        <AppCard
                            key={category.id}
                            variant="default"
                            padding={11}
                            radius={22}
                            style={styles.categoryCard}
                            contentStyle={styles.categoryCardContent}
                            onPress={() =>
                                handleCategoryPress(category)
                            }
                            accessibilityLabel={category.title}
                        >

                            {/* Иконка */}

                            <View style={[
                                styles.iconContainer,
                                { backgroundColor: palette.soft }
                            ]}>

                                <Icon
                                    size={21}
                                    color={palette.primary}
                                    strokeWidth={1.8}
                                />

                            </View>

                            {/* Название */}

                            <Text
                                style={[
                                    styles.categoryTitle,
                                    { color: palette.text }
                                ]}
                                numberOfLines={1}
                            >
                                {category.title}
                            </Text>

                            {/* Описание */}

                            <Text
                                style={[
                                    styles.categoryDescription,
                                    { color: palette.secondary }
                                ]}
                                numberOfLines={1}
                            >
                                {category.description}
                            </Text>

                        </AppCard>

                    );

                })}

            </View>

        </ScrollView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 38,
        paddingBottom: 24
    },

    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 46
    },

    profileButton: {
        width: 46,
        height: 46,
        justifyContent: 'center',
        alignItems: 'center'
    },

    heading: {
        marginTop: 38
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold',
        lineHeight: 36
    },

    subtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    categoriesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 14,
        marginTop: 18
    },

    categoryCard: {
        width: '48.2%',
        height: 110
    },

    categoryCardContent: {
        flex: 1,
        justifyContent: 'flex-start'
    },

    iconContainer: {
        width: 33,
        height: 33,
        borderRadius: 11,
        justifyContent: 'center',
        alignItems: 'center'
    },

    categoryTitle: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold',
        marginTop: 8
    },

    categoryDescription: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular',
        marginTop: 3
    }

});