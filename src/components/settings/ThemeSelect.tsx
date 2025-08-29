import { ThemeName, useTheme } from "@/providers/theme-provider"
import { Select, SelectTrigger, SelectContent, SelectItem } from "../ui/select"
import { Button } from "../ui/button"
import { useCallback } from "react"

export const ThemeSelect = () => {
    const { themeName, setThemeName, mode, setMode } = useTheme()

    // Map theme values to display names
    const themeDisplayNames: Record<ThemeName, string> = {
        "default": "Default",
        "bold-tech": "Bold Tech",
        "perpetuity": "Perpetuity",
        "neo-brutalism": "Neo Brutalism",
        "vitage-paper": "Vitage Paper",
        "cyberpunk": "Cyberpunk",
        "darkmatter": "Darkmatter",
        "vercel": "Vercel",
        "amber-minimal": "Amber Minimal",
        "amethyst-haze": "Amethyst Haze",
        "claude": "Claude",
        "mono": "Mono"
    }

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
                    <SelectTrigger className="w-full">{themeDisplayNames[themeName]}</SelectTrigger>
                    <SelectContent>
                        <SelectItem value="default">Default</SelectItem>
                        <SelectItem value="bold-tech">Bold Tech</SelectItem>
                        <SelectItem value="perpetuity">Perpetuity</SelectItem>
                        <SelectItem value="neo-brutalism">Neo Brutalism</SelectItem>
                        <SelectItem value="vitage-paper">Vitage Paper</SelectItem>
                        <SelectItem value="cyberpunk">Cyberpunk</SelectItem>
                        <SelectItem value="darkmatter">Darkmatter</SelectItem>
                        <SelectItem value="vercel">Vercel</SelectItem>
                        <SelectItem value="amber-minimal">Amber Minimal</SelectItem>
                        <SelectItem value="amethyst-haze">Amethyst Haze</SelectItem>
                        <SelectItem value="claude">Claude</SelectItem>
                        <SelectItem value="mono">Mono</SelectItem>
                    </SelectContent>
                </Select>
                <Button onClick={handleModeToggle} className="min-w-32">
                    {mode === "light" ? "Dark" : "Light"}
                </Button>
            </div>
        </div>
    )
}