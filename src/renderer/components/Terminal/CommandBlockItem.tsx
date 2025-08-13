import { CommandBlock } from '@shared/types/terminal';
import { ChevronDown, ChevronRight, Clock, Copy, Terminal } from 'lucide-react';
import React from 'react';

interface CommandBlockItemProps {
    block: CommandBlock;
    index: number;
    onToggleCollapse: () => void;
    onCopyOutput: () => void;
    onCopyCommand: () => void;
}

export const CommandBlockItem: React.FC<CommandBlockItemProps> = ({
    block,
    index,
    onToggleCollapse,
    onCopyOutput,
    onCopyCommand,
}) => {
    const formatTime = (date: Date) => {
        return new Intl.DateTimeFormat('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        }).format(date);
    };

    const getExitCodeColor = (code: number | null) => {
        if (code === null) return 'text-terminal-muted';
        if (code === 0) return 'text-terminal-success';
        return 'text-terminal-error';
    };

    return (
        <div className="border border-terminal-border rounded-lg bg-terminal-surface/30 overflow-hidden">
            {/* Header del bloque */}
            <div className="flex items-center justify-between p-3 border-b border-terminal-border/50">
                <div className="flex items-center space-x-2">
                    <button
                        onClick={onToggleCollapse}
                        className="btn-ghost p-1 hover:bg-terminal-border/30 rounded"
                    >
                        {block.isCollapsed ? (
                            <ChevronRight className="w-3 h-3" />
                        ) : (
                            <ChevronDown className="w-3 h-3" />
                        )}
                    </button>

                    <div className="flex items-center space-x-2">
                        <Terminal className="w-3 h-3 text-terminal-accent" />
                        <span className="text-xs font-medium text-terminal-text">
                            Comando #{index}
                        </span>
                    </div>

                    <div className="text-xs text-terminal-muted flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{formatTime(block.startTime)}</span>
                    </div>

                    {block.exitCode !== null && (
                        <div className={`text-xs font-medium ${getExitCodeColor(block.exitCode)}`}>
                            Exit: {block.exitCode}
                        </div>
                    )}

                    {block.isRunning && (
                        <div className="text-xs text-warp-accent animate-pulse">
                            Ejecutando...
                        </div>
                    )}
                </div>

                <div className="flex items-center space-x-1">
                    <button
                        onClick={onCopyCommand}
                        className="btn-ghost p-1 text-xs hover:text-terminal-accent transition-colors"
                        title="Copiar comando"
                    >
                        <Copy className="w-3 h-3" />
                    </button>
                </div>
            </div>

            {/* Comando */}
            <div className="p-3 border-b border-terminal-border/30 bg-terminal-surface/50">
                <div className="text-sm font-mono text-terminal-text">
                    <span className="text-warp-accent">$</span> {block.command}
                </div>
                <div className="text-xs text-terminal-muted mt-1">
                    {block.cwd}
                </div>
            </div>

            {/* Output - solo si no está colapsado */}
            {!block.isCollapsed && (
                <div className="p-3 bg-terminal-bg/50">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-medium text-terminal-muted">Salida:</span>
                        {block.output && (
                            <button
                                onClick={onCopyOutput}
                                className="btn-ghost p-1 text-xs hover:text-terminal-accent transition-colors"
                                title="Copiar salida"
                            >
                                <Copy className="w-3 h-3" />
                            </button>
                        )}
                    </div>

                    <div className="bg-terminal-bg rounded p-2 max-h-40 overflow-y-auto scrollbar-thin">
                        <pre className="text-xs font-mono text-terminal-text whitespace-pre-wrap">
                            {block.output || (
                                <span className="text-terminal-muted italic">Sin salida</span>
                            )}
                        </pre>
                    </div>

                    {block.endTime && (
                        <div className="text-xs text-terminal-muted mt-2 flex items-center space-x-2">
                            <Clock className="w-3 h-3" />
                            <span>Finalizado: {formatTime(block.endTime)}</span>
                            <span>•</span>
                            <span>
                                Duración: {Math.round((block.endTime.getTime() - block.startTime.getTime()) / 1000)}s
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
