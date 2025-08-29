


import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, X, AlertCircle, Settings, MessageSquare, Copy, Check } from "lucide-react";
import { useChatStore } from "./store";
import { openaiService, type ChatMessage } from "./openai";
import { ChatSettings } from "./settings";
import { ConversationsList } from "./conversations";
import {
    createMessage,
    getConversationMessages,
    createConversation,
} from "./bindings";

interface Message {
    id: string;
    content: string;
    role: 'user' | 'assistant';
    timestamp: Date;
}

export const Chat = () => {
    const {
        closeChat,
        showSettings,
        showConversations,
        toggleSettings,
        toggleConversations,
        settings,
        currentConversationId,
        currentMessages,
        setCurrentMessages,
        addMessage: addMessageToStore,
        addConversation,
        setCurrentConversation,
        isFullscreen
    } = useChatStore();
    const [inputValue, setInputValue] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
    const scrollAreaRef = useRef<HTMLDivElement>(null);

    // Convert DB messages to UI messages
    const messages: Message[] = currentMessages.map(msg => ({
        id: msg.id,
        content: msg.content,
        role: msg.role as 'user' | 'assistant',
        timestamp: new Date(msg.created_at)
    }));

    // Load conversation messages when conversation changes
    useEffect(() => {
        const loadMessages = async () => {
            if (currentConversationId) {
                try {
                    const dbMessages = await getConversationMessages(currentConversationId);
                    setCurrentMessages(dbMessages);
                } catch (error) {
                    console.error("Failed to load messages:", error);
                }
            } else {
                setCurrentMessages([]);
            }
        };

        loadMessages();
    }, [currentConversationId, setCurrentMessages]);

    // Auto-scroll to bottom when new messages are added
    useEffect(() => {
        if (scrollAreaRef.current) {
            const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (scrollContainer) {
                scrollContainer.scrollTop = scrollContainer.scrollHeight;
            }
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputValue.trim() || isLoading) return;

        // Ensure we have a conversation
        let conversationId = currentConversationId;
        if (!conversationId) {
            try {
                const newConversation = await createConversation({
                    title: inputValue.slice(0, 50) + (inputValue.length > 50 ? "..." : "")
                });
                conversationId = newConversation.id;

                const conversationResponse = {
                    id: newConversation.id,
                    title: newConversation.title,
                    created_at: newConversation.created_at,
                    updated_at: newConversation.updated_at,
                    message_count: 0,
                    last_message_at: undefined,
                };

                addConversation(conversationResponse);
                setCurrentConversation(conversationId);
            } catch (error) {
                console.error("Failed to create conversation:", error);
                setError("Failed to create conversation");
                return;
            }
        }

        const currentInput = inputValue;
        setInputValue("");
        setIsLoading(true);
        setError(null);

        try {
            // Save user message to database
            const userDBMessage = await createMessage({
                conversation_id: conversationId,
                role: 'user',
                content: currentInput
            });
            addMessageToStore(userDBMessage);

            // Convert messages to OpenAI format
            const chatMessages: ChatMessage[] = [
                {
                    role: 'system',
                    content: 'You are a helpful AI assistant. Be concise and helpful in your responses.'
                },
                ...messages.map(msg => ({
                    role: msg.role as 'user' | 'assistant',
                    content: msg.content
                })),
                {
                    role: 'user',
                    content: currentInput
                }
            ];

            // Get AI response using current settings
            const response = await openaiService.sendMessage(chatMessages, settings);

            // Save assistant message to database
            const assistantDBMessage = await createMessage({
                conversation_id: conversationId,
                role: 'assistant',
                content: response
            });
            addMessageToStore(assistantDBMessage);

        } catch (error) {
            console.error('Chat error:', error);
            setError(error instanceof Error ? error.message : 'An unexpected error occurred');

            // Add error message to database and store
            if (conversationId) {
                try {
                    const errorDBMessage = await createMessage({
                        conversation_id: conversationId,
                        role: 'assistant',
                        content: `Error: ${error instanceof Error ? error.message : 'Failed to get AI response'}`
                    });
                    addMessageToStore(errorDBMessage);
                } catch (dbError) {
                    console.error('Failed to save error message:', dbError);
                }
            }
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    if (showSettings) {
        return <ChatSettings />;
    }

    if (showConversations) {
        return <ConversationsList />;
    }

    return (
        <div className={`${!isFullscreen ? "border-l" : ""} border-border h-full max-h-full flex flex-col bg-background`}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border shrink-0">
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleSettings}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <Settings className="h-4 w-4" />
                    </Button>
                    <h3 className="font-semibold">Muselet chat</h3>
                </div>
                <Button variant="ghost" size="sm" onClick={closeChat}>
                    <X className="h-4 w-4" />
                </Button>
            </div>

            {/* Error Display */}
            {error && (
                <div className="mx-4 mt-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 shrink-0">
                    <AlertCircle className="h-4 w-4 text-destructive" />
                    <p className="text-sm text-destructive">{error}</p>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setError(null)}
                        className="ml-auto h-6 w-6 p-0"
                    >
                        <X className="h-3 w-3" />
                    </Button>
                </div>
            )}

            {/* Messages (scrollable area) */}
            <ScrollArea ref={scrollAreaRef} className="flex-1 min-h-0">
                <div className="space-y-4 p-4">
                    {messages.length === 0 && (
                        <div className="text-center text-muted-foreground py-8">
                            <p className="text-sm">Start a conversation with the AI assistant</p>
                        </div>
                    )}

                    {messages.map((message) => (
                        <div
                            key={message.id}
                            className={`flex group ${message.role === "user" ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-[80%] rounded-lg p-3 ${message.role === "user"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                    }`}
                            >
                                <div className="flex justify-between items-start gap-2">
                                    <div className="flex-1">
                                        <p className="text-sm">{message.content}</p>
                                        <p className="text-xs opacity-70 mt-1">
                                            {message.timestamp.toLocaleTimeString()}
                                        </p>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className={`h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity ${message.role === "user"
                                            ? "text-primary-foreground hover:text-primary-foreground"
                                            : "text-muted-foreground hover:text-foreground"
                                            }`}
                                        onClick={() => {
                                            navigator.clipboard.writeText(message.content);
                                            setCopiedMessageId(message.id);
                                            setTimeout(() => setCopiedMessageId(null), 2000);
                                        }}
                                    >
                                        {copiedMessageId === message.id ? (
                                            <Check className="h-3 w-3" />
                                        ) : (
                                            <Copy className="h-3 w-3" />
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}

                    {isLoading && (
                        <div className="flex justify-start">
                            <div className="bg-muted rounded-lg p-3">
                                <div className="flex items-center space-x-2">
                                    <div className="animate-pulse flex space-x-1">
                                        <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                                        <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                                        <div className="w-2 h-2 bg-muted-foreground rounded-full"></div>
                                    </div>
                                    <span className="text-xs text-muted-foreground">AI is typing...</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </ScrollArea>

            {/* Input */}
            <div className="p-4 border-t border-border shrink-0">
                <div className="flex items-center gap-2 mb-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={toggleConversations}
                        className="text-muted-foreground hover:text-foreground"
                    >
                        <MessageSquare className="h-4 w-4 mr-1" />
                        Conversations
                    </Button>
                </div>
                <div className="flex gap-2">
                    <Input
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="Type your message..."
                        disabled={isLoading}
                        className="flex-1"
                    />
                    <Button
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isLoading}
                        size="sm"
                    >
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );


};
