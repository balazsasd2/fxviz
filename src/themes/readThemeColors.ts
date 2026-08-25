import { useThemeStore } from '../store/themeStore'

function readCssVar(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value || fallback
}

type ThemeSceneColors = {
  canvasBg: string
  gridBase: string
  gridBright: string
  axisX: string
  axisY: string
  axisZ: string
  tickActive: string
  tickMuted: string
  hoverNeutral: string
  labelShadow: string
}

const FALLBACKS: ThemeSceneColors = {
  canvasBg: '#111217',
  gridBase: '#2f3540',
  gridBright: '#646c7a',
  axisX: '#f14c4c',
  axisY: '#4caf50',
  axisZ: '#5794f2',
  tickActive: 'rgba(220, 226, 235, 0.85)',
  tickMuted: 'rgba(139, 147, 162, 0.55)',
  hoverNeutral: '#c5ced9',
  labelShadow: '#000',
}

function getThemeSceneColors(): ThemeSceneColors {
  return {
    canvasBg: readCssVar('--canvas-bg', FALLBACKS.canvasBg),
    gridBase: readCssVar('--grid-base', FALLBACKS.gridBase),
    gridBright: readCssVar('--grid-bright', FALLBACKS.gridBright),
    axisX: readCssVar('--axis-x', FALLBACKS.axisX),
    axisY: readCssVar('--axis-y', FALLBACKS.axisY),
    axisZ: readCssVar('--axis-z', FALLBACKS.axisZ),
    tickActive: readCssVar('--tick-active', FALLBACKS.tickActive),
    tickMuted: readCssVar('--tick-muted', FALLBACKS.tickMuted),
    hoverNeutral: readCssVar('--hover-neutral', FALLBACKS.hoverNeutral),
    labelShadow: readCssVar('--label-shadow', FALLBACKS.labelShadow),
  }
}

export function useThemeSceneColors(): ThemeSceneColors {
  const theme = useThemeStore((s) => s.theme)
  void theme
  return getThemeSceneColors()
}
