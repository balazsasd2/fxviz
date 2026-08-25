import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { getPresetFacts } from '../../math/presetFacts'
import { getPreset, PRESET_CATEGORIES, type PlotPreset } from '../../math/presets'
import { usePlotStore } from '../../store/plotStore'
import { PresetPreview } from './PresetPreview'
import styles from './PresetPicker.module.css'

function categoryIdForPreset(presetId: string): string {
  return (
    PRESET_CATEGORIES.find((category) => category.presets.some((item) => item.id === presetId))
      ?.id ?? PRESET_CATEGORIES[0].id
  )
}

function formatDomain(preset: PlotPreset): string {
  const name = preset.paramName
  return `${name} ∈ [${formatNum(preset.tMin)}, ${formatNum(preset.tMax)}]`
}

function formatNum(value: number): string {
  if (Math.abs(value) < 1e-6) return '0'
  if (Math.abs(value - Math.PI) < 0.001) return 'π'
  if (Math.abs(value + Math.PI) < 0.001) return '−π'
  if (Math.abs(value - 2 * Math.PI) < 0.001) return '2π'
  if (Number.isInteger(value)) return String(value)
  return value.toFixed(2)
}

type PresetDetailProps = {
  presetId: string
  onApply: () => void
}

function PresetDetail({ presetId, onApply }: PresetDetailProps) {
  const preset = getPreset(presetId)
  const facts = getPresetFacts(presetId)
  const lead = preset.traces.find((trace) => trace.visible) ?? preset.traces[0]

  return (
    <div className={styles.detail}>
      <PresetPreview presetId={presetId} />
      <div className={styles.detailBody}>
        <h3>{preset.label}</h3>
        <p className={styles.domain}>{formatDomain(preset)} · {preset.samples} minta</p>
        {lead && (
          <dl className={styles.formulas}>
            <div>
              <dt>X</dt>
              <dd>{lead.xExpr}</dd>
            </div>
            <div>
              <dt>Y</dt>
              <dd>{lead.yExpr}</dd>
            </div>
            {lead.mode === '3d' && (
              <div>
                <dt>Z</dt>
                <dd>{lead.zExpr}</dd>
              </div>
            )}
          </dl>
        )}
        {facts && (
          <ul className={styles.facts}>
            {facts.facts.slice(0, 2).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
        <button type="button" className={styles.apply} onClick={onApply}>
          Preset betöltése
        </button>
      </div>
    </div>
  )
}

export function PresetPicker() {
  const presetId = usePlotStore((s) => s.presetId)
  const applyPreset = usePlotStore((s) => s.applyPreset)

  const [open, setOpen] = useState(false)
  const [categoryId, setCategoryId] = useState(() => categoryIdForPreset(presetId))
  const [previewId, setPreviewId] = useState(presetId)
  const rootRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const current = getPreset(presetId)
  const category = useMemo(
    () => PRESET_CATEGORIES.find((item) => item.id === categoryId) ?? PRESET_CATEGORIES[0],
    [categoryId],
  )

  useEffect(() => {
    if (!open) return
    setCategoryId(categoryIdForPreset(presetId))
    setPreviewId(presetId)
  }, [open, presetId])

  useEffect(() => {
    if (!open) return
    function onKey(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (rootRef.current?.contains(target)) return
      if (panelRef.current?.contains(target)) return
      setOpen(false)
    }
    const timer = window.setTimeout(() => {
      window.addEventListener('pointerdown', onPointerDown)
    }, 0)
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [open])

  function selectCategory(id: string) {
    setCategoryId(id)
    const first = PRESET_CATEGORIES.find((item) => item.id === id)?.presets[0]
    if (first) setPreviewId(first.id)
  }

  function apply(id: string) {
    applyPreset(id)
    setOpen(false)
  }

  return (
    <div className={styles.root} ref={rootRef}>
      <button
        type="button"
        className={styles.trigger}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((value) => !value)}
      >
        <span className={styles.triggerLabel}>Preset</span>
        <span className={styles.triggerValue}>{current.label}</span>
        <span className={styles.chevron} aria-hidden>
          ▾
        </span>
      </button>

      {open &&
        createPortal(
          <div className={styles.overlay} role="presentation">
            <div ref={panelRef} className={styles.panel} role="dialog" aria-label="Preset választó">
              <div className={styles.columns}>
                <nav className={styles.col} aria-label="Kategóriák">
                  <p className={styles.colTitle}>Kategória</p>
                  <ul className={styles.list}>
                    {PRESET_CATEGORIES.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`${styles.item} ${item.id === categoryId ? styles.on : ''}`}
                          onClick={() => selectCategory(item.id)}
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>

                <nav className={styles.col} aria-label="Függvények">
                  <p className={styles.colTitle}>Függvény</p>
                  <ul className={styles.list}>
                    {category.presets.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={`${styles.item} ${item.id === previewId ? styles.on : ''}`}
                          onClick={() => setPreviewId(item.id)}
                          onDoubleClick={() => apply(item.id)}
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </nav>

                <section className={styles.cover} aria-label="Részletek">
                  <PresetDetail presetId={previewId} onApply={() => apply(previewId)} />
                </section>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  )
}
