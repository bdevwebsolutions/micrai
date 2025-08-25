import { createContext, useContext, useEffect, useState } from "react"
import "../themes/default.css"
import "../themes/bold-tech.css"
import "../themes/perpetuity.css"
import "../themes/neo-brutalism.css"
export type ThemeName = "default" | "bold-tech" | "perpetuity" | "neo-brutalism"
export type ThemeMode = "light" | "dark"

type ThemeProviderProps = {
  children: React.ReactNode
  // Back-compat: maps to initial name/mode
  defaultTheme?: "light" | "dark" | "bold-tech" | "perpetuity" | "neo-brutalism"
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
    if (defaultTheme === "bold-tech" || defaultTheme === "perpetuity" || defaultTheme === "neo-brutalism") return defaultTheme
    return "default"
  })

  const [mode, setMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(modeKey) as ThemeMode | null
    if (saved) return saved
    return defaultTheme === "dark" ? "dark" : "light"
  })

  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("dark", "default", "bold-tech", "perpetuity", "neo-brutalism")

    // Always apply the theme class
    root.classList.add(themeName)

    if (mode === "dark") {
      root.classList.add("dark")
    }
  }, [themeName, mode])

  const value = {
    themeName,
    setThemeName: (name: ThemeName) => {
      localStorage.setItem(nameKey, name)
      setThemeName(name)
    },
    mode,
    setMode: (nextMode: ThemeMode) => {
      localStorage.setItem(modeKey, nextMode)
      setMode(nextMode)
    },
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