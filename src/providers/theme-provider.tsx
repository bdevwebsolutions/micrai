import { createContext, useContext, useEffect, useState, useCallback } from "react"
import "../themes/default.css"
import "../themes/bold-tech.css"
import "../themes/perpetuity.css"
import "../themes/neo-brutalism.css"
import "../themes/vitage-paper.css"
export type ThemeName = "default" | "bold-tech" | "perpetuity" | "neo-brutalism" | "vitage-paper"
export type ThemeMode = "light" | "dark"

type ThemeProviderProps = {
  children: React.ReactNode
  // Back-compat: maps to initial name/mode
  defaultTheme?: "light" | "dark" | "bold-tech" | "perpetuity" | "neo-brutalism" | "vitage-paper"
  storageKey?: string
}

type ThemeProviderState = {
  themeName: ThemeName
  setThemeName: (name: ThemeName) => void
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
}

const initialState: ThemeProviderState = {
  themeName: "default",
  setThemeName: () => null,
  mode: "light",
  setMode: () => null,
}

const ThemeProviderContext = createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultTheme = "light",
  storageKey = "vite-ui-theme",
  ...props
}: ThemeProviderProps) {
  const nameKey = `${storageKey}-name`
  const modeKey = `${storageKey}-mode`

  const [themeName, setThemeName] = useState<ThemeName>(() => {
    const saved = localStorage.getItem(nameKey) as ThemeName | null
    if (saved) return saved
    if (defaultTheme === "bold-tech" || defaultTheme === "perpetuity" || defaultTheme === "neo-brutalism" || defaultTheme === "vitage-paper") return defaultTheme
    return "default"
  })

  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(modeKey) as ThemeMode | null
    if (saved) return saved
    return defaultTheme === "dark" ? "dark" : "light"
  })

  useEffect(() => {
    const root = window.document.documentElement

    // Use requestAnimationFrame to ensure DOM updates happen after state settles
    const updateClasses = () => {
      // Remove all possible theme classes
      root.classList.remove("dark", "default", "bold-tech", "perpetuity", "neo-brutalism", "vitage-paper")

      // Always apply the theme class
      root.classList.add(themeName)

      // Apply dark mode if needed
      if (mode === "dark") {
        root.classList.add("dark")
      }
    }

    requestAnimationFrame(updateClasses)
  }, [themeName, mode])

  const setThemeNameWithStorage = useCallback((name: ThemeName) => {
    try {
      localStorage.setItem(nameKey, name)
      setThemeName(name)
    } catch (error) {
      console.warn('Failed to save theme name to localStorage:', error)
      setThemeName(name)
    }
  }, [nameKey])

  const setModeWithStorage = useCallback((nextMode: ThemeMode) => {
    try {
      localStorage.setItem(modeKey, nextMode)
      setMode(nextMode)
    } catch (error) {
      console.warn('Failed to save theme mode to localStorage:', error)
      setMode(nextMode)
    }
  }, [modeKey])

  const value = {
    themeName,
    setThemeName: setThemeNameWithStorage,
    mode,
    setMode: setModeWithStorage,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext)
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")
  return context
}