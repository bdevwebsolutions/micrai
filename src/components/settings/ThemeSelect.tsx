import { ThemeName, useTheme } from "@/providers/theme-provider"
import { getAllThemesSorted, getThemeDisplayName } from "@/themes/themes-config"
import { Select, SelectTrigger, SelectContent, SelectItem } from "../ui/select"
import { Button } from "../ui/button"
import { useCallback } from "react"

export const ThemeSelect = () => {
    const { themeName, setThemeName, mode, setMode } = useTheme()

    // Get all themes sorted alphabetically
    const sortedThemes = getAllThemesSorted()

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
                    <SelectTrigger className="w-full">{getThemeDisplayName(themeName)}</SelectTrigger>
                    <SelectContent>
                        {sortedThemes.map(theme => (
                            <SelectItem key={theme.value} value={theme.value}>
                                {theme.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button onClick={handleModeToggle} className="min-w-32">
                    {mode === "light" ? "Dark" : "Light"}
                </Button>
            </div>
        </div>
    )
}