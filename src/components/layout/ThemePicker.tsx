import { THEME_OPTIONS, useThemeStore } from '../../store/themeStore'
import styles from './ThemePicker.module.css'

export function ThemePicker() {
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)

  return (
    <div className={styles.group} role="group" aria-label="Téma">
      {THEME_OPTIONS.map((option) => (
        <button
          key={option.id}
          type="button"
          className={theme === option.id ? styles.on : styles.btn}
          title={option.hint}
          aria-pressed={theme === option.id}
          onClick={() => setTheme(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
