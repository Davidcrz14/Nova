import { BarChart3, Circle, Clock, FolderOpen, Lightbulb, Monitor, Plus, Target, Terminal, X, Zap } from 'lucide-react';
import React from 'react';
import { useTerminal } from '../../contexts/TerminalContext';

interface TerminalSessionData {
    id: string;
    config: {
        shell?: string;
        cwd?: string;
        cols?: number;
        rows?: number;
    };
    blocks: any[];
    currentCommand: string;
    isActive: boolean;
    createdAt: Date;
}

export const SessionsPanel: React.FC = () => {
    const { state, createSession, switchSession, closeSession } = useTerminal();

    const handleCreateSession = async () => {
        try {
            await createSession();
        } catch (error) {
            console.error('Error creating session:', error);
        }
    };

    const handleCloseSession = async (sessionId: string) => {
        if (window.confirm('¿Estás seguro de que quieres cerrar esta sesión?')) {
            try {
                await closeSession(sessionId);

                // Si se cerró la sesión activa y hay otras disponibles, enfocar la primera disponible
                if (sessionId === state.activeSessionId && sessions.length > 1) {
                    const remainingSessions = sessions.filter((s: TerminalSessionData) => s.id !== sessionId);
                    if (remainingSessions.length > 0) {
                        switchSession(remainingSessions[0].id);
                    }
                }
            } catch (error) {
                console.error('Error closing session:', error);
            }
        }
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('es-ES', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        }).format(date);
    };

    const getShellIcon = (shell: string) => {
        if (shell.includes('pwsh') || shell.includes('powershell')) return Terminal;
        if (shell.includes('cmd')) return Monitor;
        if (shell.includes('bash')) return Terminal;
        if (shell.includes('zsh')) return Zap;
        return Terminal;
    };

    const sessions: TerminalSessionData[] = Array.from(state.sessions.values()); return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-terminal-text">
                        Sesiones Activas
                    </h3>
                    <button
                        onClick={handleCreateSession}
                        disabled={state.isCreatingSession}
                        className="btn-primary text-xs disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1"
                        title="Nueva sesión"
                    >
                        {state.isCreatingSession ? (
                            <Clock className="w-3 h-3" />
                        ) : (
                            <Plus className="w-3 h-3" />
                        )}
                        <span>Nueva</span>
                    </button>
                </div>

                <div className="text-xs text-terminal-muted">
                    {sessions.length} sesión{sessions.length !== 1 ? 'es' : ''}
                </div>
            </div>

            {/* Lista de sesiones */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {sessions.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-terminal-muted">
                        <Terminal className="w-8 h-8 mb-2 text-terminal-muted" />
                        <div className="text-sm text-center mb-3">
                            No hay sesiones activas
                        </div>
                        <button
                            onClick={handleCreateSession}
                            className="btn-secondary text-xs flex items-center space-x-1"
                            disabled={state.isCreatingSession}
                        >
                            {state.isCreatingSession ? (
                                <>
                                    <Clock className="w-3 h-3" />
                                    <span>Creando...</span>
                                </>
                            ) : (
                                <>
                                    <Plus className="w-3 h-3" />
                                    <span>Crear sesión</span>
                                </>
                            )}
                        </button>
                    </div>
                ) : (
                    <div className="space-y-2 p-3">
                        {sessions.map((session: TerminalSessionData) => (
                            <div
                                key={session.id}
                                className={`p-3 rounded-lg border transition-all cursor-pointer ${session.id === state.activeSessionId
                                    ? 'border-warp-primary bg-warp-primary/10'
                                    : 'border-terminal-border hover:border-terminal-border/80 hover:bg-terminal-bg/30'
                                    }`}
                                onClick={() => switchSession(session.id)}
                            >
                                {/* Header de la sesión */}
                                <div className="flex items-center justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        {React.createElement(getShellIcon(session.config.shell || ''), {
                                            className: "w-4 h-4 text-terminal-accent"
                                        })}
                                        <div>
                                            <div className="text-sm font-medium text-terminal-text">
                                                {session.config.shell?.split('\\').pop()?.split('.')[0] || 'Terminal'}
                                            </div>
                                            <div className="text-xs text-terminal-muted">
                                                ID: {session.id.substring(0, 8)}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-1">
                                        {session.id === state.activeSessionId && (
                                            <Circle className="w-2 h-2 text-terminal-success fill-current animate-pulse" />
                                        )}

                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleCloseSession(session.id);
                                            }}
                                            className="btn-ghost p-1 text-xs hover:text-terminal-error transition-colors"
                                            title="Cerrar sesión"
                                        >
                                            <X className="w-3 h-3" />
                                        </button>
                                    </div>
                                </div>

                                {/* Detalles de la sesión */}
                                <div className="space-y-1 text-xs text-terminal-muted">
                                    <div className="flex items-center space-x-2">
                                        <FolderOpen className="w-3 h-3" />
                                        <span className="truncate">{session.config.cwd}</span>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <Clock className="w-3 h-3" />
                                        <span>Iniciado: {formatDate(session.createdAt)}</span>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        <BarChart3 className="w-3 h-3" />
                                        <span>{session.blocks.length} comando{session.blocks.length !== 1 ? 's' : ''}</span>
                                    </div>

                                    {session.config.cols && session.config.rows && (
                                        <div className="flex items-center space-x-2">
                                            <Monitor className="w-3 h-3" />
                                            <span>{session.config.cols}×{session.config.rows}</span>
                                        </div>
                                    )}
                                </div>

                                {/* Estado actual */}
                                <div className="mt-2 pt-2 border-t border-terminal-border/30">
                                    <div className={`text-xs font-medium flex items-center space-x-1 ${session.isActive ? 'text-terminal-success' : 'text-terminal-muted'
                                        }`}>
                                        <Circle className={`w-2 h-2 ${session.isActive ? 'text-terminal-success fill-current' : 'text-terminal-error fill-current'}`} />
                                        <span>{session.isActive ? 'Activa' : 'Inactiva'}</span>
                                        {session.id === state.activeSessionId && <span> • Seleccionada</span>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Footer con información */}
            <div className="p-3 border-t border-terminal-border">
                <div className="text-xs text-terminal-muted space-y-1">
                    <div className="flex items-center space-x-1">
                        <Lightbulb className="w-3 h-3" />
                        <span>Tip: Haz clic en una sesión para cambiar</span>
                    </div>
                    {state.activeSessionId && (
                        <div className="text-warp-accent flex items-center space-x-1">
                            <Target className="w-3 h-3" />
                            <span>Activa: {state.activeSessionId.substring(0, 8)}</span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
