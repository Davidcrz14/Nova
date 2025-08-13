import { Minus, Square, X } from 'lucide-react';
import React from 'react';

interface TitleBarProps {
    onToggleSidebar: () => void;
    sidebarVisible: boolean;
}

export const TitleBar: React.FC<TitleBarProps> = ({ onToggleSidebar, sidebarVisible }) => {
    const handleMinimize = () => {
        if (window.electronAPI && window.electronAPI.window) {
            window.electronAPI.window.minimize();
        }
    };

    const handleMaximize = () => {
        if (window.electronAPI && window.electronAPI.window) {
            window.electronAPI.window.maximize();
        }
    };

    const handleClose = () => {
        if (window.electronAPI && window.electronAPI.window) {
            window.electronAPI.window.close();
        } else {
            window.close();
        }
    };

    return (
        <div className="h-8 bg-terminal-surface border-b border-terminal-border flex items-center justify-between select-none" style={{ WebkitAppRegion: 'drag' } as any}>
            {/* Left side - App name and sidebar toggle */}
            <div className="flex items-center h-full">
                <button
                    onClick={onToggleSidebar}
                    className="px-3 h-full hover:bg-terminal-border/30 transition-colors text-terminal-text text-xs flex items-center space-x-2"
                    style={{ WebkitAppRegion: 'no-drag' } as any}
                >
                    <div className="w-2 h-2 bg-warp-primary rounded-full"></div>
                    <span>Nova Terminal</span>
                    {sidebarVisible && <span className="text-terminal-muted">•</span>}
                </button>
            </div>

            {/* Center - Draggable area */}
            <div className="flex-1 h-full"></div>

            {/* Right side - Window controls */}
            <div className="flex h-full" style={{ WebkitAppRegion: 'no-drag' } as any}>
                <button
                    onClick={handleMinimize}
                    className="w-12 h-full hover:bg-terminal-border/30 transition-colors flex items-center justify-center text-terminal-muted hover:text-terminal-text"
                    title="Minimizar"
                >
                    <Minus className="w-3 h-3" />
                </button>

                <button
                    onClick={handleMaximize}
                    className="w-12 h-full hover:bg-terminal-border/30 transition-colors flex items-center justify-center text-terminal-muted hover:text-terminal-text"
                    title="Maximizar"
                >
                    <Square className="w-3 h-3" />
                </button>

                <button
                    onClick={handleClose}
                    className="w-12 h-full hover:bg-red-600 transition-colors flex items-center justify-center text-terminal-muted hover:text-white"
                    title="Cerrar"
                >
                    <X className="w-3 h-3" />
                </button>
            </div>
        </div>
    );
};
