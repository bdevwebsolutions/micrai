# Notes App TODO

## 🚨 Current Issues to Fix
- [x] **SQLx Error**: ~~`unresolved imports sqlx::sqlite, sqlx::Sqlite`~~ ✅ FIXED
  - ✅ Added sqlite feature flag in sqlx dependency
  - ✅ Added Row trait import
- [x] **Database Connection**: ~~SQLite error code 14~~ ✅ FIXED
  - ✅ Added `mode=rwc` flag to SQLite URL
  - ✅ Improved directory creation handling
  - ✅ Database fully functional

## 🎯 Rich Text Editor Implementation Plan

### Recommended: TipTap Editor
**Why TipTap?**
- Built on ProseMirror (robust)
- Excellent React/TypeScript support  
- Modular - only include needed features
- Outputs both HTML and JSON
- Great for future AI features
- Active development

### Implementation Steps
1. **Install Dependencies**
   ```bash
   bun add @tiptap/react @tiptap/pm @tiptap/starter-kit
   ```

2. **Essential Extensions**
   ```bash
   bun add @tiptap/extension-link
   bun add @tiptap/extension-image  
   bun add @tiptap/extension-table
   bun add @tiptap/extension-highlight
   bun add @tiptap/extension-task-list
   bun add @tiptap/extension-mention  # For @mentions, #tags
   ```

3. **Integration Points**
   - Replace Textarea in `src/modules/notes/content.tsx`
   - Update `handleContentChange` to handle both HTML and plain text
   - Modify database to store rich HTML content
   - Keep plain text extraction for search functionality

4. **Basic Editor Component Structure**
   ```tsx
   import { useEditor, EditorContent } from '@tiptap/react'
   import StarterKit from '@tiptap/starter-kit'

   export const RichTextEditor = ({ content, onChange }) => {
     const editor = useEditor({
       extensions: [StarterKit],
       content: content,
       onUpdate: ({ editor }) => {
         const html = editor.getHTML()
         const text = editor.getText()
         onChange({ html, text }) // Update both content and content_text
       },
     })

     return <EditorContent editor={editor} className="prose" />
   }
   ```

5. **Content Handling Updates**
   ```tsx
   // In NotesContent component
   const handleContentChange = (editorData) => {
     setContent(editorData.html)      // Rich HTML for display
     setContentText(editorData.text)  // Plain text for search
     
     if (focusedNoteId) {
       debouncedSave(focusedNoteId, title, editorData.html, editorData.text)
     }
   }
   ```

### Alternative Options
- **React Quill**: Quick setup, familiar interface
- **Slate.js**: Complete customization, more complex

### Styling Integration
- Works great with Tailwind CSS
- Use prose classes for typography
- Integrate with existing theme system

---

## Priority
1. ✅ Fix SQLx error (current blocker)
2. 🔧 **FTS Update Error**: Fixed FTS5 table update issue
   - ✅ Changed from UPDATE to DELETE + INSERT pattern
   - ✅ FTS5 virtual tables don't support direct UPDATE
3. 🎯 Implement TipTap rich text editor
4. 🔄 Test editor integration with auto-save
5. 🎨 Style editor to match app theme
