import { createContext, useContext, useEffect, useState, useCallback } from "react"
import "../themes/default.css"
import "../themes/bold-tech.css"
import "../themes/perpetuity.css"
import "../themes/neo-brutalism.css"
import "../themes/vitage-paper.css"
import "../themes/cyberpunk.css"
import "../themes/darkmatter.css"
import "../themes/vercel.css"
import "../themes/amber-minimal.css"
import "../themes/amethyst-haze.css"
import "../themes/claude.css"
import "../themes/mono.css"
export type ThemeName = "default" | "bold-tech" | "perpetuity" | "neo-brutalism" | "vitage-paper" | "cyberpunk" | "darkmatter" | "vercel" | "amber-minimal" | "amethyst-haze" | "claude" | "mono"
export type ThemeMode = "light" | "dark"

type ThemeProviderProps = {
  children: React.ReactNode
  // Back-compat: maps to initial name/mode
  defaultTheme?: "light" | "dark" | "bold-tech" | "perpetuity" | "neo-brutalism" | "vitage-paper" | "cyberpunk" | "darkmatter" | "vercel" | "amber-minimal" | "amethyst-haze" | "claude" | "mono"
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
    try {
      const saved = localStorage.getItem(nameKey) as ThemeName | null
      if (saved && (["default", "bold-tech", "perpetuity", "neo-brutalism", "vitage-paper", "cyberpunk", "darkmatter", "vercel", "amber-minimal", "amethyst-haze", "claude", "mono"] as ThemeName[]).includes(saved)) {
        return saved
      }
    } catch (error) {
      console.warn('Failed to read theme name from localStorage during init:', error)
    }

    if (defaultTheme === "bold-tech" || defaultTheme === "perpetuity" || defaultTheme === "neo-brutalism" || defaultTheme === "vitage-paper" || defaultTheme === "cyberpunk" || defaultTheme === "darkmatter" || defaultTheme === "vercel" || defaultTheme === "amber-minimal" || defaultTheme === "amethyst-haze" || defaultTheme === "claude" || defaultTheme === "mono") {
      return defaultTheme
    }
    return "default"
  })

  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(modeKey) as ThemeMode | null
      if (saved && (saved === "light" || saved === "dark")) {
        return saved
      }
    } catch (error) {
      console.warn('Failed to read theme mode from localStorage during init:', error)
    }
    return defaultTheme === "dark" ? "dark" : "light"
  })

  // Ensure state is properly synced with localStorage on mount
  useEffect(() => {
    let mounted = true

    const syncFromStorage = () => {
      if (!mounted) return

      try {
        const savedThemeName = localStorage.getItem(nameKey) as ThemeName | null
        const savedMode = localStorage.getItem(modeKey) as ThemeMode | null

        if (savedThemeName && (["default", "bold-tech", "perpetuity", "neo-brutalism", "vitage-paper", "cyberpunk", "darkmatter", "vercel"] as ThemeName[]).includes(savedThemeName)) {
          setThemeName(prev => {
            if (prev !== savedThemeName) {
              console.log('Hot reload: synced theme name from localStorage:', savedThemeName)
              return savedThemeName
            }
            return prev
          })
        }

        if (savedMode && (savedMode === "light" || savedMode === "dark")) {
          setMode(prev => {
            if (prev !== savedMode) {
              console.log('Hot reload: synced theme mode from localStorage:', savedMode)
              return savedMode
            }
            return prev
          })
        }
      } catch (error) {
        console.warn('Failed to sync theme from localStorage:', error)
      }
    }

    // Sync immediately
    syncFromStorage()

    // Also sync after a short delay to handle hot reload timing issues
    const timeoutId = setTimeout(syncFromStorage, 100)

    return () => {
      mounted = false
      clearTimeout(timeoutId)
    }
  }, [nameKey, modeKey])

  useEffect(() => {
    const root = window.document.documentElement

    // Use requestAnimationFrame to ensure DOM updates happen after state settles
    const updateClasses = () => {
      // Remove all possible theme classes
      root.classList.remove("dark", "default", "bold-tech", "perpetuity", "neo-brutalism", "vitage-paper", "cyberpunk", "darkmatter", "vercel")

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