import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface NoteItem {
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

interface NotesState {
  // Focus and selection
  focusedNoteId: string | null;
  selectedNoteId: string | null;
  
  // Notes data
  notes: NoteItem[];
  isLoading: boolean;
  
  // Actions
  setFocusedNote: (noteId: string | null) => void;
  setSelectedNote: (noteId: string | null) => void;
  setNotes: (notes: NoteItem[]) => void;
  addNote: (note: NoteItem) => void;
  updateNote: (noteId: string, updates: Partial<NoteItem>) => void;
  removeNote: (noteId: string) => void;
  setLoading: (loading: boolean) => void;
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      // Initial state
      focusedNoteId: null,
      selectedNoteId: null,
      notes: [],
      isLoading: false,
      
      // Actions
      setFocusedNote: (noteId) => set({ focusedNoteId: noteId }),
      setSelectedNote: (noteId) => set({ selectedNoteId: noteId }),
      
      setNotes: (notes) => set({ notes }),
      
      addNote: (note) => {
        const { notes } = get();
        set({ 
          notes: [note, ...notes], // Add new note at the beginning
          focusedNoteId: note.id,   // Auto-focus the new note
          selectedNoteId: note.id   // Auto-select the new note
        });
      },
      
      updateNote: (noteId, updates) => {
        const { notes } = get();
        const updatedNotes = notes.map(note => 
          note.id === noteId ? { ...note, ...updates } : note
        );
        set({ notes: updatedNotes });
      },
      
      removeNote: (noteId) => {
        const { notes, focusedNoteId, selectedNoteId } = get();
        const filteredNotes = notes.filter(note => note.id !== noteId);
        set({ 
          notes: filteredNotes,
          focusedNoteId: focusedNoteId === noteId ? null : focusedNoteId,
          selectedNoteId: selectedNoteId === noteId ? null : selectedNoteId
        });
      },
      
      setLoading: (loading) => set({ isLoading: loading }),
    }),
    {
      name: 'notes-store',
      partialize: (state) => ({
        // Only persist the notes data, not the UI state
        notes: state.notes,
      }),
    }
  )
);
