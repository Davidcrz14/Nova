// Configuración de terminal
export interface TerminalConfig {
  shell?: string;
  cwd?: string;
  env?: Record<string, string>;
  args?: string[];
  cols?: number;
  rows?: number;
}

// Sesión de terminal activa
export interface TerminalSession {
  id: string;
  config: TerminalConfig;
  pid: number;
  createdAt: Date;
  isActive: boolean;
}

// Entrada del historial de comandos
export interface CommandHistoryEntry {
  id: string;
  command: string;
  output: string;
  exitCode: number;
  cwd: string;
  timestamp: Date;
  duration: number; // en milisegundos
  sessionId: string;
}

// Bloque de comando para la UI
export interface CommandBlock {
  id: string;
  command: string;
  output: string;
  exitCode: number | null;
  startTime: Date;
  endTime?: Date;
  cwd: string;
  isCollapsed: boolean;
  isRunning: boolean;
}

// Estado de la terminal
export interface TerminalState {
  sessions: Map<string, TerminalSession>;
  activeSessionId: string | null;
  history: CommandHistoryEntry[];
  searchQuery: string;
  isSearchActive: boolean;
}

// Configuración de la aplicación
export interface AppConfig {
  theme: 'dark' | 'light' | 'auto';
  fontSize: number;
  fontFamily: string;
  shell: {
    default: string;
    powershell: string;
    cmd: string;
    wsl: string;
  };
  terminal: {
    cursorBlink: boolean;
    cursorStyle: 'block' | 'underline' | 'bar';
    scrollback: number;
    bellSound: boolean;
  };
  ui: {
    showWelcome: boolean;
    compactMode: boolean;
    showLineNumbers: boolean;
  };
}

// Información del sistema
export interface SystemInfo {
  platform: string;
  arch: string;
  version: string;
  shells: string[];
}

// AI Assistant types
export interface AICommand {
  id: string;
  query: string;
  command: string;
  explanation: string;
  confidence: number;
  timestamp: Date;
}

export interface AIContext {
  currentDir?: string;
  shell?: string;
  platform?: string;
}
