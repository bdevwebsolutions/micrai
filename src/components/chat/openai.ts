import OpenAI from 'openai';

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: import.meta.env.VITE_OPENAI_KEY,
    dangerouslyAllowBrowser: true, // Note: In production, API calls should go through your backend
});

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export class OpenAIService {
    private static instance: OpenAIService;
    
    private constructor() {}
    
    public static getInstance(): OpenAIService {
        if (!OpenAIService.instance) {
            OpenAIService.instance = new OpenAIService();
        }
        return OpenAIService.instance;
    }

    async sendMessage(messages: ChatMessage[], settings?: { model: string; maxTokens: number; temperature: number }): Promise<string> {
        try {
            if (!import.meta.env.VITE_OPENAI_KEY) {
                throw new Error('OpenAI API key not found. Please set VITE_OPENAI_KEY in your environment variables.');
            }

            const response = await openai.chat.completions.create({
                model: settings?.model || 'gpt-4o-mini',
                messages: messages,
                max_tokens: settings?.maxTokens || 1000,
                temperature: settings?.temperature || 0.7,
            });

            const content = response.choices[0]?.message?.content;
            if (!content) {
                throw new Error('No response content received from OpenAI');
            }

            return content;
        } catch (error) {
            console.error('OpenAI API Error:', error);
            
            if (error instanceof Error) {
                if (error.message.includes('API key')) {
                    throw new Error('Invalid API key. Please check your VITE_OPENAI_KEY environment variable.');
                } else if (error.message.includes('quota')) {
                    throw new Error('OpenAI quota exceeded. Please check your billing.');
                } else if (error.message.includes('rate limit')) {
                    throw new Error('Rate limit exceeded. Please try again in a moment.');
                }
            }
            
            throw new Error('Failed to get response from AI. Please try again.');
        }
    }

    async sendMessageStream(messages: ChatMessage[], onChunk: (chunk: string) => void, settings?: { model: string; maxTokens: number; temperature: number }): Promise<void> {
        try {
            if (!import.meta.env.VITE_OPENAI_KEY) {
                throw new Error('OpenAI API key not found. Please set VITE_OPENAI_KEY in your environment variables.');
            }

            const stream = await openai.chat.completions.create({
                model: settings?.model || 'gpt-4o-mini',
                messages: messages,
                max_tokens: settings?.maxTokens || 1000,
                temperature: settings?.temperature || 0.7,
                stream: true,
            });

            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content;
                if (content) {
                    onChunk(content);
                }
            }
        } catch (error) {
            console.error('OpenAI Streaming Error:', error);
            throw new Error('Failed to stream response from AI. Please try again.');
        }
    }
}

export const openaiService = OpenAIService.getInstance();
