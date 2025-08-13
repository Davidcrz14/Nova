import type { TerminalConfig } from '@shared/types/terminal';

interface ElectronAPI {
  terminal: {
    create: (config: TerminalConfig) => Promise<string>;
    write: (sessionId: string, data: string) => void;
    kill: (sessionId: string) => Promise<void>;
    onData: (callback: (sessionId: string, data: string) => void) => void;
    onExit: (callback: (sessionId: string, exitCode: number) => void) => void;
    removeAllListeners: () => void;
  };
  window?: {
    minimize: () => void;
    maximize: () => void;
    close: () => void;
  };
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}

export { };
