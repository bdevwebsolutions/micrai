
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { NewNote } from "./newnote";
import { useNotesStore } from "./store";
import { useEffect, useState } from "react";
import { getAllNotes, deleteNote, searchNotes } from "./bindings";
import { Trash2 } from "lucide-react";

export const NotesSidebar = () => {
    const {
        notes,
        focusedNoteId,
        setNotes,
        setFocusedNote,
        setSelectedNote,
        setLoading,
        removeNote
    } = useNotesStore();

    const [searchQuery, setSearchQuery] = useState("");
    const [filteredNotes, setFilteredNotes] = useState(notes);

    // Load notes on mount
    useEffect(() => {
        const loadNotes = async () => {
            try {
                setLoading(true);
                const allNotes = await getAllNotes();
                setNotes(allNotes.map(note => ({
                    id: note.id,
                    title: note.title,
                    content: note.content,
                    content_text: note.content_text,
                    metadata: note.metadata,
                    ai_analysis: note.ai_analysis,
                    version: note.version,
                    created_at: note.created_at,
                    updated_at: note.updated_at,
                })));
            } catch (error) {
                console.error("Failed to load notes:", error);
            } finally {
                setLoading(false);
            }
        };

        loadNotes();
    }, [setNotes, setLoading]);

    // Handle search functionality
    useEffect(() => {
        const performSearch = async () => {
            if (searchQuery.trim() === "") {
                setFilteredNotes(notes);
            } else {
                try {
                    const searchResults = await searchNotes(searchQuery);
                    setFilteredNotes(searchResults.map(note => ({
                        id: note.id,
                        title: note.title,
                        content: note.content,
                        content_text: note.content_text,
                        metadata: note.metadata,
                        ai_analysis: note.ai_analysis,
                        version: note.version,
                        created_at: note.created_at,
                        updated_at: note.updated_at,
                    })));
                } catch (error) {
                    console.error("Search failed:", error);
                    setFilteredNotes([]);
                }
            }
        };

        const timeoutId = setTimeout(performSearch, 300); // Debounce search
        return () => clearTimeout(timeoutId);
    }, [searchQuery, notes]);

    const handleNoteClick = (noteId: string) => {
        setFocusedNote(noteId);
        setSelectedNote(noteId);
    };

    const handleDeleteNote = async (noteId: string, event: React.MouseEvent) => {
        event.stopPropagation(); // Prevent note selection when clicking delete
        try {
            await deleteNote(noteId);
            removeNote(noteId);

            // If the deleted note was focused, clear focus
            if (focusedNoteId === noteId) {
                setFocusedNote(null);
                setSelectedNote(null);
            }
        } catch (error) {
            console.error("Failed to delete note:", error);
        }
    };

    return (
        <div className="bg-background p-1 h-full flex flex-col border-b border-border">
            {/* Header section - fixed */}
            <div className="flex flex-col gap-2 p-3">
                <div>
                    <Input
                        placeholder="Search notes"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <div>
                    <NewNote />
                </div>
                <Separator className="my-2" />
                <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">
                        {searchQuery ? `Search Results (${filteredNotes.length})` : `Notes (${notes.length})`}
                    </p>
                </div>
            </div>

            {/* Scrollable notes list */}
            <div className="flex-1 overflow-y-auto px-3">
                <div className="flex flex-col gap-1">
                    {filteredNotes.map((note) => (
                        <div key={note.id}>
                            <div
                                className={`p-2 cursor-pointer transition-colors group relative ${focusedNoteId === note.id
                                    ? 'bg-primary/10 border-l-2 border-primary'
                                    : 'hover:bg-muted'
                                    }`}
                                onClick={() => handleNoteClick(note.id)}
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                            {note.title || "Untitled Note"}
                                        </p>
                                        <p className="text-xs text-muted-foreground truncate">
                                            {note.content_text || "No content"}
                                        </p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            {new Date(note.updated_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0 ml-2 flex-shrink-0"
                                        onClick={(e) => handleDeleteNote(note.id, e)}
                                    >
                                        <Trash2 className="h-3 w-3" />
                                    </Button>
                                </div>
                            </div>
                            <Separator />
                        </div>
                    ))}

                    {filteredNotes.length === 0 && (
                        <div className="p-4 text-center text-muted-foreground">
                            {searchQuery ? (
                                <>
                                    <p className="text-sm">No notes found</p>
                                    <p className="text-xs">Try a different search term</p>
                                </>
                            ) : (
                                <>
                                    <p className="text-sm">No notes yet</p>
                                    <p className="text-xs">Click "New note" to get started</p>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};