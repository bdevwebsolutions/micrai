import OpenAI from 'openai';
import { useChatStore } from '@/components/chat/store';
import { getContextualPrompt } from '@/prompts';

// Initialize OpenAI client (same as chat module)
const openai = new OpenAI({
    apiKey: import.meta.env.VITE_OPENAI_KEY,
    dangerouslyAllowBrowser: true, // Note: In production, API calls should go through your backend
});

export interface NotesAIRequest {
    prompt: string;
    noteContext?: string;
}

export class NotesAIService {
    private static instance: NotesAIService;
    
    private constructor() {}
    
    public static getInstance(): NotesAIService {
        if (!NotesAIService.instance) {
            NotesAIService.instance = new NotesAIService();
        }
        return NotesAIService.instance;
    }

    async generateContent(request: NotesAIRequest): Promise<string> {
        try {
            if (!import.meta.env.VITE_OPENAI_KEY) {
                throw new Error('OpenAI API key not found. Please set VITE_OPENAI_KEY in your environment variables.');
            }

            // Get current chat settings for consistency
            const chatSettings = useChatStore.getState().settings;

            // Create contextual prompt for note assistance
            const systemPrompt = getContextualPrompt(request.prompt, request.noteContext);

            const response = await openai.chat.completions.create({
                model: chatSettings.model,
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    }
                ],
                max_tokens: Math.min(chatSettings.maxTokens, 2000), // Cap for notes to prevent overly long responses
                temperature: Math.max(0.3, chatSettings.temperature * 0.8), // Slightly more focused for note content
            });

            const content = response.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No response content received from AI');
            }

            return content.trim();
        } catch (error) {
            console.error('Notes AI Error:', error);
            
            if (error instanceof Error) {
                if (error.message.includes('API key')) {
                    throw new Error('Invalid API key. Please check your VITE_OPENAI_KEY environment variable.');
                } else if (error.message.includes('quota')) {
                    throw new Error('OpenAI quota exceeded. Please check your billing.');
                } else if (error.message.includes('rate limit')) {
                    throw new Error('Rate limit exceeded. Please try again in a moment.');
                }
            }
            
            throw new Error('Failed to generate AI content. Please try again.');
        }
    }

    async generateContentStream(
        request: NotesAIRequest, 
        onChunk: (chunk: string) => void
    ): Promise<void> {
        try {
            if (!import.meta.env.VITE_OPENAI_KEY) {
                throw new Error('OpenAI API key not found. Please set VITE_OPENAI_KEY in your environment variables.');
            }

            // Get current chat settings for consistency
            const chatSettings = useChatStore.getState().settings;

            // Create contextual prompt for note assistance
            const systemPrompt = getContextualPrompt(request.prompt, request.noteContext);

            const stream = await openai.chat.completions.create({
                model: chatSettings.model,
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    }
                ],
                max_tokens: Math.min(chatSettings.maxTokens, 2000),
                temperature: Math.max(0.3, chatSettings.temperature * 0.8),
                stream: true,
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content;
                if (content) {
                    onChunk(content);
                }
            }
        } catch (error) {
            console.error('Notes AI Streaming Error:', error);
            throw new Error('Failed to stream AI content. Please try again.');
        }
    }

    // Utility method to clean and validate HTML for TipTap
    sanitizeHTMLForTipTap(html: string): string {
        // Basic cleanup - remove any potential script tags or dangerous content
        const cleaned = html
            .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
            .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
            .replace(/on\w+="[^"]*"/gi, '') // Remove event handlers
            .trim();

        // Ensure we have valid content
        if (!cleaned || cleaned === '<p></p>') {
            return '<p>AI generated empty content. Please try a different prompt.</p>';
        }

        return cleaned;
    }
}

export const notesAIService = NotesAIService.getInstance();
