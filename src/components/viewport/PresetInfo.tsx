import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { getPresetFacts, hasPresetFacts } from '../../math/presetFacts'
import { usePlotStore } from '../../store/plotStore'
import styles from './PresetInfo.module.css'

export function PresetInfo() {
  const presetId = usePlotStore((s) => s.presetId)
  const [open, setOpen] = useState(false)

  const facts = getPresetFacts(presetId)
  const visible = hasPresetFacts(presetId)

  useEffect(() => {
    setOpen(false)
  }, [presetId])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  if (!visible || !facts) return null

  return (
    <div className={styles.wrap}>
      <button
        type="button"
        className={styles.infoBtn}
        title="Érdekességek"
        aria-label="Preset érdekességei"
        onClick={() => setOpen(true)}
      >
        i
      </button>
      {open &&
        createPortal(
          <div
            className={styles.backdrop}
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setOpen(false)
            }}
          >
            <div className={styles.dialog} role="dialog" aria-labelledby="preset-info-title">
              <div className={styles.head}>
                <h3 id="preset-info-title">{facts.title}</h3>
                <button
                  type="button"
                  className={styles.close}
                  aria-label="Bezárás"
                  onClick={() => setOpen(false)}
                >
                  ×
                </button>
              </div>
              <ul className={styles.list}>
                {facts.facts.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
