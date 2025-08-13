import React, { useEffect, useRef, useState } from 'react';

interface TerminalInputProps {
    sessionId: string;
    currentPath: string;
    onCommand: (command: string) => void;
}

export const TerminalInput: React.FC<TerminalInputProps> = ({
    sessionId,
    currentPath,
    onCommand,
}) => {
    const [input, setInput] = useState('');
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [selectedSuggestion, setSelectedSuggestion] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);

    // Comandos comunes para autocompletado
    const commonCommands = [
        'ls', 'dir', 'cd', 'pwd', 'mkdir', 'rmdir', 'rm', 'del',
        'cp', 'copy', 'mv', 'move', 'cat', 'type', 'echo',
        'grep', 'find', 'where', 'which', 'ps', 'top', 'tasklist',
        'kill', 'taskkill', 'chmod', 'chown', 'git', 'npm', 'yarn',
        'node', 'python', 'pip', 'dotnet', 'code', 'notepad',
        'Get-Process', 'Get-Service', 'Get-ChildItem', 'Set-Location',
        'New-Item', 'Remove-Item', 'Copy-Item', 'Move-Item',
    ];

    // Reiniciar estado cuando cambia la sesión
    useEffect(() => {
        setInput('');
        setSuggestions([]);
        setShowSuggestions(false);
        setSelectedSuggestion(-1);

        // Enfocar input cuando cambia la sesión
        const timer = setTimeout(() => {
            if (inputRef.current) {
                inputRef.current.focus();
            }
        }, 100);

        return () => clearTimeout(timer);
    }, [sessionId]);

    // Enfocar input cuando se monta el componente
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const handleInputChange = (value: string) => {
        setInput(value);

        // Generar sugerencias
        if (value.trim().length > 0) {
            const filtered = commonCommands.filter(cmd =>
                cmd.toLowerCase().startsWith(value.toLowerCase())
            );
            setSuggestions(filtered.slice(0, 5));
            setShowSuggestions(filtered.length > 0);
            setSelectedSuggestion(-1);
        } else {
            setShowSuggestions(false);
            setSuggestions([]);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (selectedSuggestion >= 0 && suggestions[selectedSuggestion]) {
                const selectedCmd = suggestions[selectedSuggestion];
                setInput(selectedCmd);
                onCommand(selectedCmd);
            } else if (input.trim()) {
                onCommand(input.trim());
            }
            setInput('');
            setShowSuggestions(false);
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (showSuggestions) {
                setSelectedSuggestion(prev =>
                    prev < suggestions.length - 1 ? prev + 1 : 0
                );
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (showSuggestions) {
                setSelectedSuggestion(prev =>
                    prev > 0 ? prev - 1 : suggestions.length - 1
                );
            }
        } else if (e.key === 'Escape') {
            setShowSuggestions(false);
            setSelectedSuggestion(-1);
        } else if (e.key === 'Tab') {
            e.preventDefault();
            if (suggestions.length > 0) {
                const suggestion = suggestions[selectedSuggestion >= 0 ? selectedSuggestion : 0];
                setInput(suggestion);
                setShowSuggestions(false);
            }
        }
    };

    const selectSuggestion = (suggestion: string) => {
        setInput(suggestion);
        setShowSuggestions(false);
        onCommand(suggestion);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    const getPrompt = () => {
        const pathParts = currentPath.split('\\');
        const shortPath = pathParts.length > 2
            ? `...\\${pathParts[pathParts.length - 1]}`
            : currentPath;

        return `PS ${shortPath}>`;
    };

    return (
        <div className="relative border-t border-terminal-border bg-terminal-surface/50">
            {/* Sugerencias */}
            {showSuggestions && suggestions.length > 0 && (
                <div className="absolute bottom-full left-0 right-0 bg-terminal-surface border border-terminal-border rounded-t-md shadow-lg max-h-32 overflow-y-auto">
                    {suggestions.map((suggestion, index) => (
                        <div
                            key={suggestion}
                            className={`px-3 py-2 cursor-pointer text-sm ${index === selectedSuggestion
                                ? 'bg-warp-primary text-white'
                                : 'hover:bg-terminal-border/30'
                                }`}
                            onClick={() => selectSuggestion(suggestion)}
                        >
                            <span className="font-mono">{suggestion}</span>
                        </div>
                    ))}
                </div>
            )}

            {/* Input principal */}
            <div className="flex items-center p-3 space-x-2">
                <span className="text-sm font-mono text-warp-accent whitespace-nowrap">
                    {getPrompt()}
                </span>

                <input
                    ref={inputRef}
                    type="text"
                    value={input}
                    onChange={(e) => handleInputChange(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className="flex-1 bg-transparent text-terminal-text text-sm font-mono outline-none placeholder-terminal-muted"
                    placeholder="Escribe un comando..."
                    autoComplete="off"
                    spellCheck={false}
                />

                {/* Indicadores */}
                <div className="flex items-center space-x-2 text-xs text-terminal-muted">
                    {suggestions.length > 0 && showSuggestions && (
                        <span title="Usa Tab para autocompletar">
                            ⇥ {suggestions.length}
                        </span>
                    )}

                    <span title="Presiona Enter para ejecutar">
                        ↵
                    </span>
                </div>
            </div>
        </div>
    );
};
