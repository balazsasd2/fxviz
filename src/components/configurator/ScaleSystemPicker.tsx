import type { ScaleSystem } from '../../math/scale'
import { SCALE_SYSTEMS } from '../../math/scale'
import styles from './ScaleSystemPicker.module.css'

const ICONS: Record<ScaleSystem, string> = {
  linear: '123',
  pi: 'π',
  degree: '°',
}

type ScaleSystemPickerProps = {
  value: ScaleSystem
  onChange: (value: ScaleSystem) => void
}

export function ScaleSystemPicker({ value, onChange }: ScaleSystemPickerProps) {
  return (
    <div className={styles.group} role="group" aria-label="Skálarendszer">
      {SCALE_SYSTEMS.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`${styles.btn} ${value === opt.id ? styles.on : ''}`}
          title={opt.label}
          aria-pressed={value === opt.id}
          onClick={() => onChange(opt.id)}
        >
          {ICONS[opt.id]}
        </button>
      ))}
    </div>
  )
}
