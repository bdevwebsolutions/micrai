import { Moon, Sun } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useTheme } from "@/providers/theme-provider"
import { useCallback } from "react"

export function ThemeToggle() {
    const { mode, setMode } = useTheme()

    const toggle = useCallback(() => {
        const newMode = mode === "light" ? "dark" : "light"
        setMode(newMode)
    }, [mode, setMode])

    return (
        <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            className="h-9 w-9"
        >
            {mode === "light" ? (
                <Sun className="h-4 w-4" />
            ) : (
                <Moon className="h-4 w-4" />
            )}
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}


