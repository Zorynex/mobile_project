import React, {
    useState,
    useEffect,
    useMemo
} from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Share,
    ActivityIndicator
} from 'react-native';

import {
    Heart,
    Share2,
    RefreshCw,
    CircleUserRound,
    CloudOff
} from 'lucide-react-native';

import BrandLogo from '../components/BrandLogo';
import AppCard from '../components/ui/AppCard';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useContentStore } from '../store/useContentStore';
import { useUserStore } from '../store/useUserStore';

// Настройки персонализации

const EMPTY_INTERESTS = [];
const INTEREST_PRIORITY = 0.8;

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
        'января', 'февраля', 'марта', 'апреля',
        'мая', 'июня', 'июля', 'августа',
        'сентября', 'октября', 'ноября', 'декабря'
    ];

    const date = new Date();

    return `${days[date.getDay()]}, ${date.getDate()} ${months[date.getMonth()]}`;

}

// Получение случайного материала с учётом интересов

function getRandomItem(
    items,
    excludedId = null,
    interests = EMPTY_INTERESTS
) {

    if (items.length === 0) {
        return null;
    }

    const availableItems = items.filter(
        item => item.id !== excludedId
    );

    let source = availableItems.length
        ? availableItems
        : items;

    // Персонализированный подбор

    if (interests.length > 0) {

        const preferredItems = source.filter(
            item => interests.includes(item.category?.id)
        );

        const otherItems = source.filter(
            item => !interests.includes(item.category?.id)
        );

        if (
            preferredItems.length > 0 &&
            otherItems.length > 0
        ) {

            source = Math.random() < INTEREST_PRIORITY
                ? preferredItems
                : otherItems;

        } else if (preferredItems.length > 0) {

            source = preferredItems;

        }

    }

    const randomIndex = Math.floor(
        Math.random() * source.length
    );

    return source[randomIndex];

}

