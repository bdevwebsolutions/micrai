import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ConversationResponse, Message } from './bindings';

interface ChatSettings {
    model: string;
    maxTokens: number;
    temperature: number;
}

interface ChatState {
    isOpen: boolean;
    isFullscreen: boolean;
    showSettings: boolean;
    showConversations: boolean;
    currentConversationId: string | null;
    conversations: ConversationResponse[];
    currentMessages: Message[];
    settings: ChatSettings;
    loading: boolean;
    
    // Chat controls
    toggleChat: () => void;
    openChat: () => void;
    closeChat: () => void;
    setFullscreen: (fullscreen: boolean) => void;
    
    // Settings controls
    toggleSettings: () => void;
    openSettings: () => void;
    closeSettings: () => void;
    updateSettings: (settings: Partial<ChatSettings>) => void;
    
    // Conversation controls
    toggleConversations: () => void;
    openConversations: () => void;
    closeConversations: () => void;
    
    // Conversation management
    setCurrentConversation: (conversationId: string | null) => void;
    setConversations: (conversations: ConversationResponse[]) => void;
    addConversation: (conversation: ConversationResponse) => void;
    updateConversation: (conversationId: string, updates: Partial<ConversationResponse>) => void;
    removeConversation: (conversationId: string) => void;
    
    // Message management
    setCurrentMessages: (messages: Message[]) => void;
    addMessage: (message: Message) => void;
    clearCurrentMessages: () => void;
    
    // Loading state
    setLoading: (loading: boolean) => void;
}

export const useChatStore = create<ChatState>()(
    persist(
        (set) => ({
            isOpen: true,
            isFullscreen: false,
            showSettings: false,
            showConversations: false,
            currentConversationId: null,
            conversations: [],
            currentMessages: [],
            loading: false,
            settings: {
                model: 'gpt-4o-mini',
                maxTokens: 1000,
                temperature: 0.7,
            },
            
            // Chat controls
            toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
            openChat: () => set({ isOpen: true }),
            closeChat: () => set({ isOpen: false }),
            setFullscreen: (fullscreen) => set({ 
                isFullscreen: fullscreen,
                isOpen: fullscreen ? false : true // Close sidebar chat when in fullscreen
            }),
            
            // Settings controls
            toggleSettings: () => set((state) => ({ 
                showSettings: !state.showSettings,
                showConversations: false 
            })),
            openSettings: () => set({ showSettings: true, showConversations: false }),
            closeSettings: () => set({ showSettings: false }),
            updateSettings: (newSettings) => set((state) => ({
                settings: { ...state.settings, ...newSettings }
            })),
            
            // Conversation controls
            toggleConversations: () => set((state) => ({ 
                showConversations: !state.showConversations,
                showSettings: false 
            })),
            openConversations: () => set({ showConversations: true, showSettings: false }),
            closeConversations: () => set({ showConversations: false }),
            
            // Conversation management
            setCurrentConversation: (conversationId) => set({ 
                currentConversationId: conversationId,
                showConversations: false,
                showSettings: false 
            }),
            setConversations: (conversations) => set({ conversations }),
            addConversation: (conversation) => set((state) => ({
                conversations: [conversation, ...state.conversations]
            })),
            updateConversation: (conversationId, updates) => set((state) => ({
                conversations: state.conversations.map(conv =>
                    conv.id === conversationId ? { ...conv, ...updates } : conv
                )
            })),
            removeConversation: (conversationId) => set((state) => ({
                conversations: state.conversations.filter(conv => conv.id !== conversationId),
                currentConversationId: state.currentConversationId === conversationId 
                    ? null 
                    : state.currentConversationId
            })),
            
            // Message management
            setCurrentMessages: (messages) => set({ currentMessages: messages }),
            addMessage: (message) => set((state) => ({
                currentMessages: [...state.currentMessages, message]
            })),
            clearCurrentMessages: () => set({ currentMessages: [] }),
            
            // Loading state
            setLoading: (loading) => set({ loading }),
        }),
        {
            name: 'chat-storage',
            partialize: (state) => ({
                // Only persist these fields, not the runtime data
                isOpen: state.isOpen,
                settings: state.settings,
                currentConversationId: state.currentConversationId,
            }),
        }
    )
);
