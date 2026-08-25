import type { ReactNode } from 'react'
import { is2DView, usePlotStore } from '../../store/plotStore'
import { PresetPicker } from '../preset/PresetPicker'
import { ThemePicker } from './ThemePicker'
import styles from './AppShell.module.css'

type AppShellProps = {
  sidebar: ReactNode
  viewport: ReactNode
}

export function AppShell({ sidebar, viewport }: AppShellProps) {
  const requestFit = usePlotStore((s) => s.requestFit)
  const traces = usePlotStore((s) => s.traces)
  const flat = is2DView(traces)

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.brand}>
          <span className={styles.logo}>fx</span>
          <span>fxViz</span>
          <span className={styles.tag}>{flat ? '2D' : '3D'}</span>
        </div>
        <PresetPicker />
        <ThemePicker />
        <button type="button" className={styles.reset} onClick={requestFit}>
          Kamera visszaállítása
        </button>
      </header>
      <div className={styles.body}>
        <aside className={styles.sidebar}>{sidebar}</aside>
        <main className={styles.viewport}>{viewport}</main>
      </div>
    </div>
  )
}
