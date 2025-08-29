// Centralized theme configuration
// To add a new theme: 1) Add CSS file, 2) Add entry here

export const THEMES = {
  "default": {
    name: "Default",
    cssImport: () => import("./default.css")
  },
  "amber-minimal": {
    name: "Amber Minimal", 
    cssImport: () => import("./amber-minimal.css")
  },
  "amethyst-haze": {
    name: "Amethyst Haze",
    cssImport: () => import("./amethyst-haze.css")
  },
  "bold-tech": {
    name: "Bold Tech",
    cssImport: () => import("./bold-tech.css")
  },
  "claude": {
    name: "Claude",
    cssImport: () => import("./claude.css")
  },
  "cyberpunk": {
    name: "Cyberpunk", 
    cssImport: () => import("./cyberpunk.css")
  },
  "darkmatter": {
    name: "Darkmatter",
    cssImport: () => import("./darkmatter.css")
  },
  "mono": {
    name: "Mono",
    cssImport: () => import("./mono.css")
  },
  "neo-brutalism": {
    name: "Neo Brutalism",
    cssImport: () => import("./neo-brutalism.css")
  },
  "perpetuity": {
    name: "Perpetuity",
    cssImport: () => import("./perpetuity.css")
  },
  "vercel": {
    name: "Vercel",
    cssImport: () => import("./vercel.css")
  },
  "vitage-paper": {
    name: "Vitage Paper",
    cssImport: () => import("./vitage-paper.css")
  },
  "notebook": {
    name: "Notebook",
    cssImport: () => import("./notebook.css")
  },
  "twitter": {
    name: "Twitter",
    cssImport: () => import("./twitter.css")
  }
} as const

// Auto-generate types
export type ThemeName = keyof typeof THEMES
export type ThemeConfig = typeof THEMES[ThemeName]

// Helper to get theme display name
export const getThemeDisplayName = (themeName: ThemeName): string => {
  return THEMES[themeName].name
}

// Helper to get all theme names
export const getAllThemeNames = (): ThemeName[] => {
  return Object.keys(THEMES) as ThemeName[]
}

// Helper to get all themes sorted alphabetically by display name
export const getAllThemesSorted = (): Array<{ value: ThemeName; name: string }> => {
  return Object.entries(THEMES)
    .map(([value, config]) => ({ value: value as ThemeName, name: config.name }))
    .sort((a, b) => a.name.localeCompare(b.name))
}
