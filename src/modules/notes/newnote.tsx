
import { Button } from "@/components/ui/button";
import { PlusIcon } from "lucide-react";
import { createNote } from "./bindings";
import { useNotesStore } from "./store";
import { useState } from "react";

export const NewNote = () => {
    const [isCreating, setIsCreating] = useState(false);
    const addNote = useNotesStore((state) => state.addNote);

    const handleCreateNote = async () => {
        try {
            setIsCreating(true);

            // Create a new note with default content
            const newNote = await createNote({
                title: "Untitled Note",
                content: "",
                content_text: "",
                metadata: "{}"
            });

            // Add to store (this will also set focus)
            addNote({
                id: newNote.id,
                title: newNote.title,
                content: newNote.content,
                content_text: newNote.content_text,
                metadata: newNote.metadata,
                ai_analysis: newNote.ai_analysis,
                version: newNote.version,
                created_at: newNote.created_at,
                updated_at: newNote.updated_at,
            });

        } catch (error) {
            console.error("Failed to create note:", error);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <Button
            variant="outline"
            className="w-full"
            onClick={handleCreateNote}
            disabled={isCreating}
        >
            <PlusIcon className="w-4 h-4 mr-2" />
            {isCreating ? "Creating..." : "New note"}
        </Button>
    );
};