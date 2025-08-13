import { Bot, History, Settings, Terminal, X } from 'lucide-react';
import React, { useState } from 'react';
import { AIAssistantPanel } from './AIAssistantPanel';
import { HistoryPanel } from './HistoryPanel';
import { SessionsPanel } from './SessionsPanel';
import { SettingsPanel } from './SettingsPanel';

interface SidebarProps {
    onClose: () => void;
}

type SidebarTab = 'sessions' | 'history' | 'ai' | 'settings';

export const Sidebar: React.FC<SidebarProps> = ({ onClose }) => {
    const [activeTab, setActiveTab] = useState<SidebarTab>('sessions');

    const tabs = [
        { id: 'sessions' as const, label: 'Sesiones', icon: Terminal },
        { id: 'history' as const, label: 'Historial', icon: History },
        { id: 'ai' as const, label: 'IA', icon: Bot },
        { id: 'settings' as const, label: 'Configuración', icon: Settings },
    ];

    const renderContent = () => {
        switch (activeTab) {
            case 'sessions':
                return <SessionsPanel />;
            case 'history':
                return <HistoryPanel />;
            case 'ai':
                return <AIAssistantPanel />;
            case 'settings':
                return <SettingsPanel />;
            default:
                return <SessionsPanel />;
        }
    };

    return (
        <div className="h-full flex flex-col bg-terminal-surface">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-terminal-border">
                <h2 className="text-lg font-semibold text-terminal-text">Nova Terminal</h2>
                <button
                    onClick={onClose}
                    className="btn-ghost p-2 hover:bg-terminal-border/30 rounded transition-colors"
                    title="Cerrar sidebar"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Tabs */}
            <div className="border-b border-terminal-border">
                <div className="flex">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 flex flex-col items-center py-3 px-2 text-xs transition-colors ${activeTab === tab.id
                                    ? 'text-warp-primary border-b-2 border-warp-primary bg-warp-primary/10'
                                    : 'text-terminal-muted hover:text-terminal-text hover:bg-terminal-border/20'
                                }`}
                        >
                            <tab.icon className="w-4 h-4 mb-1" />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
                {renderContent()}
            </div>
        </div>
    );
};
