import { Extension } from '@tiptap/core';

export interface AISlashCommandOptions {
    onTrigger: () => void;
}

// Temporarily disabled extension. Leaving file in place for future use.
export const AISlashCommand = Extension.create<AISlashCommandOptions>({
    name: 'aiSlashCommand',
});
