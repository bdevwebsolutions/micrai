



import { useNotesStore } from "./store";
import { updateNote } from "./bindings";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useEffect, useState, useCallback } from "react";
import { debounce } from "lodash-es";
import { Button } from "@/components/ui/button";
import { Delete, Trash2 } from "lucide-react";

export const NotesContent = () => {
    const { focusedNoteId, notes, updateNote: updateNoteInStore, removeNote } = useNotesStore();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    // Get the focused note
    const focusedNote = notes.find(note => note.id === focusedNoteId);

    // Update local state when focused note changes
    useEffect(() => {
        if (focusedNote) {
            setTitle(focusedNote.title);
            setContent(focusedNote.content_text);
        } else {
            setTitle("");
            setContent("");
        }
    }, [focusedNote]);

    // Debounced save function
    const debouncedSave = useCallback(
        debounce(async (noteId: string, newTitle: string, newContent: string) => {
            if (!noteId) return;

            try {
                setIsSaving(true);
                const updatedNote = await updateNote({
                    id: noteId,
                    title: newTitle,
                    content: newContent, // For now, same as content_text
                    content_text: newContent,
                });

                if (updatedNote) {
                    updateNoteInStore(noteId, {
                        title: updatedNote.title,
                        content: updatedNote.content,
                        content_text: updatedNote.content_text,
                        updated_at: updatedNote.updated_at,
                    });
                }
            } catch (error) {
                console.error("Failed to save note:", error);
            } finally {
                setIsSaving(false);
            }
        }, 500),
        [updateNoteInStore]
    );

    // Handle title change
    const handleTitleChange = (newTitle: string) => {
        setTitle(newTitle);
        if (focusedNoteId) {
            debouncedSave(focusedNoteId, newTitle, content);
        }
    };

    // Handle content change
    const handleContentChange = (newContent: string) => {
        setContent(newContent);
        if (focusedNoteId) {
            debouncedSave(focusedNoteId, title, newContent);
        }
    };

    if (!focusedNote) {
        return (
            <div className="p-4 h-full border-l flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                    <p className="text-lg">No note selected</p>
                    <p className="text-sm">Select a note from the sidebar or create a new one</p>
                </div>
            </div>
        );
    }

    return focusedNoteId && (
        <div className="p-4 h-full border-l flex flex-col">
            <div className="flex items-center gap-2 mb-4 justify-end">
                <Button variant="outline" onClick={() => removeNote(focusedNoteId)}><Trash2 /></Button>
            </div>
            <div className="flex items-center gap-2 mb-4">
                <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Untitled Note"
                    className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0"
                />
                {isSaving && (
                    <span className="text-xs text-muted-foreground">Saving...</span>
                )}
            </div>

            <Textarea
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                placeholder="Start writing your note..."
                className="flex-1 resize-none border-none p-0 focus-visible:ring-0"
                autoFocus={!!focusedNote}
            />
        </div>
    );
};