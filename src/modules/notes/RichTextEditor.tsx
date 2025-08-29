import { useEditor, EditorContent } from '@tiptap/react';
import { useState } from 'react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableHeader from '@tiptap/extension-table-header';
import TableCell from '@tiptap/extension-table-cell';
import Highlight from '@tiptap/extension-highlight';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import Mention from '@tiptap/extension-mention';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { AIPromptInput } from './components/ai-prompt-input';
import { notesAIService } from './ai-service';
import './editor.css';
import { Button } from "@/components/ui/button";
import {
    Bold,
    Italic,
    Strikethrough,
    Code,
    Heading1,
    Heading2,
    List,
    ListOrdered,
    Quote,
    Undo2,
    Redo2,
    Highlighter as HighlightIcon,
    CheckSquare,
    Underline as UnderlineIcon,
    AlignLeft,
    AlignCenter,
    AlignRight,
    Pilcrow,
    Minus,
    Sparkles
} from "lucide-react";

interface RichTextEditorProps {
    content: string;
    onChange: (data: { html: string; text: string }) => void;
    placeholder?: string;
    autoFocus?: boolean;
}

export const RichTextEditor = ({
    content,
    onChange,
    placeholder = "Start writing...",
    autoFocus = false
}: RichTextEditorProps) => {
    const [showAIPrompt, setShowAIPrompt] = useState(false);
    const [isAILoading, setIsAILoading] = useState(false);
    const [aiError, setAIError] = useState<string | null>(null);
    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextAlign.configure({
                types: ['heading', 'paragraph']
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-blue-500 underline cursor-pointer',
                },
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'max-w-full h-auto rounded-md',
                },
            }),
            Table.configure({
                resizable: true,
            }),
            TableRow,
            TableHeader,
            TableCell,
            Highlight.configure({
                HTMLAttributes: {
                    class: 'bg-yellow-200 dark:bg-yellow-800 px-1 rounded',
                },
            }),
            TaskList.configure({
                HTMLAttributes: {
                    class: 'not-prose',
                },
            }),
            TaskItem.configure({
                nested: true,
                HTMLAttributes: {
                    class: 'flex items-start gap-2',
                },
            }),
            Mention.configure({
                HTMLAttributes: {
                    class: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-md',
                },
            }),
            // Slash command temporarily disabled
        ],
        content: content,
        onUpdate: ({ editor }) => {
            const html = editor.getHTML();
            const text = editor.getText();
            onChange({ html, text });
        },
        editorProps: {
            attributes: {
                class: 'prose prose-sm max-w-none focus:outline-none p-4 min-h-[200px]',
                placeholder: placeholder,
            },
        },
        autofocus: autoFocus,
    });

    // Handle AI prompt submission
    const handleAIPromptSubmit = async (prompt: string) => {
        if (!editor) return;

        setIsAILoading(true);
        setAIError(null);

        try {
            // Get current note context for better AI responses
            const currentContent = editor.getText();

            const aiResponse = await notesAIService.generateContent({
                prompt,
                noteContext: currentContent.length > 0 ? currentContent : undefined,
            });

            // Sanitize and insert AI response at current cursor position
            const sanitizedHTML = notesAIService.sanitizeHTMLForTipTap(aiResponse);

            // Insert the AI-generated content
            editor.chain().focus().insertContent(sanitizedHTML).run();

            setShowAIPrompt(false);
        } catch (error) {
            console.error('AI generation failed:', error);
            setAIError(error instanceof Error ? error.message : 'AI generation failed');
        } finally {
            setIsAILoading(false);
        }
    };

    const handleAIPromptCancel = () => {
        setShowAIPrompt(false);
        setAIError(null);
        if (editor) {
            editor.chain().focus().run();
        }
    };

    if (editor && typeof content === 'string') {
        const current = editor.getHTML();
        if (content !== current) {
            editor.commands.setContent(content || '<p></p>', { emitUpdate: false });
        }
    }

    if (!editor) {
        return null;
    }

    return (
        <div className="w-full h-full max-h-full flex flex-col">
            {/* Toolbar */}
            <div className="border-b border-border p-2 flex flex-wrap gap-1 bg-background">
                <Button
                    variant={editor.isActive('bold') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleBold().run()}
                >
                    <Bold className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('italic') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                >
                    <Italic className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('strike') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                >
                    <Strikethrough className="h-4 w-4" />
                </Button>

                <div className="w-px h-6 bg-border mx-1" />

                <Button
                    variant={editor.isActive('underline') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                >
                    <UnderlineIcon className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('heading', { level: 1 }) ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                >
                    <Heading1 className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('heading', { level: 2 }) ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                >
                    <Heading2 className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('paragraph') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().setParagraph().run()}
                >
                    <Pilcrow className="h-4 w-4" />
                </Button>

                <div className="w-px h-6 bg-border mx-1" />

                <Button
                    variant={editor.isActive('bulletList') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                >
                    <List className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('orderedList') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                >
                    <ListOrdered className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('taskList') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleTaskList().run()}
                >
                    <CheckSquare className="h-4 w-4" />
                </Button>

                <div className="w-px h-6 bg-border mx-1" />

                <Button
                    variant={editor.isActive({ textAlign: 'left' }) ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().setTextAlign('left').run()}
                >
                    <AlignLeft className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive({ textAlign: 'center' }) ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().setTextAlign('center').run()}
                >
                    <AlignCenter className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive({ textAlign: 'right' }) ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().setTextAlign('right').run()}
                >
                    <AlignRight className="h-4 w-4" />
                </Button>

                <div className="w-px h-6 bg-border mx-1" />

                <Button
                    variant={editor.isActive('blockquote') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleBlockquote().run()}
                >
                    <Quote className="h-4 w-4" />
                </Button>

                <Button
                    variant={editor.isActive('highlight') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleHighlight().run()}
                >
                    <HighlightIcon className="h-4 w-4" />
                </Button>

                <div className="w-px h-6 bg-border mx-1" />

                <Button
                    variant={editor.isActive('codeBlock') ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                >
                    <Code className="h-4 w-4" />
                </Button>

                <Button
                    variant={'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().setHorizontalRule().run()}
                >
                    <Minus className="h-4 w-4" />
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().chain().focus().undo().run()}
                >
                    <Undo2 className="h-4 w-4" />
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().chain().focus().redo().run()}
                >
                    <Redo2 className="h-4 w-4" />
                </Button>

                <div className="w-px h-6 bg-border mx-1" />

                <Button
                    variant={'ghost'}
                    size="sm"
                    onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
                >
                    Clear
                </Button>
            </div>
            <div className="flex items-center justify-between px-2 py-1">
                <p className="text-xs text-muted-foreground">Ai powered notes</p>
                <div className="flex items-center gap-2">
                    {showAIPrompt && (
                        <div className="text-xs text-primary font-medium animate-pulse">
                            <Sparkles /> AI Assistant Active
                        </div>
                    )}
                    {!showAIPrompt ? (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => {
                                setShowAIPrompt(true);
                            }}
                        >
                            <Sparkles /> AI
                        </Button>
                    ) : (
                        <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={handleAIPromptCancel}
                        >
                            Close
                        </Button>
                    )}
                </div>
            </div>

            {/* Error Display */}
            {aiError && (
                <div className="mx-2 mb-2 p-2 bg-destructive/10 border border-destructive/20 rounded text-xs text-destructive">
                    {aiError}
                </div>
            )}

            {/* Editor Content */}
            <div className="flex-1 min-h-0 overflow-auto">
                <EditorContent
                    editor={editor}
                    className="tiptap w-full focus:outline-none border-none"
                />
            </div>

            {/* AI Prompt Input Modal */}
            <AIPromptInput
                isVisible={showAIPrompt}
                onSubmit={handleAIPromptSubmit}
                onCancel={handleAIPromptCancel}
                isLoading={isAILoading}
            />
        </div>
    );
};
