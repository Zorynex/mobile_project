
import React, {
    createContext,
    useContext,
    useState
} from 'react';

const NotificationContext = createContext(null);

const defaultSettings = {
    enabled: true,
    time: '09:00',
    contentType: 'quotes'
};

export function NotificationProvider({ children }) {

    const [config, setConfig] = useState(defaultSettings);

    const [savedConfig, setSavedConfig] = useState(defaultSettings);

    // Изменение настроек
    function updateConfig(key, value) {
        setConfig(previous => ({
            ...previous,
            [key]: value
        }));
    }

    // Сохранение настроек
    function saveConfig() {
        setSavedConfig({ ...config });
    }

    return (
        <NotificationContext.Provider
            value={{
                config,
                savedConfig,
                updateConfig,
                saveConfig
            }}
        >
            {children}
        </NotificationContext.Provider>
    );
}

export function useNotificationSettings() {

    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            'useNotificationSettings must be used inside NotificationProvider'
        );
    }

    return context;
}
