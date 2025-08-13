import { CommandHistoryEntry } from '@shared/types/terminal';
import { app } from 'electron';
import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export class HistoryManager {
  private historyFile: string;
  private entries: CommandHistoryEntry[] = [];
  private maxEntries = 1000;

  constructor() {
    // Ubicación del archivo de historial en el directorio de datos de la app
    this.historyFile = join(app.getPath('userData'), 'nova-terminal-history.json');
    this.loadHistoryFromFile();
  }

  /**
   * Carga el historial desde el archivo
   */
  private async loadHistoryFromFile(): Promise<void> {
    try {
      const data = await readFile(this.historyFile, 'utf8');
      const parsed = JSON.parse(data);

      // Convertir timestamps de string a Date
      this.entries = parsed.map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
      }));

      console.log(`Loaded ${this.entries.length} history entries from ${this.historyFile}`);
    } catch (error) {
      // Archivo no existe o está corrupto, empezar con array vacío
      console.log('No history file found or error reading it, starting fresh');
      this.entries = [];
    }
  }

  /**
   * Guarda el historial en el archivo
   */
  private async saveHistoryToFile(): Promise<void> {
    try {
      const data = JSON.stringify(this.entries, null, 2);
      await writeFile(this.historyFile, data, 'utf8');
    } catch (error) {
      console.error('Error saving history:', error);
    }
  }

  /**
   * Añade una nueva entrada al historial
   */
  public async addEntry(entry: Omit<CommandHistoryEntry, 'id' | 'timestamp'>): Promise<void> {
    const historyEntry: CommandHistoryEntry = {
      id: uuidv4(),
      timestamp: new Date(),
      ...entry,
    };

    // Añadir al inicio del array
    this.entries.unshift(historyEntry);

    // Limitar el número de entradas
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(0, this.maxEntries);
    }

    // Guardar en archivo de forma asíncrona
    this.saveHistoryToFile().catch(error => {
      console.error('Error saving history entry:', error);
    });
  }

  /**
   * Obtiene las entradas del historial (limitadas)
   */
  public async getHistory(limit: number = 100): Promise<CommandHistoryEntry[]> {
    return this.entries.slice(0, limit);
  }

  /**
   * Busca en el historial por comando
   */
  public async searchHistory(query: string): Promise<CommandHistoryEntry[]> {
    const lowerQuery = query.toLowerCase();
    return this.entries
      .filter(entry => entry.command.toLowerCase().includes(lowerQuery))
      .slice(0, 50);
  }

  /**
   * Obtiene estadísticas del historial
   */
  public async getStats(): Promise<{
    totalCommands: number;
    uniqueCommands: number;
    averageDuration: number;
    mostUsedCommands: Array<{ command: string; count: number }>;
  }> {
    const totalCommands = this.entries.length;
    const uniqueCommands = new Set(this.entries.map(e => e.command)).size;
    const averageDuration = this.entries.length > 0
      ? this.entries.reduce((sum, entry) => sum + entry.duration, 0) / this.entries.length
      : 0;

    // Contar comandos más usados
    const commandCounts = new Map<string, number>();
    this.entries.forEach(entry => {
      const count = commandCounts.get(entry.command) || 0;
      commandCounts.set(entry.command, count + 1);
    });

    const mostUsedCommands = Array.from(commandCounts.entries())
      .map(([command, count]) => ({ command, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalCommands,
      uniqueCommands,
      averageDuration,
      mostUsedCommands,
    };
  }

  /**
   * Limpia el historial
   */
  public async clearHistory(): Promise<void> {
    this.entries = [];
    await this.saveHistoryToFile();
    console.log('History cleared successfully');
  }

  /**
   * Limpia entradas antiguas (por defecto, más de 30 días)
   */
  public async cleanupOldEntries(daysToKeep: number = 30): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const initialCount = this.entries.length;
    this.entries = this.entries.filter(entry => entry.timestamp >= cutoffDate);

    const removedCount = initialCount - this.entries.length;

    if (removedCount > 0) {
      await this.saveHistoryToFile();
      console.log(`Cleaned up ${removedCount} old history entries`);
    }

    return removedCount;
  }

  /**
   * Exporta el historial a un archivo
   */
  public async exportHistory(filePath: string): Promise<void> {
    try {
      const data = JSON.stringify(this.entries, null, 2);
      await writeFile(filePath, data, 'utf8');
      console.log(`History exported to ${filePath}`);
    } catch (error) {
      console.error('Error exporting history:', error);
      throw error;
    }
  }

  /**
   * Importa el historial desde un archivo
   */
  public async importHistory(filePath: string, merge: boolean = false): Promise<void> {
    try {
      const data = await readFile(filePath, 'utf8');
      const importedEntries = JSON.parse(data).map((entry: any) => ({
        ...entry,
        timestamp: new Date(entry.timestamp),
      }));

      if (merge) {
        // Combinar con el historial existente
        const combinedEntries = [...importedEntries, ...this.entries];

        // Eliminar duplicados por ID
        const uniqueEntries = combinedEntries.filter((entry, index, self) =>
          self.findIndex(e => e.id === entry.id) === index
        );

        // Ordenar por timestamp descendente
        this.entries = uniqueEntries.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
      } else {
        // Reemplazar completamente
        this.entries = importedEntries;
      }

      // Limitar entradas
      if (this.entries.length > this.maxEntries) {
        this.entries = this.entries.slice(0, this.maxEntries);
      }

      await this.saveHistoryToFile();
      console.log(`History imported from ${filePath}`);
    } catch (error) {
      console.error('Error importing history:', error);
      throw error;
    }
  }

  /**
   * Cierra el historial (guarda los cambios pendientes)
   */
  public async close(): Promise<void> {
    await this.saveHistoryToFile();
    console.log('History manager closed');
  }
}
