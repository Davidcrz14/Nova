import type { CommandBlock, TerminalConfig } from '@shared/types/terminal';
import React, { createContext, useContext, useEffect, useReducer, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface TerminalState {
    sessions: Map<string, TerminalSessionData>;
    activeSessionId: string | null;
    isCreatingSession: boolean;
    error: string | null;
}

interface TerminalSessionData {
    id: string;
    config: TerminalConfig;
    blocks: CommandBlock[];
    currentCommand: string;
    isActive: boolean;
    createdAt: Date;
}

interface TerminalContextType {
    state: TerminalState;
    createSession: (config?: Partial<TerminalConfig>) => Promise<string>;
    switchSession: (sessionId: string) => void;
    closeSession: (sessionId: string) => void;
    writeToTerminal: (sessionId: string, data: string) => void;
    addCommandBlock: (sessionId: string, command: string) => void;
    updateCommandBlock: (sessionId: string, blockId: string, updates: Partial<CommandBlock>) => void;
    clearError: () => void;
}

type TerminalAction =
    | { type: 'SET_CREATING_SESSION'; payload: boolean }
    | { type: 'ADD_SESSION'; payload: TerminalSessionData }
    | { type: 'REMOVE_SESSION'; payload: string }
    | { type: 'SET_ACTIVE_SESSION'; payload: string | null }
    | { type: 'ADD_COMMAND_BLOCK'; payload: { sessionId: string; block: CommandBlock } }
    | { type: 'UPDATE_COMMAND_BLOCK'; payload: { sessionId: string; blockId: string; updates: Partial<CommandBlock> } }
    | { type: 'APPEND_OUTPUT'; payload: { sessionId: string; blockId: string; output: string } }
    | { type: 'SET_ERROR'; payload: string }
    | { type: 'CLEAR_ERROR' };

const initialState: TerminalState = {
    sessions: new Map(),
    activeSessionId: null,
    isCreatingSession: false,
    error: null,
};

function terminalReducer(state: TerminalState, action: TerminalAction): TerminalState {
    switch (action.type) {
        case 'SET_CREATING_SESSION':
            return { ...state, isCreatingSession: action.payload };

        case 'ADD_SESSION': {
            const newSessions = new Map(state.sessions);
            newSessions.set(action.payload.id, action.payload);
            return {
                ...state,
                sessions: newSessions,
                activeSessionId: action.payload.id,
                isCreatingSession: false,
            };
        }

        case 'REMOVE_SESSION': {
            const newSessions = new Map(state.sessions);
            newSessions.delete(action.payload);
            
            let newActiveSessionId = state.activeSessionId;
            if (state.activeSessionId === action.payload) {
                const remainingSessions = Array.from(newSessions.keys());
                newActiveSessionId = remainingSessions.length > 0 ? remainingSessions[0] : null;
            }
            
            return {
                ...state,
                sessions: newSessions,
                activeSessionId: newActiveSessionId,
            };
        }

        case 'SET_ACTIVE_SESSION':
            return { ...state, activeSessionId: action.payload };

        case 'ADD_COMMAND_BLOCK': {
            const newSessions = new Map(state.sessions);
            const session = newSessions.get(action.payload.sessionId);
            if (session) {
                session.blocks.push(action.payload.block);
                newSessions.set(action.payload.sessionId, { ...session });
            }
            return { ...state, sessions: newSessions };
        }

        case 'UPDATE_COMMAND_BLOCK': {
            const newSessions = new Map(state.sessions);
            const session = newSessions.get(action.payload.sessionId);
            if (session) {
                const blockIndex = session.blocks.findIndex(b => b.id === action.payload.blockId);
                if (blockIndex !== -1) {
                    session.blocks[blockIndex] = { ...session.blocks[blockIndex], ...action.payload.updates };
                    newSessions.set(action.payload.sessionId, { ...session });
                }
            }
            return { ...state, sessions: newSessions };
        }

        case 'APPEND_OUTPUT': {
            const newSessions = new Map(state.sessions);
            const session = newSessions.get(action.payload.sessionId);
            if (session) {
                const blockIndex = session.blocks.findIndex(b => b.id === action.payload.blockId);
                if (blockIndex !== -1) {
                    const block = session.blocks[blockIndex];
                    session.blocks[blockIndex] = {
                        ...block,
                        output: block.output + action.payload.output,
                    };
                    newSessions.set(action.payload.sessionId, { ...session });
                }
            }
            return { ...state, sessions: newSessions };
        }

        case 'SET_ERROR':
            return { ...state, error: action.payload };

        case 'CLEAR_ERROR':
            return { ...state, error: null };

        default:
            return state;
    }
}

const TerminalContext = createContext<TerminalContextType | undefined>(undefined);

export const TerminalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(terminalReducer, initialState);
    const currentBlockRef = useRef<{ sessionId: string; blockId: string } | null>(null);

    useEffect(() => {
        const handleTerminalData = (sessionId: string, data: string) => {
            if (currentBlockRef.current && currentBlockRef.current.sessionId === sessionId) {
                dispatch({
                    type: 'APPEND_OUTPUT',
                    payload: {
                        sessionId,
                        blockId: currentBlockRef.current.blockId,
                        output: data,
                    },
                });
            }
        };

        const handleTerminalExit = (sessionId: string, exitCode: number) => {
            console.log(`Terminal ${sessionId} exited with code ${exitCode}`);

            if (currentBlockRef.current && currentBlockRef.current.sessionId === sessionId) {
                dispatch({
                    type: 'UPDATE_COMMAND_BLOCK',
                    payload: {
                        sessionId,
                        blockId: currentBlockRef.current.blockId,
                        updates: {
                            exitCode,
                            isRunning: false,
                            endTime: new Date(),
                        },
                    },
                });
                currentBlockRef.current = null;
            }
        };

        window.electronAPI.terminal.onData(handleTerminalData);
        window.electronAPI.terminal.onExit(handleTerminalExit);

        return () => {
            window.electronAPI.terminal.removeAllListeners();
        };
    }, []);

    const createSession = async (config: Partial<TerminalConfig> = {}): Promise<string> => {
        dispatch({ type: 'SET_CREATING_SESSION', payload: true });

        try {
            const defaultConfig: TerminalConfig = {
                shell: 'pwsh.exe',
                cwd: 'C:\\Users',
                cols: 80,
                rows: 24,
                ...config,
            };

            const sessionId = await window.electronAPI.terminal.create(defaultConfig);

            const sessionData: TerminalSessionData = {
                id: sessionId,
                config: defaultConfig,
                blocks: [],
                currentCommand: '',
                isActive: true,
                createdAt: new Date(),
            };

            dispatch({ type: 'ADD_SESSION', payload: sessionData });
            return sessionId;
        } catch (error) {
            console.error('Error creating terminal session:', error);
            const errorMessage = error instanceof Error ? error.message : 'Error desconocido al crear sesión de terminal';
            dispatch({ type: 'SET_ERROR', payload: errorMessage });
            dispatch({ type: 'SET_CREATING_SESSION', payload: false });
            throw error;
        }
    };

    const switchSession = (sessionId: string) => {
        if (state.sessions.has(sessionId)) {
            dispatch({ type: 'SET_ACTIVE_SESSION', payload: sessionId });
        }
    };

    const closeSession = async (sessionId: string) => {
        try {
            await window.electronAPI.terminal.kill(sessionId);
            
            if (currentBlockRef.current && currentBlockRef.current.sessionId === sessionId) {
                currentBlockRef.current = null;
            }
            
            dispatch({ type: 'REMOVE_SESSION', payload: sessionId });
        } catch (error) {
            console.error('Error closing terminal session:', error);
            dispatch({ type: 'SET_ERROR', payload: 'Error al cerrar sesión de terminal' });
        }
    };

    const writeToTerminal = (sessionId: string, data: string) => {
        window.electronAPI.terminal.write(sessionId, data);
    };

    const addCommandBlock = (sessionId: string, command: string) => {
        const blockId = uuidv4();
        const block: CommandBlock = {
            id: blockId,
            command: command.trim(),
            output: '',
            exitCode: null,
            startTime: new Date(),
            cwd: state.sessions.get(sessionId)?.config.cwd || '',
            isCollapsed: false,
            isRunning: true,
        };

        dispatch({
            type: 'ADD_COMMAND_BLOCK',
            payload: { sessionId, block },
        });

        currentBlockRef.current = { sessionId, blockId };
    };

    const updateCommandBlock = (sessionId: string, blockId: string, updates: Partial<CommandBlock>) => {
        dispatch({
            type: 'UPDATE_COMMAND_BLOCK',
            payload: { sessionId, blockId, updates },
        });
    };

    const clearError = () => {
        dispatch({ type: 'CLEAR_ERROR' });
    };

    const value: TerminalContextType = {
        state,
        createSession,
        switchSession,
        closeSession,
        writeToTerminal,
        addCommandBlock,
        updateCommandBlock,
        clearError,
    };

    return <TerminalContext.Provider value={value}>{children}</TerminalContext.Provider>;
};

export const useTerminal = (): TerminalContextType => {
    const context = useContext(TerminalContext);
    if (context === undefined) {
        throw new Error('useTerminal must be used within a TerminalProvider');
    }
    return context;
};
