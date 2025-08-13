import { app, BrowserWindow, Menu } from 'electron';
import { join } from 'path';
import { setupIpcHandlers } from './ipc/handlers';
import { AIAssistantManager } from './services/AIAssistantManager';
import { HistoryManager } from './services/HistoryManager';
import { TerminalManager } from './services/TerminalManager';
import { isDev } from './utils/environment';

class NovaTerminal {
  private mainWindow: BrowserWindow | null = null;
  private terminalManager: TerminalManager;
  private historyManager: HistoryManager;
  private aiAssistantManager: AIAssistantManager;

  constructor() {
    this.terminalManager = new TerminalManager();
    this.historyManager = new HistoryManager();
    this.aiAssistantManager = new AIAssistantManager();
    this.initialize();
  }

  private async initialize(): Promise<void> {
    await app.whenReady();
    await this.createMainWindow();
    this.setupMenu();
    this.setupEventHandlers();
    this.setupIpc();
  }

  private async createMainWindow(): Promise<void> {
    this.mainWindow = new BrowserWindow({
      width: 1200,
      height: 800,
      minWidth: 800,
      minHeight: 600,
      frame: false,
      titleBarStyle: 'hidden',
      trafficLightPosition: { x: 16, y: 16 },
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        preload: join(__dirname, 'preload.js'),
      },
      show: false,
    });

    // Configurar tema dark por defecto
    this.mainWindow.webContents.setVisualZoomLevelLimits(1, 3);

    if (isDev) {
      this.mainWindow.loadURL('http://localhost:3000');
      this.mainWindow.webContents.openDevTools();
    } else {
      this.mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }

    this.mainWindow.once('ready-to-show', () => {
      this.mainWindow?.show();
      this.mainWindow?.focus();
    });

    this.mainWindow.on('closed', () => {
      this.mainWindow = null;
    });
  }

  private setupMenu(): void {
    if (process.platform === 'darwin') {
      const template = [
        {
          label: 'Nova Terminal',
          submenu: [
            { role: 'about' },
            { type: 'separator' },
            { role: 'services' },
            { type: 'separator' },
            { role: 'hide' },
            { role: 'hideothers' },
            { role: 'unhide' },
            { type: 'separator' },
            { role: 'quit' },
          ],
        },
        {
          label: 'Edit',
          submenu: [
            { role: 'undo' },
            { role: 'redo' },
            { type: 'separator' },
            { role: 'cut' },
            { role: 'copy' },
            { role: 'paste' },
            { role: 'selectall' },
          ],
        },
      ];
      Menu.setApplicationMenu(Menu.buildFromTemplate(template as any));
    } else {
      Menu.setApplicationMenu(null);
    }
  }

  private setupEventHandlers(): void {
    app.on('window-all-closed', () => {
      if (process.platform !== 'darwin') {
        app.quit();
      }
    });

    app.on('activate', async () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        await this.createMainWindow();
      }
    });

    app.on('before-quit', () => {
      this.terminalManager.cleanup();
    });
  }

  private setupIpc(): void {
    setupIpcHandlers(this.terminalManager, this.historyManager, this.aiAssistantManager);
  }

  public getMainWindow(): BrowserWindow | null {
    return this.mainWindow;
  }
}

// Inicializar la aplicación
new NovaTerminal();

// Manejar protocolo de la aplicación si se registra
if (isDev) {
  if (process.platform === 'win32') {
    app.setAsDefaultProtocolClient('nova-terminal', process.execPath, [
      join(__dirname, '../..'),
    ]);
  } else {
    app.setAsDefaultProtocolClient('nova-terminal');
  }
}
