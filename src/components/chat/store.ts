import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ChatSettings {
    model: string;
    maxTokens: number;
    temperature: number;
}

interface ChatState {
    isOpen: boolean;
    showSettings: boolean;
    settings: ChatSettings;
    toggleChat: () => void;
    openChat: () => void;
    closeChat: () => void;
    toggleSettings: () => void;
    openSettings: () => void;
    closeSettings: () => void;
    updateSettings: (settings: Partial<ChatSettings>) => void;
}

export const useChatStore = create<ChatState>()(
    persist(
        (set) => ({
            isOpen: true,
            showSettings: false,
            settings: {
                model: 'gpt-4o-mini',
                maxTokens: 1000,
                temperature: 0.7,
            },
            toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
            openChat: () => set({ isOpen: true }),
            closeChat: () => set({ isOpen: false }),
            toggleSettings: () => set((state) => ({ showSettings: !state.showSettings })),
            openSettings: () => set({ showSettings: true }),
            closeSettings: () => set({ showSettings: false }),
            updateSettings: (newSettings) => set((state) => ({
                settings: { ...state.settings, ...newSettings }
            })),
        }),
        {
            name: 'chat-storage',
        }
    )
);