export default function HomeScreen({ navigation, route }) {

    const { palette, theme } = useAppTheme();

    // Интересы текущего пользователя

    const interests = useUserStore(state => {

        const user = state.users.find(
            item => item.id === state.currentUserId
        );

        return user?.interests ?? EMPTY_INTERESTS;

    });

    // Данные из Zustand

    const items = useContentStore(
        state => state.items
    );

    const favorites = useContentStore(
        state => state.favorites
    );

    const hasHydrated = useContentStore(
        state => state.hasHydrated
    );

    const hasCachedContent = useContentStore(
        state => state.hasCachedContent
    );

    const loading = useContentStore(
        state => state.loading
    );

    const networkError = useContentStore(
        state => state.networkError
    );

    const loadContent = useContentStore(
        state => state.loadContent
    );

    const toggleStoreFavorite = useContentStore(
        state => state.toggleFavorite
    );

    // Локальное состояние экрана

    const [contentType, setContentType] =
        useState('quotes');

    const [currentId, setCurrentId] =
        useState(null);

    const [contentLoaded, setContentLoaded] =
        useState(false);

    const [loadError, setLoadError] =
        useState(false);

    // Выбранная категория

    const selectedCategory = route?.params?.category;

    // Ручной выбор категории важнее персонализации

    const activeInterests = selectedCategory
        ? EMPTY_INTERESTS
        : interests;

    // Фоновое обновление материалов

    useEffect(() => {

        if (!hasHydrated) return;

        let active = true;

        async function initializeContent() {

            try {

                await loadContent();

            } catch (error) {

                console.log(
                    'Ошибка загрузки материалов:',
                    error
                );

                if (active) {
                    setLoadError(true);
                }

            } finally {

                if (active) {
                    setContentLoaded(true);
                }

            }

        }

        initializeContent();

        return () => {
            active = false;
        };

    }, [hasHydrated, loadContent]);

    // Повторная попытка загрузки

    async function retryContent() {

        if (loading) return;

        setLoadError(false);
        setContentLoaded(false);

        try {

            await loadContent();

        } catch (error) {

            setLoadError(true);

            console.log(
                'Ошибка повторной загрузки:',
                error
            );

        } finally {

            setContentLoaded(true);

        }

    }

    // Фильтрация материалов

    const currentItems = useMemo(() => {

        return items.filter(item => {

            if (item.metadata?.test) {
                return false;
            }

            if (item.type !== contentType) {
                return false;
            }

            if (!selectedCategory) {
                return true;
            }

            return (
                item.category.id === selectedCategory ||
                item.category.name === selectedCategory
            );

        });

    }, [items, contentType, selectedCategory]);

    // Получение текущего материала

    const currentItem = useMemo(() => {

        const existingItem = currentItems.find(
            item => item.id === currentId
        );

        // Предотвращаем резкие переключения материала

        if (existingItem) {
            return existingItem;
        }

        return getRandomItem(
            currentItems,
            null,
            activeInterests
        );

    }, [currentItems, currentId, activeInterests]);

    // Сохранение выбранного материала

    useEffect(() => {

        if (!hasHydrated) return;

        const selectedId = currentItem?.id ?? null;

        if (currentId !== selectedId) {
            setCurrentId(selectedId);
        }

    }, [currentItem, currentId, hasHydrated]);

    // Состояние избранного

    const isFavorite = currentItem
        ? favorites.includes(currentItem.id)
        : false;

    const buttonTextColor = theme === 'dark'
        ? palette.background
        : '#FFFFFF';

    // Состояние загрузки

    const isLoading =
        !hasHydrated ||
        (
            items.length === 0 &&
            (!contentLoaded || loading)
        );

    // Ошибка при отсутствии материалов

    const showLoadError =
        !isLoading &&
        items.length === 0 &&
        (loadError || Boolean(networkError));

    // Название категории

    const categoryName = items.find(item =>
        item.category.id === selectedCategory ||
        item.category.name === selectedCategory
    )?.category.name || selectedCategory;

    // Переключение типа материала

    function changeContent(type) {

        setContentType(type);

    }

    // Следующий материал с учётом интересов

    function nextContent() {

        const randomItem = getRandomItem(
            currentItems,
            currentItem?.id,
            activeInterests
        );

        if (randomItem) {
            setCurrentId(randomItem.id);
        }

    }

    // Сброс выбранной категории

    function clearCategory() {

        navigation.setParams({
            category: null
        });

    }

    // Добавление или удаление из избранного

    function toggleFavorite() {

        if (!currentItem || !hasHydrated) return;

        toggleStoreFavorite(currentItem.id);

    }

    // Поделиться материалом

    async function shareContent() {

        if (!currentItem) return;

        try {

            await Share.share({
                message:
                    `${currentItem.text}\n\nMindFlow — Вдохновение в каждом дне`
            });

        } catch (error) {

            console.log(
                'Ошибка при отправке:',
                error
            );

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
                    onPress={() =>
                        navigation.navigate('Profile')
                    }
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
                    onPress={() =>
                        changeContent('affirmations')
                    }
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

            {/* Активная категория */}

            {selectedCategory && (

                <View style={styles.categoryFilter}>

                    <Text style={[
                        styles.filterLabel,
                        { color: palette.secondary }
                    ]}>

                        {categoryName}

                    </Text>

                    <TouchableOpacity
                        onPress={clearCategory}
                    >

                        <Text style={[
                            styles.clearFilter,
                            { color: palette.primary }
                        ]}>

                            Сбросить

                        </Text>

                    </TouchableOpacity>

                </View>

            )}

            {/* Карточка материала */}

            <AppCard
                variant="default"
                padding={18}
                radius={22}
                style={styles.quoteCard}
                contentStyle={styles.quoteCardContent}
            >

                {showLoadError ? (

                    <View style={styles.stateContainer}>

                        <View style={[
                            styles.stateIcon,
                            { backgroundColor: palette.soft }
                        ]}>

                            <CloudOff
                                size={34}
                                color={palette.primary}
                                strokeWidth={1.6}
                            />

                        </View>

                        <Text style={[
                            styles.stateTitle,
                            { color: palette.text }
                        ]}>

                            Не удалось загрузить материалы

                        </Text>

                        <Text style={[
                            styles.stateText,
                            { color: palette.secondary }
                        ]}>

                            {hasCachedContent

                                ? 'Проверьте подключение к сети и повторите попытку.'

                                : 'Для первой загрузки материалов необходимо подключение к интернету. Проверьте соединение и повторите попытку.'

                            }

                        </Text>

                    </View>

                ) : isLoading ? (

                    <View style={styles.stateContainer}>

                        <ActivityIndicator
                            size="large"
                            color={palette.primary}
                        />

                        <Text style={[
                            styles.stateText,
                            { color: palette.secondary }
                        ]}>

                            Загрузка материалов...

                        </Text>

                    </View>

                ) : currentItem ? (

                    <>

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

                                    {currentItem.category.name}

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

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={toggleFavorite}
                                activeOpacity={0.7}
                            >

                                <Heart
                                    size={37}
                                    color={palette.primary}
                                    strokeWidth={1.6}
                                    fill={isFavorite
                                        ? palette.primary
                                        : 'transparent'}
                                />

                            </TouchableOpacity>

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

                    </>

                ) : (

                    <View style={styles.stateContainer}>

                        <Text style={[
                            styles.stateText,
                            { color: palette.secondary }
                        ]}>

                            Материалы не найдены.

                        </Text>

                    </View>

                )}

            </AppCard>

            {/* Следующий материал или повторная попытка */}

            <AppButton
                title={
                    showLoadError

                        ? 'Повторить попытку'

                        : contentType === 'quotes'

                            ? 'Следующая цитата'

                            : 'Следующая аффирмация'
                }
                variant="primary"
                size="md"
                leftIcon={<RefreshCw />}
                onPress={
                    showLoadError
                        ? retryContent
                        : nextContent
                }
                disabled={
                    isLoading ||
                    (
                        !showLoadError &&
                        currentItems.length < 2
                    )
                }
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

    categoryFilter: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 14
    },

    filterLabel: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    clearFilter: {
        fontSize: 12,
        fontFamily: 'Manrope_600SemiBold'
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

    stateContainer: {
        flex: 1,
        minHeight: 280,
        justifyContent: 'center',
        alignItems: 'center',
        gap: 14
    },

    stateIcon: {
        width: 68,
        height: 68,
        borderRadius: 34,
        justifyContent: 'center',
        alignItems: 'center'
    },

    stateTitle: {
        fontSize: 17,
        fontFamily: 'Manrope_700Bold',
        textAlign: 'center'
    },

    stateText: {
        fontSize: 14,
        fontFamily: 'Manrope_500Medium',
        textAlign: 'center'
    },

    nextButton: {
        height: 48,
        borderRadius: 15,
        marginTop: 18
    }

});