import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "./ThemeToggle"
import { Button } from "./ui/button"
import { MessageCircle } from "lucide-react"
import { useChatStore } from "./chat/store"
import { useLocation } from "react-router"
import { IconReload } from "@tabler/icons-react"
import { useHotkeys } from "react-hotkeys-hook"

export function SiteHeader() {
  const { pathname } = useLocation()
  const { isOpen, isFullscreen, toggleChat } = useChatStore()

  useHotkeys("mod+e", () => {
    toggleChat()
  }, [])

  return (
    <header className="flex fix h-(--header-height) shrink-0 items-center gap-2 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4"
        />
        <h1 className="text-base font-medium">{pathname.split("/").pop()}</h1>
        <div className="w-full h-full grid place-items-center">

        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleChat}
            disabled={isFullscreen}
            className={isOpen ? "bg-accent" : ""}
          >
            <MessageCircle className="h-4 w-4" />
          </Button>
          <ThemeToggle />
          <Button variant="ghost" size="icon" onClick={() => {
            window.location.reload()
          }}>
            <IconReload className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  )
}
