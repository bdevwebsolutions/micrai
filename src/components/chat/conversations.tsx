import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowLeft, Plus, MessageCircle, Trash2, Edit2, Search } from "lucide-react";
import { useChatStore } from "./store";
import {
    getAllConversations,
    createConversation,
    deleteConversation,
    updateConversation,
    type ConversationResponse
} from "./bindings";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";

export const ConversationsList = () => {
    const {
        conversations,
        currentConversationId,
        setConversations,
        addConversation,
        removeConversation,
        updateConversation: updateConversationInStore,
        setCurrentConversation,
        closeConversations,
        setLoading
    } = useChatStore();

    const [searchQuery, setSearchQuery] = useState("");
    const [editingConversation, setEditingConversation] = useState<ConversationResponse | null>(null);
    const [editTitle, setEditTitle] = useState("");
    const [isCreating, setIsCreating] = useState(false);

    // Load conversations on mount
    useEffect(() => {
        const loadConversations = async () => {
            try {
                setLoading(true);
                const allConversations = await getAllConversations();
                setConversations(allConversations);
            } catch (error) {
                console.error("Failed to load conversations:", error);
            } finally {
                setLoading(false);
            }
        };

        loadConversations();
    }, [setConversations, setLoading]);

    // Filter conversations based on search
    const filteredConversations = conversations.filter(conv =>
        conv.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreateConversation = async () => {
        try {
            setIsCreating(true);
            const newConversation = await createConversation({
                title: "New Conversation"
            });

            const conversationResponse: ConversationResponse = {
                id: newConversation.id,
                title: newConversation.title,
                created_at: newConversation.created_at,
                updated_at: newConversation.updated_at,
                message_count: 0,
                last_message_at: undefined,
            };

            addConversation(conversationResponse);
            setCurrentConversation(newConversation.id);
        } catch (error) {
            console.error("Failed to create conversation:", error);
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteConversation = async (conversationId: string) => {
        try {
            await deleteConversation(conversationId);
            removeConversation(conversationId);
        } catch (error) {
            console.error("Failed to delete conversation:", error);
        }
    };

    const handleUpdateConversation = async () => {
        if (!editingConversation || !editTitle.trim()) return;

        try {
            const updated = await updateConversation({
                id: editingConversation.id,
                title: editTitle.trim()
            });

            if (updated) {
                updateConversationInStore(editingConversation.id, {
                    title: updated.title,
                    updated_at: updated.updated_at
                });
            }

            setEditingConversation(null);
            setEditTitle("");
        } catch (error) {
            console.error("Failed to update conversation:", error);
        }
    };

    const startEditing = (conversation: ConversationResponse) => {
        setEditingConversation(conversation);
        setEditTitle(conversation.title);
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 1) return "Today";
        if (diffDays === 2) return "Yesterday";
        if (diffDays <= 7) return `${diffDays - 1} days ago`;
        return date.toLocaleDateString();
    };

    return (
        <div className="border-l border-border h-full flex flex-col bg-background">
            {/* Header */}
            <div className="flex items-center gap-3 p-4 border-b border-border">
                <Button
                    variant="ghost"
                    size="sm"
                    onClick={closeConversations}
                >
                    <ArrowLeft className="h-4 w-4" />
                </Button>
                <h3 className="font-semibold">Conversations</h3>
            </div>

            {/* Search and New Conversation */}
            <div className="p-4 space-y-3 border-b border-border">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                        placeholder="Search conversations..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                    />
                </div>
                <Button
                    onClick={handleCreateConversation}
                    disabled={isCreating}
                    className="w-full"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    {isCreating ? "Creating..." : "New Conversation"}
                </Button>
            </div>

            {/* Conversations List */}
            <ScrollArea className="flex-1">
                <div className="p-2">
                    {filteredConversations.length === 0 ? (
                        <div className="text-center text-muted-foreground py-8">
                            {searchQuery ? (
                                <>
                                    <p className="text-sm">No conversations found</p>
                                    <p className="text-xs">Try a different search term</p>
                                </>
                            ) : (
                                <>
                                    <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                    <p className="text-sm">No conversations yet</p>
                                    <p className="text-xs">Create your first conversation to get started</p>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {filteredConversations.map((conversation) => (
                                <div
                                    key={conversation.id}
                                    className={`group relative p-3 rounded-lg cursor-pointer transition-colors hover:bg-muted ${currentConversationId === conversation.id
                                        ? 'bg-primary/10 border border-primary/20'
                                        : ''
                                        }`}
                                    onClick={() => setCurrentConversation(conversation.id)}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <h4 className="font-medium text-sm truncate">
                                                {conversation.title}
                                            </h4>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-xs text-muted-foreground">
                                                    {conversation.message_count} messages
                                                </span>
                                                <span className="text-xs text-muted-foreground">•</span>
                                                <span className="text-xs text-muted-foreground">
                                                    {formatDate(conversation.last_message_at || conversation.updated_at)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Action buttons */}
                                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <Dialog
                                                open={editingConversation?.id === conversation.id}
                                                onOpenChange={(open) => {
                                                    if (!open) {
                                                        setEditingConversation(null);
                                                        setEditTitle("");
                                                    }
                                                }}
                                            >
                                                <DialogTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 w-6 p-0"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            startEditing(conversation);
                                                        }}
                                                    >
                                                        <Edit2 className="h-3 w-3" />
                                                    </Button>
                                                </DialogTrigger>
                                                <DialogContent>
                                                    <DialogHeader>
                                                        <DialogTitle>Edit Conversation</DialogTitle>
                                                    </DialogHeader>
                                                    <div className="space-y-4">
                                                        <Input
                                                            value={editTitle}
                                                            onChange={(e) => setEditTitle(e.target.value)}
                                                            placeholder="Conversation title"
                                                            onKeyPress={(e) => {
                                                                if (e.key === 'Enter') {
                                                                    handleUpdateConversation();
                                                                }
                                                            }}
                                                        />
                                                        <div className="flex justify-end gap-2">
                                                            <Button
                                                                variant="outline"
                                                                onClick={() => {
                                                                    setEditingConversation(null);
                                                                    setEditTitle("");
                                                                }}
                                                            >
                                                                Cancel
                                                            </Button>
                                                            <Button onClick={handleUpdateConversation}>
                                                                Save
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </DialogContent>
                                            </Dialog>

                                            <AlertDialog>
                                                <AlertDialogTrigger asChild>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </AlertDialogTrigger>
                                                <AlertDialogContent>
                                                    <AlertDialogHeader>
                                                        <AlertDialogTitle>Delete Conversation</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            Are you sure you want to delete "{conversation.title}"?
                                                            This action cannot be undone and all messages will be lost.
                                                        </AlertDialogDescription>
                                                    </AlertDialogHeader>
                                                    <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction
                                                            onClick={() => handleDeleteConversation(conversation.id)}
                                                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                        >
                                                            Delete
                                                        </AlertDialogAction>
                                                    </AlertDialogFooter>
                                                </AlertDialogContent>
                                            </AlertDialog>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </ScrollArea>
        </div>
    );
};
