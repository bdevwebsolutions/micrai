import { useEffect } from "react";
import { Chat as ChatComponent } from "@/components/chat/chat";
import { useChatStore } from "@/components/chat/store";

export const Chat = () => {
    const { setFullscreen } = useChatStore();

    useEffect(() => {
        // Enable fullscreen mode when component mounts
        setFullscreen(true);

        // Disable fullscreen mode when component unmounts
        return () => {
            setFullscreen(false);
        };
    }, [setFullscreen]);

    return (
        <div className="h-full w-full">
            <ChatComponent />
        </div>
    );
};
