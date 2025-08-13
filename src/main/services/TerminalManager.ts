import { TerminalConfig, TerminalSession } from '@shared/types/terminal';
import { ChildProcess, spawn } from 'child_process';
import { EventEmitter } from 'events';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface TerminalManagerEvents {
  data: (sessionId: string, data: string) => void;
  exit: (sessionId: string, exitCode: number) => void;
  error: (sessionId: string, error: Error) => void;
}

interface ProcessData {
  process: ChildProcess;
  session: TerminalSession;
  currentDirectory: string;
}

export class TerminalManager extends EventEmitter {
  private sessions = new Map<string, ProcessData>();

  constructor() {
    super();
  }

  /**
   * Crea una nueva sesión de terminal
   */
  public async createTerminal(config: TerminalConfig): Promise<string> {
    const sessionId = uuidv4();

    const defaultConfig: Required<TerminalConfig> = {
      shell: this.getDefaultShell(),
      cwd: process.cwd(),
      env: process.env as Record<string, string>,
      args: [],
      cols: config.cols || 80,
      rows: config.rows || 24,
    };

    const finalConfig = { ...defaultConfig, ...config };

    try {
      // Crear proceso usando spawn estándar (sin PTY por ahora)
      const childProcess = spawn(finalConfig.shell, finalConfig.args, {
        cwd: finalConfig.cwd,
        env: finalConfig.env,
        stdio: ['pipe', 'pipe', 'pipe'],
        shell: false,
      });

      const session: TerminalSession = {
        id: sessionId,
        config: finalConfig,
        pid: childProcess.pid || 0,
        createdAt: new Date(),
        isActive: true,
      };

      // Configurar eventos del proceso
      childProcess.stdout?.on('data', (data: Buffer) => {
        this.emit('data', sessionId, data.toString());
      });

      childProcess.stderr?.on('data', (data: Buffer) => {
        this.emit('data', sessionId, data.toString());
      });

      childProcess.on('exit', (code: number | null) => {
        this.emit('exit', sessionId, code || 0);
        this.sessions.delete(sessionId);
      });

      childProcess.on('error', (error: Error) => {
        this.emit('error', sessionId, error);
      });

      // Guardar sesión
      this.sessions.set(sessionId, {
        process: childProcess,
        session,
        currentDirectory: finalConfig.cwd || process.cwd()
      });

      // Enviar prompt inicial
      setTimeout(() => {
        const prompt = this.generatePrompt(finalConfig.cwd || process.cwd());
        this.emit('data', sessionId, `Microsoft Windows [Versión 10.0.26100.4652]\r\n(c) Microsoft Corporation. Todos los derechos reservados.\r\n\r\n${prompt}`);
      }, 100);

      console.log(`Terminal created: ${sessionId} (PID: ${childProcess.pid})`);
      return sessionId;

    } catch (error) {
      console.error('Error creating terminal:', error);
      this.emit('error', sessionId, error as Error);
      throw error;
    }
  }

