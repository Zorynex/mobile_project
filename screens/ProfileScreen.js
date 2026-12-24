import React, {
    useState,
    useEffect,
    useCallback
} from 'react';

import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    KeyboardAvoidingView,
    Platform,
    Keyboard,
    Alert,
    ActivityIndicator
} from 'react-native';

import {
    useFocusEffect,
    usePreventRemove
} from '@react-navigation/native';

import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';

import { useAppTheme } from '../store/ThemeContext';
import { useUserStore } from '../store/useUserStore';

// Доступные категории интересов

const interestOptions = [

    {
        id: 'motivation',
        title: 'Мотивация'
    },

    {
        id: 'development',
        title: 'Саморазвитие'
    },

    {
        id: 'confidence',
        title: 'Уверенность'
    },

    {
        id: 'calm',
        title: 'Спокойствие'
    },

    {
        id: 'selflove',
        title: 'Любовь к себе'
    },

    {
        id: 'success',
        title: 'Успех'
    },

    {
        id: 'happiness',
        title: 'Счастье'
    },

    {
        id: 'relationships',
        title: 'Отношения'
    }

];

// Подготовка списка интересов для сравнения

function normalizeInterests(interests = []) {

    return [...new Set(interests)]

        .filter(id =>

            interestOptions.some(
                item => item.id === id
            )

        )

        .sort();

}

