import React, { useEffect, useState } from 'react';
import { Sidebar } from './components/Sidebar/Sidebar';
import { TerminalView } from './components/Terminal/TerminalView';
import { TitleBar } from './components/TitleBar';
import { AppProvider } from './contexts/AppContext';
import { HistoryProvider } from './contexts/HistoryContext';
import { TerminalProvider } from './contexts/TerminalContext';

export const App: React.FC = () => {
    const [sidebarVisible, setSidebarVisible] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simular carga inicial
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1000);

        return () => clearTimeout(timer);
    }, []);

    if (isLoading) {
        return (
            <div className="h-screen bg-terminal-bg flex items-center justify-center">
                <div className="text-center">
                    <div className="loading-spinner mb-4"></div>
                    <div className="text-terminal-muted text-sm">
                        Inicializando Nova Terminal...
                    </div>
                </div>
            </div>
        );
    }

    return (
        <AppProvider>
            <TerminalProvider>
                <HistoryProvider>
                    <div className="h-screen bg-terminal-bg flex flex-col overflow-hidden">
                        {/* Barra de título personalizada */}
                        <TitleBar
                            onToggleSidebar={() => setSidebarVisible(!sidebarVisible)}
                            sidebarVisible={sidebarVisible}
                        />

                        {/* Contenido principal */}
                        <div className="flex-1 flex overflow-hidden">
                            {/* Sidebar */}
                            {sidebarVisible && (
                                <div className="w-80 bg-terminal-surface border-r border-terminal-border animate-fade-in-up">
                                    <Sidebar onClose={() => setSidebarVisible(false)} />
                                </div>
                            )}

                            {/* Vista principal del terminal */}
                            <div className="flex-1 overflow-hidden">
                                <TerminalView />
                            </div>
                        </div>
                    </div>
                </HistoryProvider>
            </TerminalProvider>
        </AppProvider>
    );
};
