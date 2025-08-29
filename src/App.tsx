import { Outlet } from "react-router";
import "./App.css";
import { AppSidebar } from "./components/app-sidebar";
import { SiteHeader } from "./components/site-header";
import { SidebarProvider, SidebarInset } from "./components/ui/sidebar";
import { Chat } from "./components/chat/chat";
import { useChatStore } from "./components/chat/store";

import { getCurrentWindow } from '@tauri-apps/api/window';
import { useEffect } from "react";

function App() {
  const { isOpen, isFullscreen } = useChatStore();

  useEffect(() => {
    getCurrentWindow().setFullscreen(true);
  }, []);

  return (
    <div>
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar />
        <SidebarInset>
          <SiteHeader />
          <div className={`grid h-[calc(100vh-var(--header-height))] ${isOpen && !isFullscreen ? 'grid-cols-[1fr_400px]' : 'grid-cols-1'} transition-all duration-300 border-b border-border`}>
            <div className="h-full overflow-hidden">
              <Outlet />
            </div>
            {isOpen && !isFullscreen && (
              <div className="h-full overflow-hidden">
                <Chat />
              </div>
            )}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}

export default App;