  /**
   * Escribe datos al terminal
   */
  public async writeToTerminal(sessionId: string, data: string): Promise<void> {
    const terminalData = this.sessions.get(sessionId);
    if (!terminalData) {
      throw new Error(`Terminal session ${sessionId} not found`);
    }

    try {
      // Si es un comando completo (termina en \r)
      if (data.endsWith('\r')) {
        const command = data.slice(0, -1).trim();
        if (command) {
          this.executeCommand(sessionId, command, terminalData);
        } else {
          // Solo Enter - mostrar nuevo prompt
          const prompt = this.generatePrompt(terminalData.currentDirectory);
          this.emit('data', sessionId, `\r\n${prompt}`);
        }
      } else {
        // Echo del carácter escrito
        this.emit('data', sessionId, data);
      }
    } catch (error) {
      console.error(`Error writing to terminal ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Redimensiona el terminal (simulado)
   */
  public async resizeTerminal(sessionId: string, cols: number, rows: number): Promise<void> {
    const terminalData = this.sessions.get(sessionId);
    if (!terminalData) {
      throw new Error(`Terminal session ${sessionId} not found`);
    }

    try {
      terminalData.session.config.cols = cols;
      terminalData.session.config.rows = rows;
      console.log(`Terminal ${sessionId} resized to ${cols}x${rows}`);
    } catch (error) {
      console.error(`Error resizing terminal ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Termina una sesión de terminal
   */
  public async killTerminal(sessionId: string): Promise<void> {
    const terminalData = this.sessions.get(sessionId);
    if (!terminalData) {
      throw new Error(`Terminal session ${sessionId} not found`);
    }

    try {
      terminalData.process.kill();
      terminalData.session.isActive = false;
      this.sessions.delete(sessionId);
      console.log(`Terminal killed: ${sessionId}`);
    } catch (error) {
      console.error(`Error killing terminal ${sessionId}:`, error);
      throw error;
    }
  }

  /**
   * Ejecuta un comando real en el terminal
   */
  private executeCommand(sessionId: string, command: string, terminalData: ProcessData): void {
    const startTime = Date.now();

    // Manejar comandos especiales que cambian estado
    if (command.toLowerCase().startsWith('cd ')) {
      this.handleChangeDirectory(sessionId, command, terminalData);
      return;
    }

    if (command.toLowerCase() === 'clear' || command.toLowerCase() === 'cls') {
      this.emit('data', sessionId, '\x1b[2J\x1b[H');
      const prompt = this.generatePrompt(terminalData.currentDirectory);
      this.emit('data', sessionId, prompt);
      return;
    }

    // Ejecutar comando real
    this.executeRealCommand(sessionId, command, terminalData, startTime);
  }

  /**
   * Ejecuta un comando real usando child_process
   */
  private executeRealCommand(sessionId: string, command: string, terminalData: ProcessData, startTime: number): void {
    const shell = process.platform === 'win32' ? 'cmd.exe' : '/bin/bash';
    const shellArgs = process.platform === 'win32' ? ['/c', command] : ['-c', command];

    const cmdProcess = spawn(shell, shellArgs, {
      cwd: terminalData.currentDirectory,
      env: process.env,
      stdio: ['pipe', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    cmdProcess.stdout?.on('data', (data: Buffer) => {
      const text = data.toString();
      output += text;
      this.emit('data', sessionId, text);
    });

    cmdProcess.stderr?.on('data', (data: Buffer) => {
      const text = data.toString();
      errorOutput += text;
      this.emit('data', sessionId, text);
    });

    cmdProcess.on('close', (code: number | null) => {
      const duration = Date.now() - startTime;
      console.log(`Command executed: ${command} (${duration}ms, exit: ${code || 0})`);

      // Enviar nuevo prompt
      const prompt = this.generatePrompt(terminalData.currentDirectory);
      this.emit('data', sessionId, `\r\n${prompt}`);
    });

    cmdProcess.on('error', (error: Error) => {
      console.error('Error executing command:', error);
      this.emit('data', sessionId, `Error: ${error.message}\r\n`);

      // Enviar nuevo prompt
      const prompt = this.generatePrompt(terminalData.currentDirectory);
      this.emit('data', sessionId, prompt);
    });
  }

  /**
   * Maneja el comando cd para cambiar directorio
   */
  private handleChangeDirectory(sessionId: string, command: string, terminalData: ProcessData): void {
    const targetPath = command.substring(3).trim();

    if (!targetPath) {
      // Sin argumento, mostrar directorio actual
      this.emit('data', sessionId, `${terminalData.currentDirectory}\r\n`);
      const prompt = this.generatePrompt(terminalData.currentDirectory);
      this.emit('data', sessionId, prompt);
      return;
    }

    let newPath: string;

    if (path.isAbsolute(targetPath)) {
      newPath = targetPath;
    } else {
      newPath = path.resolve(terminalData.currentDirectory, targetPath);
    }

    // Verificar si el directorio existe
    try {
      const stats = fs.statSync(newPath);
      if (stats.isDirectory()) {
        terminalData.currentDirectory = newPath;
        terminalData.session.config.cwd = newPath;

        // No output para cd exitoso (como PowerShell)
        const prompt = this.generatePrompt(terminalData.currentDirectory);
        this.emit('data', sessionId, prompt);
      } else {
        this.emit('data', sessionId, `cd: ${targetPath}: No es un directorio\r\n`);
        const prompt = this.generatePrompt(terminalData.currentDirectory);
        this.emit('data', sessionId, prompt);
      }
    } catch (error) {
      this.emit('data', sessionId, `cd: ${targetPath}: No se puede acceder al directorio: No existe tal archivo o directorio\r\n`);
      const prompt = this.generatePrompt(terminalData.currentDirectory);
      this.emit('data', sessionId, prompt);
    }
  }

  /**
   * Genera un prompt del estilo PowerShell
   */
  private generatePrompt(cwd: string): string {
    return `PS ${cwd}> `;
  }

  /**
   * Obtiene información de una sesión
   */
  public getSession(sessionId: string): TerminalSession | null {
    const terminalData = this.sessions.get(sessionId);
    return terminalData?.session || null;
  }

  /**
   * Obtiene todas las sesiones activas
   */
  public getAllSessions(): TerminalSession[] {
    return Array.from(this.sessions.values()).map(({ session }) => session);
  }

  /**
   * Limpia todas las sesiones activas
   */
  public cleanup(): void {
    console.log('Cleaning up terminal sessions...');
    for (const [sessionId, { process }] of this.sessions) {
      try {
        process.kill();
        console.log(`Cleaned up terminal: ${sessionId}`);
      } catch (error) {
        console.error(`Error cleaning up terminal ${sessionId}:`, error);
      }
    }
    this.sessions.clear();
  }

  /**
   * Obtiene el shell por defecto según la plataforma
   */
  private getDefaultShell(): string {
    if (process.platform === 'win32') {
      return 'powershell.exe'; // Usar PowerShell por defecto
    } else if (process.platform === 'darwin') {
      return '/bin/zsh';
    } else {
      return '/bin/bash';
    }
  }
}
