import type { AICommand } from '@shared/types/terminal';
import { AlertTriangle, Bot, Copy, Lightbulb, Play, Send, Sparkles } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTerminal } from '../../contexts/TerminalContext';

interface ConversationEntry {
    id: string;
    query: string;
    response: AICommand;
    timestamp: Date;
}

export const AIAssistantPanel: React.FC = () => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [conversation, setConversation] = useState<ConversationEntry[]>([]);
    const [isEnabled, setIsEnabled] = useState(true);

    const { state: terminalState, writeToTerminal, addCommandBlock } = useTerminal();

    // Get current directory from active terminal session
    const getCurrentDir = () => {
        if (terminalState.activeSessionId) {
            const activeSession = terminalState.sessions.get(terminalState.activeSessionId);
            return activeSession?.config.cwd || 'C:\\Users';
        }
        return 'C:\\Users';
    };

    // Check if AI is enabled on component mount
    useEffect(() => {
        const checkAIStatus = async () => {
            try {
                const enabled = await window.electronAPI.ai.getEnabled();
                setIsEnabled(enabled);
            } catch (error) {
                console.error('Failed to check AI status:', error);
                setIsEnabled(false);
            }
        };

        checkAIStatus();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim() || isLoading || !isEnabled) return;

        setIsLoading(true);
        try {
            const context = {
                currentDir: getCurrentDir(),
                shell: 'powershell',
                platform: 'win32'
            };

            const response = await window.electronAPI.ai.generateCommand(query, context);

            const conversationEntry: ConversationEntry = {
                id: `conv-${Date.now()}`,
                query: query.trim(),
                response,
                timestamp: new Date()
            };

            setConversation(prev => [conversationEntry, ...prev]);
            setQuery('');
        } catch (error) {
            console.error('Failed to generate command:', error);
            // Show error in conversation
            const errorEntry: ConversationEntry = {
                id: `error-${Date.now()}`,
                query: query.trim(),
                response: {
                    id: `error-${Date.now()}`,
                    query: query.trim(),
                    command: '',
                    explanation: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
                    confidence: 0,
                    timestamp: new Date()
                },
                timestamp: new Date()
            };
            setConversation(prev => [errorEntry, ...prev]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSuggestionClick = async (suggestion: string) => {
        setQuery(suggestion);
    };

    const copyCommand = (command: string) => {
        navigator.clipboard.writeText(command);
    };

    const executeCommand = async (command: string) => {
        if (!command.trim() || !terminalState.activeSessionId) return;

        try {
            // Add command block to track execution
            addCommandBlock(terminalState.activeSessionId, command);

            // Write command to terminal
            writeToTerminal(terminalState.activeSessionId, command + '\r');

            console.log('Command executed in terminal:', command);
        } catch (error) {
            console.error('Failed to execute command:', error);
            // Fallback: copy to clipboard
            await navigator.clipboard.writeText(command);
        }
    };

    const suggestions = [
        'Listar archivos en el directorio actual',
        'Crear un nuevo directorio llamado "proyecto"',
        'Buscar archivos .txt en el directorio actual',
        'Mostrar información del sistema',
        'Instalar una dependencia con npm',
        'Crear un archivo README.md',
        'Mostrar el contenido de un archivo específico',
        'Eliminar archivos temporales'
    ];

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-terminal-border">
                <div className="flex items-center space-x-2 mb-3">
                    <Bot className="w-5 h-5 text-warp-primary" />
                    <h3 className="text-sm font-semibold text-terminal-text">
                        Asistente IA
                    </h3>
                    <div className={`ml-auto w-2 h-2 rounded-full ${isEnabled ? 'bg-green-500' : 'bg-red-500'}`}
                        title={isEnabled ? 'IA habilitada' : 'IA deshabilitada'} />
                </div>
                <p className="text-xs text-terminal-muted mb-2">
                    Describe lo que quieres hacer y te sugeriré los comandos apropiados.
                </p>
                <div className="text-xs text-terminal-accent">
                    📁 {getCurrentDir()}
                    {!terminalState.activeSessionId && (
                        <span className="text-yellow-400 ml-2">⚠️ Sin terminal activa</span>
                    )}
                </div>
            </div>

            {/* Input */}
            <div className="p-4 border-b border-terminal-border">
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="relative">
                        <textarea
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={isEnabled ? "¿Qué quieres hacer? Ej: 'crear un archivo llamado config.json'" : "IA deshabilitada"}
                            className="w-full p-3 pr-10 text-sm bg-terminal-bg border border-terminal-border rounded-lg resize-none focus:outline-none focus:border-warp-primary disabled:opacity-50"
                            rows={3}
                            disabled={isLoading || !isEnabled}
                        />
                        <button
                            type="submit"
                            disabled={!query.trim() || isLoading || !isEnabled}
                            className="absolute bottom-2 right-2 btn-primary p-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? (
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                                <Send className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {conversation.length > 0 ? (
                    /* Conversation History */
                    <div className="p-4 space-y-4">
                        <div className="flex items-center space-x-2 mb-3">
                            <Bot className="w-4 h-4 text-terminal-accent" />
                            <span className="text-sm font-medium text-terminal-text">
                                Conversación
                            </span>
                        </div>

                        {conversation.map((entry) => (
                            <div key={entry.id} className="space-y-3 pb-4 border-b border-terminal-border/30">
                                {/* User Query */}
                                <div className="bg-terminal-surface/30 p-3 rounded-lg">
                                    <div className="text-sm text-terminal-text font-medium mb-1">Tu consulta:</div>
                                    <div className="text-sm text-terminal-muted">{entry.query}</div>
                                </div>

                                {/* AI Response */}
                                <div className="bg-terminal-surface/50 p-3 rounded-lg">
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-sm text-terminal-text font-medium">Respuesta de IA:</div>
                                        <div className="flex items-center space-x-1">
                                            <div className={`text-xs px-2 py-1 rounded ${entry.response.confidence > 70
                                                    ? 'bg-green-500/20 text-green-400'
                                                    : entry.response.confidence > 40
                                                        ? 'bg-yellow-500/20 text-yellow-400'
                                                        : 'bg-red-500/20 text-red-400'
                                                }`}>
                                                {entry.response.confidence > 0 ? `${entry.response.confidence}%` : 'Error'}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="text-sm text-terminal-muted mb-2">
                                        {entry.response.explanation}
                                    </div>

                                    {entry.response.command && (
                                        <div className="bg-terminal-bg border border-terminal-border rounded p-2 mt-2">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs text-terminal-accent font-mono">Comando:</span>
                                                <div className="flex space-x-1">
                                                    <button
                                                        onClick={() => copyCommand(entry.response.command)}
                                                        className="p-1 hover:bg-terminal-surface rounded text-terminal-muted hover:text-terminal-text"
                                                        title="Copiar comando"
                                                    >
                                                        <Copy className="w-3 h-3" />
                                                    </button>
                                                    <button
                                                        onClick={() => executeCommand(entry.response.command)}
                                                        className="p-1 hover:bg-terminal-surface rounded text-terminal-muted hover:text-terminal-text disabled:opacity-50"
                                                        title={terminalState.activeSessionId ? "Ejecutar en terminal" : "No hay terminal activa - copiará al portapapeles"}
                                                        disabled={!entry.response.command.trim()}
                                                    >
                                                        <Play className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </div>
                                            <code className="text-xs text-terminal-text font-mono block">
                                                {entry.response.command}
                                            </code>
                                        </div>
                                    )}

                                    {entry.response.confidence < 50 && entry.response.confidence > 0 && (
                                        <div className="flex items-center space-x-2 mt-2 text-yellow-400">
                                            <AlertTriangle className="w-3 h-3" />
                                            <span className="text-xs">Comando con baja confianza. Revisa antes de ejecutar.</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Suggestions when no conversation */
                    <div className="p-4">
                        <div className="flex items-center space-x-2 mb-3">
                            <Lightbulb className="w-4 h-4 text-terminal-accent" />
                            <span className="text-sm font-medium text-terminal-text">
                                Sugerencias
                            </span>
                        </div>

                        <div className="space-y-2">
                            {suggestions.map((suggestion, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleSuggestionClick(suggestion)}
                                    disabled={!isEnabled}
                                    className="w-full p-3 text-left text-sm bg-terminal-surface/50 hover:bg-terminal-surface border border-terminal-border/50 hover:border-terminal-border rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <div className="flex items-start space-x-2">
                                        <Sparkles className="w-3 h-3 text-warp-primary mt-0.5 flex-shrink-0" />
                                        <span className="text-terminal-text">{suggestion}</span>
                                    </div>
                                </button>
                            ))}
                        </div>

                        {!isEnabled && (
                            <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                                <div className="flex items-center space-x-2 text-red-400">
                                    <AlertTriangle className="w-4 h-4" />
                                    <span className="text-sm font-medium">IA Deshabilitada</span>
                                </div>
                                <p className="text-xs text-red-400/80 mt-1">
                                    El asistente de IA está deshabilitado. Verifique la configuración.
                                </p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
