import { ThemeName, useTheme } from "@/providers/theme-provider"
import { Select, SelectTrigger, SelectContent, SelectItem } from "../ui/select"
import { Button } from "../ui/button"
import { useCallback } from "react"

export const ThemeSelect = () => {
    const { themeName, setThemeName, mode, setMode } = useTheme()

    const handleThemeChange = useCallback((val: string) => {
        setThemeName(val as ThemeName)
    }, [setThemeName])

    const handleModeToggle = useCallback(() => {
        const newMode = mode === "light" ? "dark" : "light"
        setMode(newMode)
    }, [mode, setMode])

    return (
        <div className="flex flex-col gap-2">
            <p>Theme</p>
            <div className="flex flex-row gap-2">
                <Select onValueChange={handleThemeChange} value={themeName}>
                    <SelectTrigger className="w-full">{themeName}</SelectTrigger>
                    <SelectContent>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="bold-tech">Bold Tech</SelectItem>
                        <SelectItem value="perpetuity">Perpetuity</SelectItem>
                        <SelectItem value="neo-brutalism">Neo Brutalism</SelectItem>
                        <SelectItem value="vitage-paper">Vitage Paper</SelectItem>
                        <SelectItem value="cyberpunk">Cyberpunk</SelectItem>
                        <SelectItem value="darkmatter">Darkmatter</SelectItem>
                        <SelectItem value="vercel">Vercel</SelectItem>
                    </SelectContent>
                </Select>
                <Button onClick={handleModeToggle} className="min-w-32">
                    {mode === "light" ? "Dark" : "Light"}
                </Button>
            </div>
        </div>
    )
}