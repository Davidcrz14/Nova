import React, { createContext, useContext, useReducer } from 'react';

interface AppState {
    fontFamily: string;
    fontSize: number;
    theme: 'dark' | 'light';
    isLoading: boolean;
}

interface AppContextType {
    state: AppState;
    setFontFamily: (fontFamily: string) => void;
    setFontSize: (fontSize: number) => void;
    setTheme: (theme: 'dark' | 'light') => void;
    setLoading: (isLoading: boolean) => void;
}

type AppAction =
    | { type: 'SET_FONT_FAMILY'; payload: string }
    | { type: 'SET_FONT_SIZE'; payload: number }
    | { type: 'SET_THEME'; payload: 'dark' | 'light' }
    | { type: 'SET_LOADING'; payload: boolean };

const initialState: AppState = {
    fontFamily: 'Fira Code, Consolas, monospace',
    fontSize: 14,
    theme: 'dark',
    isLoading: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
    switch (action.type) {
        case 'SET_FONT_FAMILY':
            return { ...state, fontFamily: action.payload };
        case 'SET_FONT_SIZE':
            return { ...state, fontSize: action.payload };
        case 'SET_THEME':
            return { ...state, theme: action.payload };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        default:
            return state;
    }
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialState);

    const setFontFamily = (fontFamily: string) => {
        dispatch({ type: 'SET_FONT_FAMILY', payload: fontFamily });
    };

    const setFontSize = (fontSize: number) => {
        dispatch({ type: 'SET_FONT_SIZE', payload: fontSize });
    };

    const setTheme = (theme: 'dark' | 'light') => {
        dispatch({ type: 'SET_THEME', payload: theme });
    };

    const setLoading = (isLoading: boolean) => {
        dispatch({ type: 'SET_LOADING', payload: isLoading });
    };

    const value: AppContextType = {
        state,
        setFontFamily,
        setFontSize,
        setTheme,
        setLoading,
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = (): AppContextType => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
