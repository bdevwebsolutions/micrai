import { NotesContent } from "./content"
import { NotesSidebar } from "./sidebar"




export const NotesLayout = () => {
    return (
        <div className="grid grid-cols-[300px_1fr] h-full overflow-hidden">
            <NotesSidebar />
            <NotesContent />
        </div>
    )
}