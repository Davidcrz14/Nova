import { Calendar, Clock, Search, Terminal, Trash2 } from 'lucide-react';
import React, { useState } from 'react';
import { useHistory } from '../../contexts/HistoryContext';

export const HistoryPanel: React.FC = () => {
    const { state, searchHistory, clearHistory } = useHistory();
    const [searchTerm, setSearchTerm] = useState('');

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        searchHistory(term);
    };

    const handleClearHistory = () => {
        if (window.confirm('¿Estás seguro de que quieres limpiar todo el historial?')) {
            clearHistory();
            setSearchTerm('');
        }
    };

    const formatDate = (date: Date) => {
        return new Intl.DateTimeFormat('es-ES', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        }).format(date);
    };

    const displayEntries = searchTerm ? state.filteredEntries : state.entries;

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-terminal-border">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                        <Terminal className="w-5 h-5 text-terminal-accent" />
                        <h3 className="text-sm font-semibold text-terminal-text">
                            Historial
                        </h3>
                    </div>
                    {state.entries.length > 0 && (
                        <button
                            onClick={handleClearHistory}
                            className="btn-ghost p-1 text-xs hover:text-terminal-error transition-colors"
                            title="Limpiar historial"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    )}
                </div>

                <div className="text-xs text-terminal-muted">
                    {state.entries.length} comando{state.entries.length !== 1 ? 's' : ''} ejecutado{state.entries.length !== 1 ? 's' : ''}
                </div>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-terminal-border">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-terminal-muted" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Buscar en el historial..."
                        className="w-full pl-10 pr-4 py-2 text-sm bg-terminal-bg border border-terminal-border rounded-lg focus:outline-none focus:border-warp-primary"
                    />
                </div>
            </div>

            {/* History List */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {displayEntries.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-terminal-muted">
                        {searchTerm ? (
                            <>
                                <Search className="w-8 h-8 mb-2" />
                                <div className="text-sm text-center">
                                    No se encontraron resultados para "{searchTerm}"
                                </div>
                            </>
                        ) : (
                            <>
                                <Calendar className="w-8 h-8 mb-2" />
                                <div className="text-sm text-center">
                                    No hay historial disponible
                                </div>
                                <div className="text-xs mt-1 text-center">
                                    Los comandos ejecutados aparecerán aquí
                                </div>
                            </>
                        )}
                    </div>
                ) : (
                    <div className="p-3 space-y-2">
                        {displayEntries.slice().reverse().map((entry) => (
                            <div
                                key={entry.id}
                                className="p-3 bg-terminal-surface/30 border border-terminal-border/50 rounded-lg hover:bg-terminal-surface/50 transition-colors cursor-pointer"
                                onClick={() => {
                                    // TODO: Ejecutar comando del historial
                                    console.log('Execute command:', entry.command);
                                }}
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center space-x-2">
                                        <Terminal className="w-3 h-3 text-terminal-accent flex-shrink-0" />
                                        <code className="text-xs font-mono text-terminal-text">
                                            {entry.command}
                                        </code>
                                    </div>
                                    <div className={`text-xs px-2 py-1 rounded ${entry.exitCode === 0
                                            ? 'bg-green-500/20 text-green-400'
                                            : 'bg-red-500/20 text-red-400'
                                        }`}>
                                        {entry.exitCode === 0 ? '✓' : '✗'}
                                    </div>
                                </div>

                                <div className="text-xs text-terminal-muted space-y-1">
                                    <div className="flex items-center space-x-2">
                                        <Clock className="w-3 h-3" />
                                        <span>{formatDate(entry.timestamp)}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <span>Sesión:</span>
                                        <code>{entry.sessionId.substring(0, 8)}</code>
                                    </div>
                                </div>

                                {entry.output && (
                                    <div className="mt-2 p-2 bg-terminal-bg/50 rounded text-xs font-mono text-terminal-muted max-h-20 overflow-hidden">
                                        <div className="line-clamp-3">{entry.output}</div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
