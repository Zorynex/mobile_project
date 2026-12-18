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
    RefreshCw,
    CircleUserRound
} from 'lucide-react-native';

import BrandLogo from '../components/BrandLogo';
import AppCard from '../components/ui/AppCard';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useFavorites } from '../store/FavoritesContext';

// Демонстрационные цитаты

const quotes = [
    {
        id: 'q1',
        category: 'Мотивация',
        text: 'Не обязательно быть идеальным, чтобы двигаться вперёд.'
    },
    {
        id: 'q2',
        category: 'Саморазвитие',
        text: 'Каждый новый день — возможность стать лучше.'
    },
    {
        id: 'q3',
        category: 'Уверенность',
        text: 'Поверь в себя, даже если остальные сомневаются.'
    },
    {
        id: 'q4',
        category: 'Спокойствие',
        text: 'Иногда лучший путь — остановиться и просто выдохнуть.'
    },
    {
        id: 'q5',
        category: 'Любовь к себе',
        text: 'Ты заслуживаешь той же заботы, которую даришь другим.'
    },
    {
        id: 'q6',
        category: 'Успех',
        text: 'Большие достижения начинаются с маленьких шагов.'
    },
    {
        id: 'q7',
        category: 'Счастье',
        text: 'Счастье часто скрывается в самых простых моментах.'
    },
    {
        id: 'q8',
        category: 'Отношения',
        text: 'Искренность делает отношения по-настоящему ценными.'
    }
];

// Демонстрационные аффирмации

const affirmations = [
    {
        id: 'a1',
        category: 'Мотивация',
        text: 'Я способен преодолевать любые трудности.'
    },
    {
        id: 'a2',
        category: 'Саморазвитие',
        text: 'Я каждый день становлюсь лучшей версией себя.'
    },
    {
        id: 'a3',
        category: 'Уверенность',
        text: 'Я верю в свои силы и решения.'
    },
    {
        id: 'a4',
        category: 'Спокойствие',
        text: 'Я принимаю себя и нахожу внутренний баланс.'
    },
    {
        id: 'a5',
        category: 'Любовь к себе',
        text: 'Я достоин любви, уважения и заботы.'
    },
    {
        id: 'a6',
        category: 'Успех',
        text: 'Я уверенно иду к своим целям.'
    },
    {
        id: 'a7',
        category: 'Счастье',
        text: 'Я замечаю хорошее в каждом дне.'
    },
    {
        id: 'a8',
        category: 'Отношения',
        text: 'Я открыт искренним и тёплым отношениям.'
    }
];

// Получение текущей даты

function getCurrentDate() {

    const days = [
        'Воскресенье',
        'Понедельник',
        'Вторник',
        'Среда',
        'Четверг',
        'Пятница',
        'Суббота'
    ];

    const months = [
        'января', 'февраля', 'марта',
        'апреля', 'мая', 'июня',
        'июля', 'августа', 'сентября',
        'октября', 'ноября', 'декабря'
    ];

    const date = new Date();

    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;
}

