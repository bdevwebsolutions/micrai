



import { useNotesStore } from "./store";
import { updateNote, createNote } from "./bindings";
import { Input } from "@/components/ui/input";
import { RichTextEditor } from "./RichTextEditor";
import { useEffect, useState, useCallback } from "react";
import { debounce } from "lodash-es";
import { Button } from "@/components/ui/button";
import { Trash2, Copy } from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

export const NotesContent = () => {
    const { focusedNoteId, notes, updateNote: updateNoteInStore, removeNote, addNote, setFocusedNote } = useNotesStore();
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);

    // Get the focused note
    const focusedNote = notes.find(note => note.id === focusedNoteId);

    // Update local state when focused note changes
    useEffect(() => {
        if (focusedNote) {
            setTitle(focusedNote.title);
            // Use HTML content for rich text, fallback to plain text
            setContent(focusedNote.content || focusedNote.content_text);
        } else {
            setTitle("");
            setContent("");
        }
    }, [focusedNote]);

    // Debounced save function
    const debouncedSave = useCallback(
        debounce(async (noteId: string, newTitle: string, newContent: string, newContentText: string) => {
            if (!noteId) return;

            try {
                setIsSaving(true);
                const updatedNote = await updateNote({
                    id: noteId,
                    title: newTitle,
                    content: newContent, // Rich HTML content
                    content_text: newContentText, // Plain text for search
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
            // For title changes, we need to extract plain text from HTML content
            const tempDiv = document.createElement('div');
            tempDiv.innerHTML = content;
            const plainText = tempDiv.textContent || tempDiv.innerText || '';
            debouncedSave(focusedNoteId, newTitle, content, plainText);
        }
    };

    // Handle content change from rich text editor
    const handleContentChange = (editorData: { html: string; text: string }) => {
        setContent(editorData.html);
        if (focusedNoteId) {
            debouncedSave(focusedNoteId, title, editorData.html, editorData.text);
        }
    };

    // Handle note duplication
    const handleDuplicateNote = async () => {
        if (!focusedNote) return;

        try {
            const duplicatedNote = await createNote({
                title: `${focusedNote.title || "Untitled Note"} (duplicate)`,
                content: focusedNote.content || "",
                content_text: focusedNote.content_text || "",
            });

            if (duplicatedNote) {
                addNote({
                    id: duplicatedNote.id,
                    title: duplicatedNote.title,
                    content: duplicatedNote.content,
                    content_text: duplicatedNote.content_text,
                    metadata: duplicatedNote.metadata,
                    ai_analysis: duplicatedNote.ai_analysis,
                    version: duplicatedNote.version,
                    created_at: duplicatedNote.created_at,
                    updated_at: duplicatedNote.updated_at,
                });

                // Focus the new duplicate note
                setFocusedNote(duplicatedNote.id);
            }
        } catch (error) {
            console.error("Failed to duplicate note:", error);
        }
    };

    if (!focusedNote) {
        return (
            <div className="p-4 h-full border-l border-border flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                    <p className="text-lg">No note selected</p>
                    <p className="text-sm">Select a note from the sidebar or create a new one</p>
                </div>
            </div>
        );
    }

    return focusedNoteId && (
        <div className="p-4 h-full border-l border-border flex flex-col min-h-0">
            <div className="flex items-center gap-2 mb-4 justify-end">
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="sm" onClick={handleDuplicateNote}>
                                <Copy className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Duplicate note</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>

                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline" size="sm" onClick={() => removeNote(focusedNoteId)}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Delete note</p>
                        </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
            <div className="flex items-center gap-2 mb-4">
                <Input
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Untitled Note"
                    className="text-lg font-semibold border-none p-0 h-auto focus-visible:ring-0 p-2"
                />
                {isSaving && (
                    <span className="text-xs text-muted-foreground">Saving...</span>
                )}
            </div>

            <div className="flex-1 min-h-0 overflow-hidden text-md">
                <RichTextEditor
                    content={content}
                    onChange={handleContentChange}
                    placeholder="Start writing your note..."
                    autoFocus={!!focusedNote}
                />
            </div>
        </div>
    );
};