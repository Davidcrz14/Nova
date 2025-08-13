import { Bot, Lightbulb, Send, Sparkles } from 'lucide-react';
import React, { useState } from 'react';

export const AIAssistantPanel: React.FC = () => {
    const [query, setQuery] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!query.trim() || isLoading) return;

        setIsLoading(true);
        // TODO: Implementar llamada a la IA
        setTimeout(() => {
            setIsLoading(false);
            setQuery('');
        }, 2000);
    };

    const suggestions = [
        'Listar archivos en el directorio actual',
        'Crear un nuevo directorio',
        'Buscar archivos por nombre',
        'Mostrar información del sistema',
        'Instalar una dependencia con npm',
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
                </div>
                <p className="text-xs text-terminal-muted">
                    Describe lo que quieres hacer y te sugeriré los comandos apropiados.
                </p>
            </div>

            {/* Input */}
            <div className="p-4 border-b border-terminal-border">
                <form onSubmit={handleSubmit} className="space-y-3">
                    <div className="relative">
                        <textarea
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="¿Qué quieres hacer? Ej: 'crear un archivo llamado config.json'"
                            className="w-full p-3 pr-10 text-sm bg-terminal-bg border border-terminal-border rounded-lg resize-none focus:outline-none focus:border-warp-primary"
                            rows={3}
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={!query.trim() || isLoading}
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

            {/* Suggestions */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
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
                                onClick={() => setQuery(suggestion)}
                                className="w-full p-3 text-left text-sm bg-terminal-surface/50 hover:bg-terminal-surface border border-terminal-border/50 hover:border-terminal-border rounded-lg transition-colors"
                            >
                                <div className="flex items-start space-x-2">
                                    <Sparkles className="w-3 h-3 text-warp-primary mt-0.5 flex-shrink-0" />
                                    <span className="text-terminal-text">{suggestion}</span>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Placeholder for conversation history */}
                <div className="p-4 border-t border-terminal-border">
                    <div className="text-center text-terminal-muted">
                        <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                        <div className="text-sm">Historial de conversación</div>
                        <div className="text-xs mt-1">Las conversaciones aparecerán aquí</div>
                    </div>
                </div>
            </div>
        </div>
    );
};