export default function HomeScreen({ navigation, route }) {

    const { palette, theme } = useAppTheme();

    const {
        toggleFavorite: toggleFavoriteItem,
        isFavorite: checkFavorite
    } = useFavorites();

    const [contentType, setContentType] = useState('quotes');
    const [currentIndex, setCurrentIndex] = useState(0);

    // Выбранная категория

    const selectedCategory = route?.params?.category;

    const source = contentType === 'quotes'
        ? quotes
        : affirmations;

    const filteredItems = selectedCategory
        ? source.filter(
            item => item.category === selectedCategory
        )
        : source;

    const currentItems = filteredItems.length
        ? filteredItems
        : source;

    const currentItem =
        currentItems[currentIndex % currentItems.length];

    const isFavorite = checkFavorite(
        currentItem.id,
        contentType
    );

    const buttonTextColor = theme === 'dark'
        ? palette.background
        : '#FFFFFF';

    // Переключение типа материала

    function changeContent(type) {

        setContentType(type);
        setCurrentIndex(0);

    }

    // Следующий материал

    function nextContent() {

        setCurrentIndex(
            previous => (previous + 1) % currentItems.length
        );

    }

    // Добавление или удаление из избранного

    function toggleFavorite() {

        toggleFavoriteItem(currentItem, contentType);

    }

    // Поделиться материалом

    async function shareContent() {

        try {

            await Share.share({
                message: `${currentItem.text}\n\nMindFlow — Вдохновение в каждом дне`
            });

        } catch (error) {

            console.log('Ошибка при отправке:', error);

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

            {/* Приветствие */}

            <View style={styles.greeting}>

                <Text style={[
                    styles.date,
                    { color: palette.secondary }
                ]}>
                    {getCurrentDate()}
                </Text>

                <Text style={[
                    styles.greetingTitle,
                    { color: palette.text }
                ]}>
                    Доброе утро!
                </Text>

                <Text style={[
                    styles.greetingSubtitle,
                    { color: palette.secondary }
                ]}>
                    Найдите время для себя.
                </Text>

            </View>

            {/* Переключатель */}

            <View style={[
                styles.switchContainer,
                { backgroundColor: palette.soft }
            ]}>

                <TouchableOpacity
                    style={[
                        styles.switchButton,
                        contentType === 'quotes' && {
                            backgroundColor: palette.primary
                        }
                    ]}
                    onPress={() => changeContent('quotes')}
                >

                    <Text style={[
                        styles.switchText,
                        {
                            color: contentType === 'quotes'
                                ? buttonTextColor
                                : palette.secondary
                        }
                    ]}>
                        Цитаты
                    </Text>

                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.switchButton,
                        contentType === 'affirmations' && {
                            backgroundColor: palette.primary
                        }
                    ]}
                    onPress={() => changeContent('affirmations')}
                >

                    <Text style={[
                        styles.switchText,
                        {
                            color: contentType === 'affirmations'
                                ? buttonTextColor
                                : palette.secondary
                        }
                    ]}>
                        Аффирмации
                    </Text>

                </TouchableOpacity>

            </View>

            {/* Карточка материала */}

            <AppCard
                variant="default"
                padding={18}
                radius={22}
                style={styles.quoteCard}
                contentStyle={styles.quoteCardContent}
            >

                {/* Верхняя часть */}

                <View style={styles.cardHeader}>

                    <View style={[
                        styles.categoryBadge,
                        { backgroundColor: palette.soft }
                    ]}>

                        <Text style={[
                            styles.categoryText,
                            { color: palette.primary }
                        ]}>
                            {currentItem.category}
                        </Text>

                    </View>

                    <Text style={[
                        styles.dayLabel,
                        { color: palette.secondary }
                    ]}>
                        {contentType === 'quotes'
                            ? 'Цитата дня'
                            : 'Аффирмация дня'}
                    </Text>

                </View>

                {/* Текст */}

                <View style={styles.quoteContent}>

                    <Text style={[
                        styles.quoteMark,
                        { color: palette.primary }
                    ]}>
                        “
                    </Text>

                    <Text style={[
                        styles.quoteText,
                        { color: palette.text }
                    ]}>
                        {currentItem.text}
                    </Text>

                </View>

                {/* Кнопки */}

                <View style={styles.cardActions}>

                    {/* Избранное */}

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={toggleFavorite}
                        activeOpacity={0.7}
                    >

                        <Heart
                            size={37}
                            color={palette.primary}
                            strokeWidth={1.6}
                            fill={
                                isFavorite
                                    ? palette.primary
                                    : 'transparent'
                            }
                        />

                    </TouchableOpacity>

                    {/* Поделиться */}

                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={shareContent}
                        activeOpacity={0.7}
                    >

                        <Share2
                            size={37}
                            color={palette.primary}
                            strokeWidth={1.5}
                        />

                    </TouchableOpacity>

                </View>

            </AppCard>

            {/* Следующий материал */}

            <AppButton
                title={
                    contentType === 'quotes'
                        ? 'Следующая цитата'
                        : 'Следующая аффирмация'
                }
                variant="primary"
                size="md"
                leftIcon={<RefreshCw />}
                onPress={nextContent}
                style={styles.nextButton}
            />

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
        height: 46,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    profileButton: {
        width: 46,
        height: 46,
        alignItems: 'center',
        justifyContent: 'center'
    },

    greeting: {
        marginTop: 16
    },

    date: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular'
    },

    greetingTitle: {
        fontSize: 28,
        lineHeight: 36,
        fontFamily: 'Manrope_700Bold',
        marginTop: 10
    },

    greetingSubtitle: {
        fontSize: 12,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    switchContainer: {
        height: 44,
        borderRadius: 24,
        padding: 4,
        flexDirection: 'row',
        marginTop: 22
    },

    switchButton: {
        flex: 1,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center'
    },

    switchText: {
        fontSize: 14,
        fontFamily: 'Manrope_500Medium'
    },

    quoteCard: {
        marginTop: 20
    },

    quoteCardContent: {
        minHeight: 317,
        justifyContent: 'space-between'
    },

    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    categoryBadge: {
        paddingHorizontal: 12,
        height: 28,
        borderRadius: 16,
        justifyContent: 'center'
    },

    categoryText: {
        fontSize: 12,
        fontFamily: 'Manrope_600SemiBold'
    },

    dayLabel: {
        fontSize: 11,
        fontFamily: 'Manrope_400Regular'
    },

    quoteContent: {
        flexGrow: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 5
    },

    quoteMark: {
        fontSize: 76,
        lineHeight: 76,
        fontFamily: 'Manrope_700Bold',
        height: 65
    },

    quoteText: {
        fontSize: 30,
        lineHeight: 43,
        fontFamily: 'Manrope_400Regular',
        textAlign: 'center'
    },

    cardActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center'
    },

    actionButton: {
        width: 42,
        height: 42,
        justifyContent: 'center',
        alignItems: 'center'
    },

    nextButton: {
        height: 48,
        borderRadius: 15,
        marginTop: 18
    }

});