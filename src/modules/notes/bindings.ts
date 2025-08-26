import { invoke } from '@tauri-apps/api/core';

// TypeScript interfaces matching the Rust models
export interface CreateNoteRequest {
  title: string;
  content: string;
  content_text: string;
  metadata?: string;
}

export interface UpdateNoteRequest {
  id: string;
  title?: string;
  content?: string;
  content_text?: string;
  metadata?: string;
  ai_analysis?: string;
}

export interface NoteResponse {
  id: string;
  title: string;
  content: string;
  content_text: string;
  metadata: string;
  ai_analysis: string;
  version: number;
  created_at: string;
  updated_at: string;
}

// CRUD Operations
export async function createNote(request: CreateNoteRequest): Promise<NoteResponse> {
  return await invoke('create_note', { request });
}

export async function getNote(id: string): Promise<NoteResponse | null> {
  return await invoke('get_note', { id });
}

export async function getAllNotes(): Promise<NoteResponse[]> {
  return await invoke('get_all_notes');
}

export async function updateNote(request: UpdateNoteRequest): Promise<NoteResponse | null> {
  return await invoke('update_note', { request });
}

export async function deleteNote(id: string): Promise<boolean> {
  return await invoke('delete_note', { id });
}

export async function searchNotes(query: string): Promise<NoteResponse[]> {
  return await invoke('search_notes', { query });
}
