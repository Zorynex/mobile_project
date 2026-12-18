
import React, {
    createContext,
    useContext,
    useState
} from 'react';

const WidgetContext = createContext(null);

const defaultConfig = {
    size: '4x2',
    contentType: 'quotes',
    accentId: 'lavender'
};

export function WidgetProvider({ children }) {

    const [config, setConfig] = useState(defaultConfig);

    const [savedConfig, setSavedConfig] = useState(defaultConfig);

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
        <WidgetContext.Provider
            value={{
                config,
                savedConfig,
                updateConfig,
                saveConfig
            }}
        >
            {children}
        </WidgetContext.Provider>
    );
}

export function useWidget() {

    const context = useContext(WidgetContext);

    if (!context) {
        throw new Error(
            'useWidget must be used inside WidgetProvider'
        );
    }

    return context;
}
