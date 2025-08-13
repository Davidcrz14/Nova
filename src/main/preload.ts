import { IpcEvents } from '@shared/types/ipc';
import type {
    AICommand,
    AIContext,
    CommandHistoryEntry,
    TerminalConfig
} from '@shared/types/terminal';
import { contextBridge, ipcRenderer } from 'electron';

// API expuesta al renderer process
const electronAPI = {
  // Terminal operations
  terminal: {
    create: (config: TerminalConfig): Promise<string> =>
      ipcRenderer.invoke(IpcEvents.TERMINAL_CREATE, config),

    write: (sessionId: string, data: string): Promise<void> =>
      ipcRenderer.invoke(IpcEvents.TERMINAL_WRITE, sessionId, data),

    resize: (sessionId: string, cols: number, rows: number): Promise<void> =>
      ipcRenderer.invoke(IpcEvents.TERMINAL_RESIZE, sessionId, cols, rows),

    kill: (sessionId: string): Promise<void> =>
      ipcRenderer.invoke(IpcEvents.TERMINAL_KILL, sessionId),

    onData: (callback: (sessionId: string, data: string) => void) => {
      ipcRenderer.on(IpcEvents.TERMINAL_DATA, (_, sessionId, data) =>
        callback(sessionId, data)
      );
    },

    onExit: (callback: (sessionId: string, exitCode: number) => void) => {
      ipcRenderer.on(IpcEvents.TERMINAL_EXIT, (_, sessionId, exitCode) =>
        callback(sessionId, exitCode)
      );
    },

    removeAllListeners: () => {
      ipcRenderer.removeAllListeners(IpcEvents.TERMINAL_DATA);
      ipcRenderer.removeAllListeners(IpcEvents.TERMINAL_EXIT);
    },
  },

  // History operations
  history: {
    add: (entry: Omit<CommandHistoryEntry, 'id' | 'timestamp'>): Promise<void> =>
      ipcRenderer.invoke(IpcEvents.HISTORY_ADD, entry),

    get: (limit?: number): Promise<CommandHistoryEntry[]> =>
      ipcRenderer.invoke(IpcEvents.HISTORY_GET, limit),

    search: (query: string): Promise<CommandHistoryEntry[]> =>
      ipcRenderer.invoke(IpcEvents.HISTORY_SEARCH, query),

    clear: (): Promise<void> =>
      ipcRenderer.invoke(IpcEvents.HISTORY_CLEAR),
  },

  // Window operations
  window: {
    minimize: (): void => ipcRenderer.send(IpcEvents.WINDOW_MINIMIZE),
    maximize: (): void => ipcRenderer.send(IpcEvents.WINDOW_MAXIMIZE),
    close: (): void => ipcRenderer.send(IpcEvents.WINDOW_CLOSE),

    onFocusChanged: (callback: (focused: boolean) => void) => {
      ipcRenderer.on(IpcEvents.WINDOW_FOCUS_CHANGED, (_, focused) =>
        callback(focused)
      );
    },
  },

  // App operations
  app: {
    getVersion: (): Promise<string> =>
      ipcRenderer.invoke(IpcEvents.APP_GET_VERSION),

    quit: (): void =>
      ipcRenderer.send(IpcEvents.APP_QUIT),
  },

  // AI Assistant operations
  ai: {
    generateCommand: (query: string, context?: AIContext): Promise<AICommand> =>
      ipcRenderer.invoke(IpcEvents.AI_GENERATE_COMMAND, query, context),

    generateSuggestions: (query: string, count?: number, context?: AIContext): Promise<AICommand[]> =>
      ipcRenderer.invoke(IpcEvents.AI_GENERATE_SUGGESTIONS, query, count, context),

    setEnabled: (enabled: boolean): Promise<boolean> =>
      ipcRenderer.invoke(IpcEvents.AI_SET_ENABLED, enabled),

    getEnabled: (): Promise<boolean> =>
      ipcRenderer.invoke(IpcEvents.AI_GET_ENABLED),
  },
};

// Exponer API al contexto global del renderer
contextBridge.exposeInMainWorld('electronAPI', electronAPI);

// Tipos para TypeScript
export type ElectronAPI = typeof electronAPI;
