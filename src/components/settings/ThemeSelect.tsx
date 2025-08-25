import { ThemeName, useTheme } from "@/providers/theme-provider"
import { Select, SelectTrigger, SelectContent, SelectItem } from "../ui/select"


export const ThemeSelect = () => {
    const { themeName, setThemeName } = useTheme()

    return (
        <Select onValueChange={(val) => setThemeName(val as ThemeName)} value={themeName}>
            <SelectTrigger className="w-full">theme</SelectTrigger>
            <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="bold-tech">Bold Tech</SelectItem>
                <SelectItem value="perpetuity">Perpetuity</SelectItem>
                <SelectItem value="neo-brutalism">Neo Brutalism</SelectItem>
            </SelectContent>
        </Select>
    )
}