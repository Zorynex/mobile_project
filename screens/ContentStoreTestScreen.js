import React, { useState } from 'react';

import {
    View,
    Text,
    ScrollView,
    StyleSheet,
    Alert
} from 'react-native';

import AppButton from '../components/ui/AppButton';
import AppCard from '../components/ui/AppCard';

import { useAppTheme } from '../store/ThemeContext';
import { useContentStore } from '../store/useContentStore';

export default function ContentStoreTestScreen() {

    const { palette } = useAppTheme();

    const {
        items,
        favorites,
        loading,
        hasHydrated,
        loadContent,
        addContent,
        updateContent,
        deleteContent,
        toggleFavorite
    } = useContentStore();

    const [busy, setBusy] = useState(false);

    const testItem = items.find(
        item => item.metadata?.test === true
    );

    const ready = hasHydrated && !busy;

    // Обработка асинхронных операций

    async function runAction(action) {

        setBusy(true);

        try {

            await action();

        } catch (error) {

            Alert.alert('Ошибка', error.message);

        } finally {

            setBusy(false);

        }

    }

    // READ

    async function testRead() {

        const result = await loadContent();

        Alert.alert(
            'Загрузка завершена',
            `Загружено материалов: ${result.length}`
        );

    }

    // CREATE

    async function testCreate() {

        await addContent({

            type: 'quotes',

            text: 'Тестовая цитата',

            author: {
                name: 'MindFlow'
            },

            category: {
                id: 'motivation',
                name: 'Мотивация'
            },

            metadata: {
                priority: 1,
                language: 'ru',
                test: true
            }

        });

    }

    // UPDATE

    async function testUpdate() {

        if (!testItem) return;

        await updateContent(testItem.id, {

            text: 'Тестовая цитата изменена'

        });

    }

    // DELETE

    async function testDelete() {

        if (!testItem) return;

        await deleteContent(testItem.id);

    }

    return (

        <ScrollView
            style={[
                styles.container,
                { backgroundColor: palette.background }
            ]}
            contentContainerStyle={styles.content}
        >

            <Text style={[
                styles.title,
                { color: palette.text }
            ]}>
                Тестирование Zustand
            </Text>

            <AppCard style={styles.card}>

                <Text style={[
                    styles.info,
                    { color: palette.text }
                ]}>
                    Всего материалов: {items.length}
                </Text>

                <Text style={[
                    styles.info,
                    { color: palette.text }
                ]}>
                    Цитаты: {
                        items.filter(
                            item => item.type === 'quotes'
                        ).length
                    }
                </Text>

                <Text style={[
                    styles.info,
                    { color: palette.text }
                ]}>
                    Аффирмации: {
                        items.filter(
                            item => item.type === 'affirmations'
                        ).length
                    }
                </Text>

                <Text style={[
                    styles.info,
                    { color: palette.text }
                ]}>
                    Избранное: {favorites.length}
                </Text>

                <Text style={[
                    styles.info,
                    { color: palette.primary }
                ]}>
                    {hasHydrated
                        ? 'Хранилище восстановлено'
                        : 'Восстановление данных...'}
                </Text>

            </AppCard>

            <View style={styles.buttons}>

                <AppButton
                    title="READ — Загрузить"
                    loading={loading}
                    disabled={!ready}
                    onPress={() => runAction(testRead)}
                />

                <AppButton
                    title="CREATE — Добавить"
                    variant="secondary"
                    disabled={!ready || !!testItem}
                    onPress={() => runAction(testCreate)}
                />

                <AppButton
                    title="UPDATE — Изменить"
                    variant="outline"
                    disabled={!ready || !testItem}
                    onPress={() => runAction(testUpdate)}
                />

                <AppButton
                    title="DELETE — Удалить"
                    variant="danger"
                    disabled={!ready || !testItem}
                    onPress={() => runAction(testDelete)}
                />

                <AppButton
                    title="Изменить избранное"
                    variant="secondary"
                    disabled={!ready || !testItem}
                    onPress={() => {

                        if (testItem) {
                            toggleFavorite(testItem.id);
                        }

                    }}
                />

            </View>

            <AppCard style={styles.card}>

                <Text style={[
                    styles.sectionTitle,
                    { color: palette.text }
                ]}>
                    Тестовый материал
                </Text>

                <Text style={[
                    styles.info,
                    { color: palette.secondary }
                ]}>
                    {testItem
                        ? testItem.text
                        : 'Материал отсутствует'}
                </Text>

                {testItem && (

                    <>

                        <Text style={[
                            styles.info,
                            { color: palette.secondary }
                        ]}>
                            ID: {testItem.id}
                        </Text>

                        <Text style={[
                            styles.info,
                            { color: palette.primary }
                        ]}>
                            {favorites.includes(testItem.id)
                                ? 'В избранном'
                                : 'Не в избранном'}
                        </Text>

                    </>

                )}

            </AppCard>

        </ScrollView>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1
    },

    content: {
        paddingHorizontal: 20,
        paddingTop: 48,
        paddingBottom: 30
    },

    title: {
        fontSize: 24,
        fontFamily: 'Manrope_700Bold',
        marginBottom: 20
    },

    card: {
        marginBottom: 18
    },

    info: {
        fontSize: 14,
        fontFamily: 'Manrope_400Regular',
        marginVertical: 5
    },

    buttons: {
        gap: 12,
        marginBottom: 20
    },

    sectionTitle: {
        fontSize: 17,
        fontFamily: 'Manrope_600SemiBold',
        marginBottom: 8
    }

});