import { Monitor, Palette, Save, Settings2, Type } from 'lucide-react';
import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';

export const SettingsPanel: React.FC = () => {
    const { state, setFontFamily, setFontSize, setTheme } = useApp();
    const [tempSettings, setTempSettings] = useState({
        fontFamily: state.fontFamily,
        fontSize: state.fontSize,
        theme: state.theme,
    });

    const fontOptions = [
        { label: 'Fira Code', value: 'Fira Code, Consolas, monospace' },
        { label: 'Consolas', value: 'Consolas, Monaco, monospace' },
        { label: 'Courier New', value: 'Courier New, monospace' },
        { label: 'JetBrains Mono', value: 'JetBrains Mono, monospace' },
        { label: 'Source Code Pro', value: 'Source Code Pro, monospace' },
    ];

    const themeOptions = [
        { label: 'Oscuro', value: 'dark' as const },
        { label: 'Claro', value: 'light' as const },
    ];

    const handleSaveSettings = () => {
        setFontFamily(tempSettings.fontFamily);
        setFontSize(tempSettings.fontSize);
        setTheme(tempSettings.theme);
    };

    const hasChanges =
        tempSettings.fontFamily !== state.fontFamily ||
        tempSettings.fontSize !== state.fontSize ||
        tempSettings.theme !== state.theme;

    return (
        <div className="h-full flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-terminal-border">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                        <Settings2 className="w-5 h-5 text-terminal-accent" />
                        <h3 className="text-sm font-semibold text-terminal-text">
                            Configuración
                        </h3>
                    </div>
                    {hasChanges && (
                        <button
                            onClick={handleSaveSettings}
                            className="btn-primary text-xs flex items-center space-x-1"
                        >
                            <Save className="w-3 h-3" />
                            <span>Guardar</span>
                        </button>
                    )}
                </div>
                <p className="text-xs text-terminal-muted">
                    Personaliza la apariencia y comportamiento de la terminal
                </p>
            </div>

            {/* Settings */}
            <div className="flex-1 overflow-y-auto scrollbar-thin">
                <div className="p-4 space-y-6">
                    {/* Appearance Section */}
                    <div>
                        <div className="flex items-center space-x-2 mb-3">
                            <Palette className="w-4 h-4 text-warp-primary" />
                            <h4 className="text-sm font-medium text-terminal-text">Apariencia</h4>
                        </div>

                        <div className="space-y-4 pl-6">
                            {/* Theme */}
                            <div>
                                <label className="block text-xs font-medium text-terminal-text mb-2">
                                    Tema
                                </label>
                                <select
                                    value={tempSettings.theme}
                                    onChange={(e) => setTempSettings(prev => ({
                                        ...prev,
                                        theme: e.target.value as 'dark' | 'light'
                                    }))}
                                    className="w-full p-2 text-sm bg-terminal-bg border border-terminal-border rounded focus:outline-none focus:border-warp-primary"
                                >
                                    {themeOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Typography Section */}
                    <div>
                        <div className="flex items-center space-x-2 mb-3">
                            <Type className="w-4 h-4 text-warp-primary" />
                            <h4 className="text-sm font-medium text-terminal-text">Tipografía</h4>
                        </div>

                        <div className="space-y-4 pl-6">
                            {/* Font Family */}
                            <div>
                                <label className="block text-xs font-medium text-terminal-text mb-2">
                                    Fuente
                                </label>
                                <select
                                    value={tempSettings.fontFamily}
                                    onChange={(e) => setTempSettings(prev => ({
                                        ...prev,
                                        fontFamily: e.target.value
                                    }))}
                                    className="w-full p-2 text-sm bg-terminal-bg border border-terminal-border rounded focus:outline-none focus:border-warp-primary"
                                >
                                    {fontOptions.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Font Size */}
                            <div>
                                <label className="block text-xs font-medium text-terminal-text mb-2">
                                    Tamaño de fuente: {tempSettings.fontSize}px
                                </label>
                                <input
                                    type="range"
                                    min="10"
                                    max="24"
                                    value={tempSettings.fontSize}
                                    onChange={(e) => setTempSettings(prev => ({
                                        ...prev,
                                        fontSize: parseInt(e.target.value)
                                    }))}
                                    className="w-full"
                                />
                                <div className="flex justify-between text-xs text-terminal-muted mt-1">
                                    <span>10px</span>
                                    <span>24px</span>
                                </div>
                            </div>

                            {/* Preview */}
                            <div>
                                <label className="block text-xs font-medium text-terminal-text mb-2">
                                    Vista previa
                                </label>
                                <div
                                    className="p-3 bg-terminal-bg border border-terminal-border rounded font-mono"
                                    style={{
                                        fontFamily: tempSettings.fontFamily,
                                        fontSize: `${tempSettings.fontSize}px`,
                                    }}
                                >
                                    <div className="text-warp-accent">PS C:\Users\User&gt;</div>
                                    <div className="text-terminal-text">npm run build</div>
                                    <div className="text-terminal-success">✓ Build completed successfully</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Terminal Section */}
                    <div>
                        <div className="flex items-center space-x-2 mb-3">
                            <Monitor className="w-4 h-4 text-warp-primary" />
                            <h4 className="text-sm font-medium text-terminal-text">Terminal</h4>
                        </div>

                        <div className="space-y-4 pl-6">
                            {/* Coming soon placeholders */}
                            <div className="p-3 bg-terminal-surface/30 border border-terminal-border/50 rounded">
                                <div className="text-xs text-terminal-muted text-center">
                                    Más opciones próximamente...
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Save reminder */}
                    {hasChanges && (
                        <div className="p-3 bg-warp-primary/10 border border-warp-primary/30 rounded">
                            <div className="text-xs text-warp-primary text-center">
                                Tienes cambios sin guardar. Haz clic en "Guardar" para aplicarlos.
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};
