
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { NewNote } from "./newnote";
import { useNotesStore } from "./store";
import { useEffect } from "react";
import { getAllNotes } from "./bindings";

export const NotesSidebar = () => {
    const {
        notes,
        focusedNoteId,
        setNotes,
        setFocusedNote,
        setSelectedNote,
        setLoading
    } = useNotesStore();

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

    const handleNoteClick = (noteId: string) => {
        setFocusedNote(noteId);
        setSelectedNote(noteId);
    };

    return (
        <div className="bg-background shadow-2xl p-1 h-full flex flex-col">
            {/* Header section - fixed */}
            <div className="flex flex-col gap-2 p-3">
                <div>
                    <Input placeholder="Search notes" />
                </div>
                <div>
                    <NewNote />
                </div>
                <Separator className="my-2" />
                <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">Notes ({notes.length})</p>
                </div>
            </div>

            {/* Scrollable notes list */}
            <div className="flex-1 overflow-y-auto px-3">
                <div className="flex flex-col gap-1">
                    {notes.map((note) => (
                        <div
                            key={note.id}
                            className={`p-2 rounded-md cursor-pointer transition-colors ${focusedNoteId === note.id
                                ? 'bg-primary/10 border-l-2 border-primary'
                                : 'hover:bg-muted'
                                }`}
                            onClick={() => handleNoteClick(note.id)}
                        >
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
                    ))}

                    {notes.length === 0 && (
                        <div className="p-4 text-center text-muted-foreground">
                            <p className="text-sm">No notes yet</p>
                            <p className="text-xs">Click "New note" to get started</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};