export default function ProfileScreen({ navigation }) {

    const { palette } = useAppTheme();

    const currentUser = useUserStore(state =>

        state.users.find(
            user => user.id === state.currentUserId
        ) || null

    );

    const hasHydrated = useUserStore(
        state => state.hasHydrated
    );

    const authLoading = useUserStore(
        state => state.authLoading
    );

    const profileLoading = useUserStore(
        state => state.profileLoading
    );

    const refreshSession = useUserStore(
        state => state.refreshSession
    );

    const updateProfile = useUserStore(
        state => state.updateProfile
    );

    const logout = useUserStore(
        state => state.logout
    );

    // Сохранённые данные

    const savedName = currentUser?.name || '';

    const savedLogin = currentUser?.login || '';

    const savedInterests = normalizeInterests(
        currentUser?.interests || []
    );

    const savedInterestsKey =
        JSON.stringify(savedInterests);

    // Редактируемые данные

    const [name, setName] = useState(savedName);

    const [login, setLogin] = useState(savedLogin);

    const [interests, setInterests] = useState(
        savedInterests
    );

    const [saving, setSaving] = useState(false);

    const [loggingOut, setLoggingOut] = useState(false);

    const editingDisabled =

        authLoading ||

        profileLoading ||

        saving ||

        loggingOut;

    // Проверка наличия изменений

    const nameChanged = name.trim() !== savedName;

    const loginChanged = login.trim() !== savedLogin;

    const interestsChanged =

        JSON.stringify(
            normalizeInterests(interests)
        ) !== savedInterestsKey;

    const hasChanges =

        nameChanged ||

        loginChanged ||

        interestsChanged;

    // Обновление профиля при открытии

    useFocusEffect(

        useCallback(() => {

            void refreshSession();

        }, [refreshSession])

    );

    // Загрузка сохранённых данных

    useEffect(() => {

        setName(savedName);

        setLogin(savedLogin);

        setInterests(
            JSON.parse(savedInterestsKey)
        );

    }, [

        currentUser?.id,

        savedName,

        savedLogin,

        savedInterestsKey

    ]);

    // Предупреждение при выходе без сохранения

    usePreventRemove(

        Boolean(
            currentUser &&
            !loggingOut &&
            (hasChanges || saving)
        ),

        ({ data }) => {

            if (saving || authLoading) {

                Alert.alert(
                    'Сохранение',
                    'Дождитесь окончания операции.'
                );

                return;

            }

            Alert.alert(

                'Несохранённые изменения',

                'Вы не сохранили изменения профиля. Выйти без сохранения?',

                [

                    {
                        text: 'Остаться',
                        style: 'cancel'
                    },

                    {
                        text: 'Выйти',
                        style: 'destructive',

                        onPress: () =>

                            navigation.dispatch(data.action)

                    }

                ]

            );

        }

    );

    // Переключение интересов

    function toggleInterest(id) {

        if (editingDisabled) {
            return;
        }

        setInterests(previous => {

            if (previous.includes(id)) {

                return previous.filter(
                    interest => interest !== id
                );

            }

            return [
                ...previous,
                id
            ];

        });

    }

    // Сохранение изменений

    async function handleSave() {

        if (

            !currentUser ||

            editingDisabled ||

            !hasChanges

        ) {

            return;

        }

        const cleanName = name.trim();

        const cleanLogin = login.trim();

        // Проверка имени

        if (
            !cleanName ||
            cleanName.length > 100
        ) {

            Alert.alert(

                'Ошибка',

                'Введите корректное имя.'

            );

            return;

        }

        // Проверка логина

        if (!/^[a-zA-Z0-9_.-]{3,50}$/.test(cleanLogin)) {

            Alert.alert(

                'Ошибка',

                'Логин должен содержать от 3 до 50 символов. Допускаются латинские буквы, цифры, точка, дефис и нижнее подчёркивание.'

            );

            return;

        }

        Keyboard.dismiss();

        setSaving(true);

        try {

            // Отправляем только изменённые данные

            const changes = {};

            if (nameChanged) {

                changes.name = cleanName;

            }

            if (loginChanged) {

                changes.login = cleanLogin;

            }

            if (interestsChanged) {

                changes.interests =
                    normalizeInterests(interests);

            }

            const result = await updateProfile(changes);

            if (!result.success) {

                Alert.alert(

                    'Ошибка',

                    result.message ||
                        'Не удалось сохранить изменения.'

                );

                return;

            }

            // Обновляем поля данными с сервера

            if (result.user) {

                setName(result.user.name);

                setLogin(result.user.login);

                setInterests(
                    normalizeInterests(
                        result.user.interests || []
                    )
                );

            }

            Alert.alert(

                'Готово!',

                result.message ||
                    'Изменения профиля сохранены.'

            );

        } finally {

            setSaving(false);

        }

    }

    // Выход из аккаунта

    function handleLogout() {

        if (authLoading || saving || loggingOut) {

            return;

        }

        Alert.alert(

            'Выход из аккаунта',

            hasChanges

                ? 'У вас есть несохранённые изменения. Выйти из аккаунта без сохранения?'

                : 'Вы действительно хотите выйти?',

            [

                {
                    text: 'Отмена',
                    style: 'cancel'
                },

                {
                    text: 'Выйти',
                    style: 'destructive',

                    onPress: async () => {

                        setLoggingOut(true);

                        try {

                            const result = await logout();

                            if (result?.success === false) {

                                Alert.alert(

                                    'Ошибка',

                                    result.message ||
                                        'Не удалось выйти из аккаунта.'

                                );

                            }

                        } finally {

                            setLoggingOut(false);

                        }

                    }

                }

            ]

        );

    }

    // Ожидание восстановления пользователя

    if (!hasHydrated || !currentUser) {

        return (

            <View style={[

                styles.loadingContainer,

                {
                    backgroundColor: palette.background
                }

            ]}>

                <ActivityIndicator

                    size="large"

                    color={palette.primary}

                />

            </View>

        );

    }

    // Первая буква имени для аватара

    const avatarLetter = name.trim()

        ? name.trim().charAt(0).toUpperCase()

        : 'A';

    return (

        <KeyboardAvoidingView

            style={[
                styles.container,
                { backgroundColor: palette.background }
            ]}

            behavior={
                Platform.OS === 'ios'
                    ? 'padding'
                    : 'height'
            }

        >

            <ScrollView

                style={styles.scrollView}

                contentContainerStyle={styles.content}

                showsVerticalScrollIndicator={false}

                keyboardShouldPersistTaps="handled"

            >

                {/* Кнопка назад */}

                <TouchableOpacity

                    style={styles.backButton}

                    disabled={saving || loggingOut}

                    onPress={() => navigation.goBack()}

                >

                    <Text style={[

                        styles.backText,

                        { color: palette.primary }

                    ]}>

                        ‹ Назад

                    </Text>

                </TouchableOpacity>

                {/* Заголовок */}

                <Text style={[

                    styles.title,

                    { color: palette.text }

                ]}>

                    Профиль

                </Text>

                {/* Аватар и информация */}

                <View style={styles.profileHeader}>

                    <View style={[

                        styles.avatar,

                        { backgroundColor: palette.soft }

                    ]}>

                        <Text style={[

                            styles.avatarLetter,

                            { color: palette.primary }

                        ]}>

                            {avatarLetter}

                        </Text>

                    </View>

                    <Text style={[

                        styles.profileName,

                        { color: palette.text }

                    ]}>

                        {name || 'Пользователь'}

                    </Text>

                    <Text style={[

                        styles.profileLogin,

                        { color: palette.secondary }

                    ]}>

                        @{login}

                    </Text>

                </View>

                {/* Личные данные */}

                <View style={styles.section}>

                    <Text style={[

                        styles.sectionTitle,

                        { color: palette.text }

                    ]}>

                        Личные данные

                    </Text>

                    <View style={styles.inputGroup}>

                        <AppInput

                            label="Имя"

                            placeholder="Введите имя"

                            value={name}

                            onChangeText={setName}

                            editable={!editingDisabled}

                            autoCapitalize="none"

                            autoCorrect={false}

                        />

                        <AppInput

                            label="Логин"

                            placeholder="Введите логин"

                            value={login}

                            onChangeText={setLogin}

                            editable={!editingDisabled}

                            autoCapitalize="none"

                            autoCorrect={false}

                        />

                    </View>

                    {profileLoading && (

                        <Text style={[

                            styles.hint,

                            { color: palette.secondary }

                        ]}>

                            Обновление данных профиля...

                        </Text>

                    )}

                </View>

                {/* Интересы */}

                <View style={styles.interestsSection}>

                    <Text style={[

                        styles.sectionTitle,

                        { color: palette.text }

                    ]}>

                        Мои интересы

                    </Text>

                    <View style={styles.interestsContainer}>

                        {interestOptions.map(item => {

                            const selected =
                                interests.includes(item.id);

                            return (

                                <TouchableOpacity

                                    key={item.id}

                                    style={[

                                        styles.interestChip,

                                        {

                                            backgroundColor: selected

                                                ? palette.soft

                                                : palette.surface,

                                            borderColor: selected

                                                ? palette.primary

                                                : palette.border

                                        }

                                    ]}

                                    onPress={() =>
                                        toggleInterest(item.id)
                                    }

                                    disabled={editingDisabled}

                                    activeOpacity={0.75}

                                    accessibilityRole="button"

                                    accessibilityState={{

                                        selected,

                                        disabled: editingDisabled

                                    }}

                                >

                                    <Text style={[

                                        styles.interestText,

                                        {

                                            color: selected

                                                ? palette.primary

                                                : palette.secondary

                                        }

                                    ]}>

                                        {item.title}

                                    </Text>

                                </TouchableOpacity>

                            );

                        })}

                    </View>

                </View>

                {/* Кнопки */}

                <View style={styles.bottomContainer}>

                    <AppButton

                        title={

                            saving

                                ? 'Сохранение...'

                                : 'Сохранить изменения'

                        }

                        variant="primary"

                        size="md"

                        onPress={handleSave}

                        disabled={

                            !hasChanges ||

                            editingDisabled

                        }

                        style={styles.saveButton}

                    />

                    <TouchableOpacity

                        style={[

                            styles.logoutButton,

                            {

                                borderColor: '#C05D7D',

                                opacity:

                                    authLoading || loggingOut

                                        ? 0.6

                                        : 1

                            }

                        ]}

                        onPress={handleLogout}

                        disabled={

                            authLoading ||

                            saving ||

                            loggingOut

                        }

                        activeOpacity={0.8}

                    >

                        <Text style={styles.logoutText}>

                            {loggingOut

                                ? 'Выход...'

                                : 'Выйти из аккаунта'}

                        </Text>

                    </TouchableOpacity>

                </View>

            </ScrollView>

        </KeyboardAvoidingView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    scrollView: {
        flex: 1
    },

    content: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 40,
        paddingBottom: 32
    },

    backButton: {
        alignSelf: 'flex-start',
        paddingVertical: 5,
        marginBottom: 22
    },

    backText: {
        fontSize: 13,
        fontFamily: 'Manrope_500Medium'
    },

    title: {
        fontSize: 28,
        fontFamily: 'Manrope_700Bold'
    },

    profileHeader: {
        alignItems: 'center',
        marginTop: 22,
        marginBottom: 24
    },

    avatar: {
        width: 88,
        height: 88,
        borderRadius: 44,
        justifyContent: 'center',
        alignItems: 'center'
    },

    avatarLetter: {
        fontSize: 36,
        fontFamily: 'Manrope_600SemiBold'
    },

    profileName: {
        fontSize: 22,
        fontFamily: 'Manrope_700Bold',
        marginTop: 12
    },

    profileLogin: {
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        marginTop: 2
    },

    section: {
        marginTop: 0
    },

    sectionTitle: {
        fontSize: 16,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 10
    },

    inputGroup: {
        gap: 12
    },

    hint: {
        fontSize: 11,
        lineHeight: 16,
        fontFamily: 'Manrope_400Regular',
        marginTop: 4
    },

    interestsSection: {
        marginTop: 22
    },

    interestsContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8
    },

    interestChip: {
        minHeight: 34,
        paddingHorizontal: 14,
        borderRadius: 18,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    interestText: {
        fontSize: 12,
        fontFamily: 'Manrope_500Medium'
    },

    bottomContainer: {
        marginTop: 12,
        gap: 12
    },

    saveButton: {
        width: '100%',
        height: 48,
        borderRadius: 16
    },

    logoutButton: {
        width: '100%',
        height: 48,
        borderRadius: 16,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },

    logoutText: {
        color: '#C05D7D',
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold'
    }

});