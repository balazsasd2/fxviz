import { create } from 'zustand'

export type AppTheme = 'dark' | 'light' | 'chalk'

export const THEME_OPTIONS: { id: AppTheme; label: string; hint: string }[] = [
  { id: 'dark', label: 'Sötét', hint: 'Grafana-szerű sötét panel' },
  { id: 'light', label: 'Világos', hint: 'Meleg szürke, erős kontraszt' },
  { id: 'chalk', label: 'Matek', hint: 'Modern sötét, indigo kiemelés' },
]

const STORAGE_KEY = 'fxviz-theme'

function readStoredTheme(): AppTheme {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === 'dark' || raw === 'light' || raw === 'chalk') return raw
  } catch {
    /* ignore */
  }
  return 'dark'
}

function applyTheme(theme: AppTheme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    /* ignore */
  }
}

const initialTheme = readStoredTheme()
applyTheme(initialTheme)

type ThemeState = {
  theme: AppTheme
  setTheme: (theme: AppTheme) => void
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initialTheme,
  setTheme: (theme) => {
    applyTheme(theme)
    set({ theme })
  },
}))
