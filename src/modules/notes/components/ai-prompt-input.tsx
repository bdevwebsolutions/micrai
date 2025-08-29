import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Sparkles, X } from 'lucide-react';

interface AIPromptInputProps {
    isVisible: boolean;
    onSubmit: (prompt: string) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
}

export const AIPromptInput = ({
    isVisible,
    onSubmit,
    onCancel,
    isLoading = false
}: AIPromptInputProps) => {
    const [prompt, setPrompt] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    // Focus input when visible
    useEffect(() => {
        if (isVisible && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isVisible]);

    // Reset prompt when hidden
    useEffect(() => {
        if (!isVisible) {
            setPrompt('');
        }
    }, [isVisible]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!prompt.trim() || isLoading) return;

        try {
            await onSubmit(prompt.trim());
            setPrompt('');
        } catch (error) {
            console.error('AI prompt submission failed:', error);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Escape') {
            onCancel();
        }
    };

    if (!isVisible) return null;

    return (
        <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-background border border-border rounded-lg shadow-lg w-full max-w-md">
                <div className="flex items-center gap-2 p-3 border-b border-border">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">AI Assistant</span>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="ml-auto h-6 w-6 p-0"
                        onClick={onCancel}
                        disabled={isLoading}
                    >
                        <X className="h-3 w-3" />
                    </Button>
                </div>

                <form onSubmit={handleSubmit} className="p-3">
                    <div className="space-y-3">
                        <Input
                            ref={inputRef}
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="Ask AI to help with your note..."
                            disabled={isLoading}
                            className="w-full"
                        />

                        <div className="flex justify-end gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={onCancel}
                                disabled={isLoading}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={!prompt.trim() || isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="h-3 w-3 mr-1" />
                                        Generate
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </form>

                <div className="px-3 pb-3">
                    <p className="text-xs text-muted-foreground">
                        Tip: Be specific about what you want. AI will generate content formatted for your note. The assistant is also aware of the current note content.
                    </p>
                </div>
            </div>
        </div>
    );
};
