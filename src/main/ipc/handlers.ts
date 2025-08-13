import { IpcEvents } from '@shared/types/ipc';
import type { AIContext, CommandHistoryEntry, TerminalConfig } from '@shared/types/terminal';
import { BrowserWindow, app, ipcMain } from 'electron';
import { AIAssistantManager } from '../services/AIAssistantManager';
import { HistoryManager } from '../services/HistoryManager';
import { TerminalManager } from '../services/TerminalManager';

export function setupIpcHandlers(
  terminalManager: TerminalManager,
  historyManager: HistoryManager,
  aiAssistantManager: AIAssistantManager
): void {
  // Terminal handlers
  setupTerminalHandlers(terminalManager);

  // History handlers
  setupHistoryHandlers(historyManager);

  // AI Assistant handlers
  setupAIHandlers(aiAssistantManager);

  // Window handlers
  setupWindowHandlers();

  // App handlers
  setupAppHandlers();
}

function setupTerminalHandlers(terminalManager: TerminalManager): void {
  // Crear terminal
  ipcMain.handle(IpcEvents.TERMINAL_CREATE, async (_, config: TerminalConfig) => {
    try {
      return await terminalManager.createTerminal(config);
    } catch (error) {
      console.error('Failed to create terminal:', error);
      throw error;
    }
  });

  // Escribir al terminal
  ipcMain.handle(IpcEvents.TERMINAL_WRITE, async (_, sessionId: string, data: string) => {
    try {
      await terminalManager.writeToTerminal(sessionId, data);
    } catch (error) {
      console.error('Failed to write to terminal:', error);
      throw error;
    }
  });

  // Redimensionar terminal
  ipcMain.handle(IpcEvents.TERMINAL_RESIZE, async (_, sessionId: string, cols: number, rows: number) => {
    try {
      await terminalManager.resizeTerminal(sessionId, cols, rows);
    } catch (error) {
      console.error('Failed to resize terminal:', error);
      throw error;
    }
  });

  // Terminar terminal
  ipcMain.handle(IpcEvents.TERMINAL_KILL, async (_, sessionId: string) => {
    try {
      await terminalManager.killTerminal(sessionId);
    } catch (error) {
      console.error('Failed to kill terminal:', error);
      throw error;
    }
  });

  // Eventos del terminal - reenviar al renderer
  terminalManager.on('data', (sessionId: string, data: string) => {
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (mainWindow) {
      mainWindow.webContents.send(IpcEvents.TERMINAL_DATA, sessionId, data);
    }
  });

  terminalManager.on('exit', (sessionId: string, exitCode: number) => {
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (mainWindow) {
      mainWindow.webContents.send(IpcEvents.TERMINAL_EXIT, sessionId, exitCode);
    }
  });
}

function setupHistoryHandlers(historyManager: HistoryManager): void {
  // Añadir entrada al historial
  ipcMain.handle(IpcEvents.HISTORY_ADD, async (_, entry: Omit<CommandHistoryEntry, 'id' | 'timestamp'>) => {
    try {
      await historyManager.addEntry(entry);
    } catch (error) {
      console.error('Failed to add history entry:', error);
      throw error;
    }
  });

  // Obtener historial
  ipcMain.handle(IpcEvents.HISTORY_GET, async (_, limit?: number) => {
    try {
      return await historyManager.getHistory(limit);
    } catch (error) {
      console.error('Failed to get history:', error);
      throw error;
    }
  });

  // Buscar en historial
  ipcMain.handle(IpcEvents.HISTORY_SEARCH, async (_, query: string) => {
    try {
      return await historyManager.searchHistory(query);
    } catch (error) {
      console.error('Failed to search history:', error);
      throw error;
    }
  });

  // Limpiar historial
  ipcMain.handle(IpcEvents.HISTORY_CLEAR, async () => {
    try {
      await historyManager.clearHistory();
    } catch (error) {
      console.error('Failed to clear history:', error);
      throw error;
    }
  });
}

function setupWindowHandlers(): void {
  // Minimizar ventana
  ipcMain.on(IpcEvents.WINDOW_MINIMIZE, () => {
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (mainWindow) {
      mainWindow.minimize();
    }
  });

  // Maximizar ventana
  ipcMain.on(IpcEvents.WINDOW_MAXIMIZE, () => {
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (mainWindow) {
      if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
      } else {
        mainWindow.maximize();
      }
    }
  });

  // Cerrar ventana
  ipcMain.on(IpcEvents.WINDOW_CLOSE, () => {
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (mainWindow) {
      mainWindow.close();
    }
  });

  // Eventos de foco de ventana
  const handleFocusChange = (focused: boolean) => {
    const mainWindow = BrowserWindow.getFocusedWindow();
    if (mainWindow) {
      mainWindow.webContents.send(IpcEvents.WINDOW_FOCUS_CHANGED, focused);
    }
  };

  // Configurar listeners de foco para todas las ventanas
  app.on('browser-window-focus', () => handleFocusChange(true));
  app.on('browser-window-blur', () => handleFocusChange(false));
}

function setupAppHandlers(): void {
  // Obtener versión de la app
  ipcMain.handle(IpcEvents.APP_GET_VERSION, () => {
    return app.getVersion();
  });

  // Salir de la app
  ipcMain.on(IpcEvents.APP_QUIT, () => {
    app.quit();
  });
}

function setupAIHandlers(aiAssistantManager: AIAssistantManager): void {
  // Generar comando con IA
  ipcMain.handle(IpcEvents.AI_GENERATE_COMMAND, async (_, query: string, context?: AIContext) => {
    try {
      return await aiAssistantManager.generateCommand(query, context);
    } catch (error) {
      console.error('Failed to generate AI command:', error);
      throw error;
    }
  });

  // Generar sugerencias múltiples
  ipcMain.handle(IpcEvents.AI_GENERATE_SUGGESTIONS, async (_, query: string, count?: number, context?: AIContext) => {
    try {
      return await aiAssistantManager.generateCommandSuggestions(query, count, context);
    } catch (error) {
      console.error('Failed to generate AI suggestions:', error);
      throw error;
    }
  });

  // Habilitar/deshabilitar IA
  ipcMain.handle(IpcEvents.AI_SET_ENABLED, async (_, enabled: boolean) => {
    try {
      aiAssistantManager.setEnabled(enabled);
      return enabled;
    } catch (error) {
      console.error('Failed to set AI enabled state:', error);
      throw error;
    }
  });

  // Obtener estado de IA
  ipcMain.handle(IpcEvents.AI_GET_ENABLED, () => {
    return aiAssistantManager.getEnabled();
  });
}
