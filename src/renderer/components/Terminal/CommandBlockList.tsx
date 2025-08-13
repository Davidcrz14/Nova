import { CommandBlock } from '@shared/types/terminal';
import { FileText } from 'lucide-react';
import React from 'react';
import { useTerminal } from '../../contexts/TerminalContext';
import { CommandBlockItem } from './CommandBlockItem';

interface CommandBlockListProps {
    blocks: CommandBlock[];
    sessionId: string;
}

export const CommandBlockList: React.FC<CommandBlockListProps> = ({ blocks, sessionId }) => {
    const { updateCommandBlock } = useTerminal();

    const handleToggleCollapse = (blockId: string) => {
        const block = blocks.find(b => b.id === blockId);
        if (block) {
            updateCommandBlock(sessionId, blockId, { isCollapsed: !block.isCollapsed });
        }
    };

    const handleCopyOutput = (output: string) => {
        navigator.clipboard.writeText(output);
    };

    const handleCopyCommand = (command: string) => {
        navigator.clipboard.writeText(command);
    };

    if (blocks.length === 0) {
        return (
            <div className="h-full flex items-center justify-center text-terminal-muted">
                <div className="text-center">
                    <FileText className="w-8 h-8 mb-2 mx-auto" />
                    <div className="text-sm">No hay comandos ejecutados</div>
                    <div className="text-xs mt-1">Los comandos aparecerán aquí</div>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full overflow-y-auto scrollbar-thin p-3 space-y-2">
            <div className="sticky top-0 bg-terminal-bg pb-2 mb-2 border-b border-terminal-border">
                <h3 className="text-sm font-semibold text-terminal-text">
                    Historial de Comandos
                </h3>
                <div className="text-xs text-terminal-muted">
                    {blocks.length} comando{blocks.length !== 1 ? 's' : ''}
                </div>
            </div>

            {blocks.map((block, index) => (
                <CommandBlockItem
                    key={block.id}
                    block={block}
                    index={blocks.length - index}
                    onToggleCollapse={() => handleToggleCollapse(block.id)}
                    onCopyOutput={() => handleCopyOutput(block.output)}
                    onCopyCommand={() => handleCopyCommand(block.command)}
                />
            ))}
        </div>
    );
};
