# Notes App TODO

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
1. **Install Dependencies** ✅ DONE
   ```bash
   bun add @tiptap/react @tiptap/pm @tiptap/starter-kit
   ```

2. **Essential Extensions** ✅ DONE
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

4. **Basic Editor Component Structure** ✅ DONE
   - Created `src/modules/notes/RichTextEditor.tsx`
   - Includes all essential extensions (Link, Image, Table, Highlight, TaskList, Mention)
   - Returns both HTML and plain text via onChange callback
   - Styled with Tailwind prose classes

5. **Content Handling Updates** ✅ DONE
   - Replaced Textarea with RichTextEditor in `src/modules/notes/content.tsx`
   - Updated `handleContentChange` to handle both HTML and plain text
   - Modified `debouncedSave` to store rich HTML content and plain text separately
   - Added HTML content loading with fallback to plain text
   - HTML content stored in `content` field, plain text in `content_text` for search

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
