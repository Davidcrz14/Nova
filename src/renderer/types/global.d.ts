import type { AICommand, AIContext, CommandHistoryEntry, TerminalConfig } from '@shared/types/terminal';

interface ElectronAPI {
  terminal: {
    create: (config: TerminalConfig) => Promise<string>;
    write: (sessionId: string, data: string) => void;
    resize: (sessionId: string, cols: number, rows: number) => Promise<void>;
    kill: (sessionId: string) => Promise<void>;
    onData: (callback: (sessionId: string, data: string) => void) => void;
    onExit: (callback: (sessionId: string, exitCode: number) => void) => void;
    removeAllListeners: () => void;
  };
  history: {
    add: (entry: Omit<CommandHistoryEntry, 'id' | 'timestamp'>) => Promise<void>;
    get: (limit?: number) => Promise<CommandHistoryEntry[]>;
    search: (query: string) => Promise<CommandHistoryEntry[]>;
    clear: () => Promise<void>;
  };
  window: {
    minimize: () => void;
    maximize: () => void;
    close: () => void;
    onFocusChanged: (callback: (focused: boolean) => void) => void;
  };
  app: {
    getVersion: () => Promise<string>;
    quit: () => void;
  };
  ai: {
    generateCommand: (query: string, context?: AIContext) => Promise<AICommand>;
    generateSuggestions: (query: string, count?: number, context?: AIContext) => Promise<AICommand[]>;
    setEnabled: (enabled: boolean) => Promise<boolean>;
    getEnabled: () => Promise<boolean>;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export { };

