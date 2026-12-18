import React, { useState } from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Share
} from 'react-native';

import {
    Heart,
    Share2,
    CircleUserRound
} from 'lucide-react-native';

import BrandLogo from '../components/BrandLogo';
import AppCard from '../components/ui/AppCard';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useFavorites } from '../store/FavoritesContext';

const filters = [
    { id: 'all', title: 'Все' },
    { id: 'quotes', title: 'Цитаты' },
    { id: 'affirmations', title: 'Аффирмации' }
];

export default function FavoritesScreen({ navigation }) {

    const { palette, theme } = useAppTheme();

    const {
        favorites,
        toggleFavorite
    } = useFavorites();

    const [activeFilter, setActiveFilter] = useState('all');

    // Фильтрация материалов

    const filteredFavorites = favorites.filter(item => {

        if (activeFilter === 'all') {
            return true;
        }

        return item.type === activeFilter;

    });

    // Цвет текста выбранного фильтра

    const buttonTextColor = theme === 'dark'
        ? palette.background
        : '#FFFFFF';

    // Поделиться материалом

    async function shareItem(item) {

        try {

            await Share.share({
                message: `${item.text}\n\nMindFlow — Вдохновение в каждом дне`
            });

        } catch (error) {

            console.log('Ошибка отправки:', error);

        }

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
                    Избранное
                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>
                    Ваши любимые мысли всегда рядом.
                </Text>

            </View>

            {/* Фильтры */}

            <View style={styles.filters}>

                {filters.map(filter => {

                    const selected =
                        activeFilter === filter.id;

                    return (

                        <TouchableOpacity
                            key={filter.id}
                            style={[
                                styles.filterButton,
                                {
                                    backgroundColor: selected
                                        ? palette.primary
                                        : palette.soft
                                }
                            ]}
                            onPress={() =>
                                setActiveFilter(filter.id)
                            }
                            activeOpacity={0.75}
                        >

                            <Text style={[
                                styles.filterText,
                                {
                                    color: selected
                                        ? buttonTextColor
                                        : palette.primary
                                }
                            ]}>
                                {filter.title}
                            </Text>

                        </TouchableOpacity>

                    );

                })}

            </View>

            {/* Пустое состояние */}

            {filteredFavorites.length === 0 ? (

                <AppCard
                    variant="default"
                    padding={0}
                    radius={22}
                    style={styles.emptyCard}
                    contentStyle={styles.emptyCardContent}
                >

                    <View style={[
                        styles.emptyIcon,
                        { backgroundColor: palette.soft }
                    ]}>

                        <Heart
                            size={49}
                            color={palette.primary}
                            strokeWidth={1.7}
                        />

                    </View>

                    <Text style={[
                        styles.emptyTitle,
                        { color: palette.text }
                    ]}>
                        Пока здесь пусто
                    </Text>

                    <Text style={[
                        styles.emptyDescription,
                        { color: palette.secondary }
                    ]}>
                        Сохраняйте понравившиеся цитаты и
                        возвращайтесь к ним в любое время.
                    </Text>

                </AppCard>

            ) : (

                /* Заполненное избранное */

                <View style={styles.list}>

                    {filteredFavorites.map(item => (

                        <AppCard
                            key={`${item.type}-${item.id}`}
                            variant="default"
                            padding={15}
                            radius={22}
                            contentStyle={styles.favoriteCardContent}
                        >

                            {/* Категория */}

                            <Text style={[
                                styles.category,
                                { color: palette.primary }
                            ]}>
                                {item.category}
                            </Text>

                            {/* Текст */}

                            <Text style={[
                                styles.favoriteText,
                                { color: palette.text }
                            ]}>
                                {item.text}
                            </Text>

                            {/* Действия */}

                            <View style={styles.cardActions}>

                                {/* Поделиться */}

                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() => shareItem(item)}
                                    activeOpacity={0.7}
                                >

                                    <Share2
                                        size={22}
                                        color={palette.secondary}
                                        strokeWidth={1.5}
                                    />

                                </TouchableOpacity>

                                {/* Удалить из избранного */}

                                <TouchableOpacity
                                    style={styles.actionButton}
                                    onPress={() =>
                                        toggleFavorite(item, item.type)
                                    }
                                    activeOpacity={0.7}
                                >

                                    <Heart
                                        size={27}
                                        color={palette.primary}
                                        fill={palette.primary}
                                        strokeWidth={1.5}
                                    />

                                </TouchableOpacity>

                            </View>

                        </AppCard>

                    ))}

                </View>

            )}

            {/* Кнопка поиска */}

            {filteredFavorites.length === 0 && (

                <AppButton
                    title="Найти цитату"
                    variant="primary"
                    size="md"
                    onPress={() => navigation.navigate('Home')}
                    style={styles.findButton}
                />

            )}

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
        paddingBottom: 28,
        flexGrow: 1
    },

    header: {
        height: 46,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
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
        fontFamily: 'Manrope_700Bold'
    },

    subtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    filters: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 20,
        marginBottom: 16
    },

    filterButton: {
        flex: 1,
        height: 34,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center'
    },

    filterText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    list: {
        gap: 14
    },

    favoriteCardContent: {
        minHeight: 98,
        justifyContent: 'space-between'
    },

    category: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    favoriteText: {
        fontSize: 18,
        lineHeight: 25,
        fontFamily: 'Manrope_400Regular',
        marginTop: 7
    },

    cardActions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        gap: 15,
        marginTop: 8
    },

    actionButton: {
        width: 30,
        height: 30,
        justifyContent: 'center',
        alignItems: 'center'
    },

    emptyCard: {
        paddingHorizontal: 22,
        paddingVertical: 28
    },

    emptyCardContent: {
        minHeight: 262,
        justifyContent: 'center',
        alignItems: 'center'
    },

    emptyIcon: {
        width: 92,
        height: 92,
        borderRadius: 46,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20
    },

    emptyTitle: {
        fontSize: 22,
        fontFamily: 'Manrope_700Bold',
        textAlign: 'center'
    },

    emptyDescription: {
        fontSize: 13,
        lineHeight: 20,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'center',
        marginTop: 12
    },

    findButton: {
        height: 48,
        borderRadius: 15,
        marginTop: 36
    }

});