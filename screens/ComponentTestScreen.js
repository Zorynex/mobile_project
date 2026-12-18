
import React, { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    Pressable,
    StyleSheet
} from 'react-native';

import {
    CheckCircle,
    AlertTriangle,
    Heart,
    Search
} from 'lucide-react-native';

// UI Kit

import AppCard from '../components/ui/AppCard';
import StatusBadge from '../components/ui/StatusBadge';
import AppInput from '../components/ui/AppInput';
import AppButton from '../components/ui/AppButton';
import AppModal from '../components/ui/AppModal';
import AppBottomSheet from '../components/ui/AppBottomSheet';

// Контекст темы

import { useAppTheme } from '../store/ThemeContext';

export default function ComponentTestScreen({ navigation }) {

    const { palette } = useAppTheme();

    // Состояния полей

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [description, setDescription] = useState('');
    const [search, setSearch] = useState('');

    // Состояния модальных окон

    const [modalVisible, setModalVisible] = useState(false);
    const [sheetVisible, setSheetVisible] = useState(false);

    // Проверка электронной почты

    const emailError =
        email.length > 0 && !email.includes('@')
            ? 'Введите корректный адрес'
            : null;

    return (

        <>

            {/* Основной тестовый экран */}

            <ScrollView
                style={[
                    styles.container,
                    {
                        backgroundColor: palette.background
                    }
                ]}
                contentContainerStyle={styles.content}
                keyboardShouldPersistTaps="handled"
            >

                {/* Возврат */}

                <Pressable
                    onPress={() => navigation.navigate('Main')}
                    style={styles.backButton}
                >
                    <Text style={{ color: palette.primary }}>
                        ← Вернуться в приложение
                    </Text>
                </Pressable>

                {/* Заголовок */}

                <Text style={[
                    styles.title,
                    { color: palette.text }
                ]}>
                    Проверка UI-Kit
                </Text>

                <Text style={[
                    styles.subtitle,
                    { color: palette.secondary }
                ]}>
                    Тестирование компонентов и их состояний
                </Text>


                {/* ========================= */}
                {/* AppButton */}
                {/* ========================= */}

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    AppButton
                </Text>

                <View style={styles.buttonGroup}>

                    {/* Варианты оформления */}

                    <AppButton
                        title="Primary"
                        variant="primary"
                        onPress={() => console.log('Primary pressed')}
                    />

                    <AppButton
                        title="Secondary"
                        variant="secondary"
                        onPress={() => console.log('Secondary pressed')}
                    />

                    <AppButton
                        title="Outline"
                        variant="outline"
                        onPress={() => console.log('Outline pressed')}
                    />

                    <AppButton
                        title="Danger"
                        variant="danger"
                        onPress={() => console.log('Danger pressed')}
                    />

                    {/* Размеры */}

                    <Text style={[
                        styles.groupTitle,
                        { color: palette.secondary }
                    ]}>
                        Размеры кнопок
                    </Text>

                    <AppButton
                        title="Маленькая кнопка"
                        size="sm"
                        onPress={() => console.log('Small pressed')}
                    />

                    <AppButton
                        title="Средняя кнопка"
                        size="md"
                        onPress={() => console.log('Medium pressed')}
                    />

                    <AppButton
                        title="Большая кнопка"
                        size="lg"
                        onPress={() => console.log('Large pressed')}
                    />

                    {/* Иконка */}

                    <Text style={[
                        styles.groupTitle,
                        { color: palette.secondary }
                    ]}>
                        Кнопка с иконкой
                    </Text>

                    <AppButton
                        title="Добавить в избранное"
                        variant="primary"
                        leftIcon={Heart}
                        onPress={() => console.log('Favorite pressed')}
                    />

                    {/* Состояния */}

                    <Text style={[
                        styles.groupTitle,
                        { color: palette.secondary }
                    ]}>
                        Состояния кнопок
                    </Text>

                    <AppButton
                        title="Загрузка"
                        loading
                        onPress={() => console.log('Loading pressed')}
                    />

                    <AppButton
                        title="Неактивная кнопка"
                        disabled
                        onPress={() => console.log('Disabled pressed')}
                    />

                </View>


                {/* ========================= */}
                {/* AppCard */}
                {/* ========================= */}

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    AppCard
                </Text>

                <View style={styles.componentGroup}>

                    <AppCard>
                        <Text style={{
                            color: palette.text,
                            fontSize: 16,
                            fontFamily: 'Manrope_600SemiBold'
                        }}>
                            Обычная карточка
                        </Text>

                        <Text style={{
                            color: palette.secondary
                        }}>
                            Стандартный вариант оформления.
                        </Text>
                    </AppCard>

                    <AppCard variant="soft">
                        <Text style={{ color: palette.text }}>
                            Карточка с мягким фоном
                        </Text>
                    </AppCard>

                    <AppCard
                        variant="outlined"
                        onPress={() => console.log('Card pressed')}
                    >
                        <Text style={{ color: palette.text }}>
                            Нажми на эту карточку
                        </Text>
                    </AppCard>

                </View>


                {/* ========================= */}
                {/* StatusBadge */}
                {/* ========================= */}

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    StatusBadge
                </Text>

                <View style={styles.badges}>

                    <StatusBadge
                        label="Успешно"
                        status="success"
                        icon={CheckCircle}
                    />

                    <StatusBadge
                        label="Внимание"
                        status="warning"
                        icon={AlertTriangle}
                    />

                    <StatusBadge
                        label="Ошибка"
                        status="error"
                    />

                    <StatusBadge
                        label="Новое"
                        status="info"
                    />

                    <StatusBadge
                        label="Неактивно"
                        status="neutral"
                    />

                    <StatusBadge
                        label="Избранное"
                        status="success"
                        variant="outline"
                        icon={Heart}
                    />

                </View>


                {/* ========================= */}
                {/* AppModal */}
                {/* ========================= */}

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    AppModal
                </Text>

                <AppButton
                    title="Открыть модальное окно"
                    onPress={() => setModalVisible(true)}
                />


                {/* ========================= */}
                {/* AppBottomSheet */}
                {/* ========================= */}

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    AppBottomSheet
                </Text>

                <AppButton
                    title="Открыть нижнюю панель"
                    onPress={() => setSheetVisible(true)}
                />


                {/* ========================= */}
                {/* AppInput */}
                {/* ========================= */}

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    AppInput
                </Text>

                <View style={styles.componentGroup}>

                    <AppInput
                        label="Имя пользователя"
                        placeholder="Введите имя"
                        value={username}
                        onChangeText={setUsername}
                        helperText="Это имя будет отображаться в профиле"
                    />

                    <AppInput
                        label="Пароль"
                        placeholder="Введите пароль"
                        value={password}
                        onChangeText={setPassword}
                        secure
                    />

                    <AppInput
                        label="Электронная почта"
                        placeholder="example@mail.com"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={emailError}
                    />

                    <AppInput
                        placeholder="Поиск"
                        leftIcon={Search}
                        value={search}
                        onChangeText={setSearch}
                    />

                    <AppInput
                        label="О себе"
                        placeholder="Расскажите немного о себе..."
                        value={description}
                        onChangeText={setDescription}
                        multiline
                        numberOfLines={4}
                        maxLength={250}
                        showCharacterCount
                    />

                    <AppInput
                        label="Имя пользователя (только чтение)"
                        value="Mindflow_User"
                        disabled
                    />

                </View>

                {/* Информация */}

                <Text style={[
                    styles.info,
                    { color: palette.secondary }
                ]}>
                    Изменяй тему и цветовой акцент в настройках,
                    чтобы проверить адаптацию компонентов.
                </Text>

            </ScrollView>


            {/* ========================= */}
            {/* AppModal */}
            {/* Вне ScrollView */}
            {/* ========================= */}

            <AppModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                title="Добро пожаловать!"
            >

                <Text style={{
                    color: palette.secondary,
                    fontSize: 14,
                    lineHeight: 22,
                    marginBottom: 20
                }}>
                    Это тестовое модальное окно MindFlow.
                    Здесь можно размещать текст, поля ввода,
                    кнопки и другие компоненты.
                </Text>

                <AppButton
                    title="Понятно"
                    onPress={() => setModalVisible(false)}
                />

            </AppModal>


            {/* ========================= */}
            {/* AppBottomSheet */}
            {/* Вне ScrollView */}
            {/* ========================= */}

            <AppBottomSheet
                visible={sheetVisible}
                onClose={() => setSheetVisible(false)}
                title="Дополнительные настройки"
                closeOnBackdropPress={true}
            >

                <Text style={{
                    color: palette.secondary,
                    fontSize: 14,
                    lineHeight: 22,
                    marginBottom: 20
                }}>
                    Это тестовая нижняя панель MindFlow.
                    Здесь можно размещать настройки,
                    переключатели, списки и другие элементы.
                </Text>

                <AppButton
                    title="Сохранить"
                    onPress={() => setSheetVisible(false)}
                />

            </AppBottomSheet>

        </>

    );

}


const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    content: {
        padding: 20,
        paddingTop: 35,
        paddingBottom: 45
    },

    backButton: {
        marginBottom: 25
    },

    title: {
        fontSize: 25,
        fontFamily: 'Manrope_700Bold'
    },

    subtitle: {
        fontSize: 13,
        fontFamily: 'Manrope_400Regular',
        marginTop: 5,
        marginBottom: 30
    },

    sectionTitle: {
        fontSize: 21,
        fontFamily: 'Manrope_700Bold',
        marginTop: 25,
        marginBottom: 15
    },

    groupTitle: {
        fontSize: 14,
        fontFamily: 'Manrope_600SemiBold',
        marginTop: 8,
        marginBottom: 2
    },

    buttonGroup: {
        gap: 12
    },

    componentGroup: {
        gap: 14
    },

    info: {
        fontSize: 12,
        lineHeight: 19,
        marginTop: 20
    },

    badges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        marginBottom: 10
    }

});
