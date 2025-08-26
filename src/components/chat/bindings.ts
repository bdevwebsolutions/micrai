import { invoke } from '@tauri-apps/api/core';

// Conversation types
export interface Conversation {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
    deleted_at?: string;
}

export interface ConversationResponse {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
    message_count: number;
    last_message_at?: string;
}

export interface Message {
    id: string;
    conversation_id: string;
    role: string; // 'user', 'assistant', 'system'
    content: string;
    created_at: string;
}

export interface CreateConversationRequest {
    title: string;
}

export interface UpdateConversationRequest {
    id: string;
    title?: string;
}

export interface CreateMessageRequest {
    conversation_id: string;
    role: string;
    content: string;
}

// Conversation operations
export async function createConversation(request: CreateConversationRequest): Promise<Conversation> {
    return await invoke('create_conversation', { request });
}

export async function getConversation(id: string): Promise<Conversation | null> {
    return await invoke('get_conversation', { id });
}

export async function getAllConversations(): Promise<ConversationResponse[]> {
    return await invoke('get_all_conversations');
}

export async function updateConversation(request: UpdateConversationRequest): Promise<Conversation | null> {
    return await invoke('update_conversation', { request });
}

export async function deleteConversation(id: string): Promise<boolean> {
    return await invoke('delete_conversation', { id });
}

// Message operations
export async function createMessage(request: CreateMessageRequest): Promise<Message> {
    return await invoke('create_message', { request });
}

export async function getConversationMessages(conversationId: string): Promise<Message[]> {
    return await invoke('get_conversation_messages', { conversationId });
}

// Utility operations
export async function getConversationsCount(): Promise<number> {
    return await invoke('get_conversations_count');
}

export async function getRecentConversations(limit: number): Promise<ConversationResponse[]> {
    return await invoke('get_recent_conversations', { limit });
}
