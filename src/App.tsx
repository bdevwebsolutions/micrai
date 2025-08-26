import { Outlet } from "react-router";
import "./App.css";
import { AppSidebar } from "./components/app-sidebar";
import { SiteHeader } from "./components/site-header";
import { SidebarProvider, SidebarInset } from "./components/ui/sidebar";
import { Chat } from "./components/chat/chat";
import { useChatStore } from "./components/chat/store";

function App() {
  const { isOpen, isFullscreen } = useChatStore();

  return (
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
        <div className={`grid h-full ${isOpen && !isFullscreen ? 'grid-cols-[1fr_400px]' : 'grid-cols-1'} transition-all duration-300`}>
          <div className="overflow-hidden border-b">
            <Outlet />
          </div>
          {isOpen && !isFullscreen && <Chat />}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default App;
