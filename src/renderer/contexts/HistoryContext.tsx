import React, { createContext, useContext, useReducer } from 'react';

interface HistoryEntry {
    id: string;
    command: string;
    output: string;
    timestamp: Date;
    exitCode: number | null;
    sessionId: string;
}

interface HistoryState {
    entries: HistoryEntry[];
    searchTerm: string;
    filteredEntries: HistoryEntry[];
}

interface HistoryContextType {
    state: HistoryState;
    addEntry: (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => void;
    searchHistory: (term: string) => void;
    clearHistory: () => void;
    getSessionHistory: (sessionId: string) => HistoryEntry[];
}

type HistoryAction =
    | { type: 'ADD_ENTRY'; payload: HistoryEntry }
    | { type: 'SEARCH_HISTORY'; payload: string }
    | { type: 'CLEAR_HISTORY' };

const initialState: HistoryState = {
    entries: [],
    searchTerm: '',
    filteredEntries: [],
};

function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
    switch (action.type) {
        case 'ADD_ENTRY':
            const newEntries = [...state.entries, action.payload];
            return {
                ...state,
                entries: newEntries,
                filteredEntries: state.searchTerm
                    ? newEntries.filter(entry =>
                        entry.command.toLowerCase().includes(state.searchTerm.toLowerCase()) ||
                        entry.output.toLowerCase().includes(state.searchTerm.toLowerCase())
                    )
                    : newEntries,
            };

        case 'SEARCH_HISTORY':
            const filteredEntries = action.payload
                ? state.entries.filter(entry =>
                    entry.command.toLowerCase().includes(action.payload.toLowerCase()) ||
                    entry.output.toLowerCase().includes(action.payload.toLowerCase())
                )
                : state.entries;

            return {
                ...state,
                searchTerm: action.payload,
                filteredEntries,
            };

        case 'CLEAR_HISTORY':
            return {
                ...state,
                entries: [],
                filteredEntries: [],
                searchTerm: '',
            };

        default:
            return state;
    }
}

const HistoryContext = createContext<HistoryContextType | undefined>(undefined);

export const HistoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(historyReducer, initialState);

    const addEntry = (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
        const newEntry: HistoryEntry = {
            ...entry,
            id: `${Date.now()}-${Math.random()}`,
            timestamp: new Date(),
        };
        dispatch({ type: 'ADD_ENTRY', payload: newEntry });
    };

    const searchHistory = (term: string) => {
        dispatch({ type: 'SEARCH_HISTORY', payload: term });
    };

    const clearHistory = () => {
        dispatch({ type: 'CLEAR_HISTORY' });
    };

    const getSessionHistory = (sessionId: string) => {
        return state.entries.filter(entry => entry.sessionId === sessionId);
    };

    const value: HistoryContextType = {
        state,
        addEntry,
        searchHistory,
        clearHistory,
        getSessionHistory,
    };

    return <HistoryContext.Provider value={value}>{children}</HistoryContext.Provider>;
};

export const useHistory = (): HistoryContextType => {
    const context = useContext(HistoryContext);
    if (context === undefined) {
        throw new Error('useHistory must be used within a HistoryProvider');
    }
    return context;
};
