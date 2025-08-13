import { AlertTriangle, ChevronLeft, ChevronRight, Circle, RefreshCw, Rocket } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { useTerminal } from '../../contexts/TerminalContext';
import { CommandBlockList } from './CommandBlockList';
import { TerminalInput } from './TerminalInput';

export const TerminalView: React.FC = () => {
    const { state: terminalState, createSession, writeToTerminal, addCommandBlock } = useTerminal();
    const { state: appState } = useApp();
    const terminalRef = useRef<HTMLDivElement>(null);
    const [sessionOutputs, setSessionOutputs] = useState<Map<string, string>>(new Map());
    const [isTerminalReady, setIsTerminalReady] = useState(false);
    const [isCommandListCollapsed, setIsCommandListCollapsed] = useState(false);

    // Inicializar terminal simplificado
    useEffect(() => {
        setIsTerminalReady(true);
    }, []);

    // Crear sesión inicial
    useEffect(() => {
        if (isTerminalReady && terminalState.sessions.size === 0 && !terminalState.isCreatingSession) {
            createSession({
                shell: 'cmd.exe',
                cwd: 'C:\\Users',
                cols: 80,
                rows: 24,
            });
        }
    }, [isTerminalReady, terminalState.sessions.size, terminalState.isCreatingSession, createSession]);

    // Manejar datos del terminal
    useEffect(() => {
        const handleTerminalData = (sessionId: string, data: string) => {
            setSessionOutputs(prev => {
                const newMap = new Map(prev);
                const currentOutput = newMap.get(sessionId) || '';
                newMap.set(sessionId, currentOutput + data);
                return newMap;
            });
        };

        const handleTerminalExit = (sessionId: string, exitCode: number) => {
            console.log(`Terminal ${sessionId} exited with code ${exitCode}`);
        };

        window.electronAPI.terminal.onData(handleTerminalData);
        window.electronAPI.terminal.onExit(handleTerminalExit);

        return () => {
            // Cleanup listeners
            window.electronAPI.terminal.removeAllListeners();
        };
    }, []);

    // Auto-scroll al final
    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [sessionOutputs, terminalState.activeSessionId]);

    const activeSession = terminalState.activeSessionId
        ? terminalState.sessions.get(terminalState.activeSessionId)
        : null;

    const currentOutput = terminalState.activeSessionId
        ? sessionOutputs.get(terminalState.activeSessionId) || ''
        : '';

    if (terminalState.error) {
        return (
            <div className="h-full flex items-center justify-center bg-terminal-bg">
                <div className="text-center">
                    <AlertTriangle className="w-8 h-8 text-terminal-error mx-auto mb-2" />
                    <div className="text-terminal-text">{terminalState.error}</div>
                    <button
                        onClick={() => window.location.reload()}
                        className="btn-primary mt-4 flex items-center space-x-2 mx-auto"
                    >
                        <RefreshCw className="w-4 h-4" />
                        <span>Reiniciar</span>
                    </button>
                </div>
            </div>
        );
    }

    if (terminalState.isCreatingSession) {
        return (
            <div className="h-full flex items-center justify-center bg-terminal-bg">
                <div className="text-center">
                    <div className="loading-spinner mb-4"></div>
                    <div className="text-terminal-muted">
                        Iniciando sesión de terminal...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full flex flex-col bg-terminal-bg">
            {/* Header del terminal activo */}
            {activeSession && (
                <div className="terminal-header">
                    <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-2">
                            <Circle className="w-3 h-3 text-terminal-success fill-current" />
                            <span className="text-sm font-medium">
                                {activeSession.config.shell?.split('\\').pop() || 'Terminal'}
                            </span>
                        </div>
                        <div className="text-xs text-terminal-muted">
                            {activeSession.config.cwd}
                        </div>
                    </div>

                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => setIsCommandListCollapsed(!isCommandListCollapsed)}
                            className="btn-ghost p-2 text-xs hover:bg-terminal-border/20 transition-colors"
                            title={isCommandListCollapsed ? 'Mostrar historial de comandos' : 'Ocultar historial de comandos'}
                        >
                            {isCommandListCollapsed ? (
                                <ChevronRight className="w-4 h-4" />
                            ) : (
                                <ChevronLeft className="w-4 h-4" />
                            )}
                        </button>
                        <span className="text-xs text-terminal-muted">
                            Sesión: {activeSession.id.substring(0, 8)}
                        </span>
                    </div>
                </div>
            )}

            {/* Contenido principal dividido */}
            <div className="flex-1 flex overflow-hidden">
                {/* Lista de bloques de comandos - condicional */}
                {!isCommandListCollapsed && (
                    <div className="w-1/3 border-r border-terminal-border overflow-hidden">
                        {activeSession && (
                            <CommandBlockList
                                blocks={activeSession.blocks}
                                sessionId={activeSession.id}
                            />
                        )}
                    </div>
                )}

                {/* Terminal simulado */}
                <div className="flex-1 flex flex-col overflow-hidden">
                    <div
                        ref={terminalRef}
                        className="flex-1 p-4 overflow-y-auto scrollbar-thin bg-terminal-bg font-mono text-sm leading-relaxed"
                        style={{
                            fontFamily: appState.fontFamily,
                            fontSize: `${appState.fontSize}px`,
                        }}
                    >
                        <pre className="whitespace-pre-wrap text-terminal-text">
                            {currentOutput || (
                                <div className="text-terminal-muted">
                                    <div className="mb-2 flex items-center space-x-2">
                                        <Rocket className="w-4 h-4" />
                                        <span>Bienvenido a Nova Terminal</span>
                                    </div>
                                    <div className="mb-2">Una terminal moderna para Windows</div>
                                    <div className="mb-4">Escribe un comando para empezar...</div>
                                    {isCommandListCollapsed && (
                                        <div className="mb-2 text-xs">
                                            💡 Usa el botón ◀ en la parte superior para mostrar el historial de comandos
                                        </div>
                                    )}
                                </div>
                            )}
                        </pre>
                    </div>

                    {/* Input personalizado */}
                    {activeSession && (
                        <TerminalInput
                            key={`terminal-input-${activeSession.id}`}
                            sessionId={activeSession.id}
                            currentPath={activeSession.config.cwd || ''}
                            onCommand={(command) => {
                                addCommandBlock(activeSession.id, command);
                                writeToTerminal(activeSession.id, command + '\r');
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
};
