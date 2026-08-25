import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { buildTicks } from '../../math/scale'
import { clampToAxis } from '../../math/domain'
import { formatDomainInput, parseDomainInput } from '../../math/domainInput'
import { usePlotStore } from '../../store/plotStore'
import { useDomainPlay } from './useDomainPlay'
import styles from './DomainAxis.module.css'

type BoundSide = 'axisMin' | 'axisMax'
type HandleSide = 'tMin' | 'tMax'
type DragMode = HandleSide | 'select' | null

function pct(value: number, axisMin: number, axisMax: number): number {
  const span = axisMax - axisMin
  if (!(span > 0)) return 0
  return ((value - axisMin) / span) * 100
}

export function DomainAxis() {
  const paramName = usePlotStore((s) => s.paramName)
  const axisMin = usePlotStore((s) => s.axisMin)
  const axisMax = usePlotStore((s) => s.axisMax)
  const tMin = usePlotStore((s) => s.tMin)
  const tMax = usePlotStore((s) => s.tMax)
  const scaleSystem = usePlotStore((s) => s.scaleSystem)
  const setDomain = usePlotStore((s) => s.setDomain)
  const setDomainDragging = usePlotStore((s) => s.setDomainDragging)
  const { durationSec, setDurationSec, isPlaying, stop, togglePlay } = useDomainPlay()

  const trackRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ mode: DragMode; anchor: number } | null>(null)
  const [editing, setEditing] = useState<BoundSide | null>(null)
  const [draft, setDraft] = useState('')

  const ticks = useMemo(
    () => buildTicks(axisMin, axisMax, scaleSystem),
    [axisMin, axisMax, scaleSystem],
  )

  const valueFromClientX = useCallback(
    (clientX: number) => {
      const rect = trackRef.current?.getBoundingClientRect()
      if (!rect || rect.width <= 0) return axisMin
      const t = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width))
      return axisMin + t * (axisMax - axisMin)
    },
    [axisMin, axisMax],
  )

  useEffect(() => {
    function onMove(event: PointerEvent) {
      const drag = dragRef.current
      if (!drag || !trackRef.current) return
      const value = valueFromClientX(event.clientX)
      const { tMin: curMin, tMax: curMax } = usePlotStore.getState()

      if (drag.mode === 'tMin') {
        setDomain({ tMin: Math.min(value, curMax) })
      } else if (drag.mode === 'tMax') {
        setDomain({ tMax: Math.max(value, curMin) })
      } else if (drag.mode === 'select') {
        const lo = Math.min(drag.anchor, value)
        const hi = Math.max(drag.anchor, value)
        setDomain({ tMin: lo, tMax: hi })
      }
    }

    function onUp() {
      dragRef.current = null
      setDomainDragging(false)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
      setDomainDragging(false)
    }
  }, [setDomain, setDomainDragging, valueFromClientX])

  function beginDrag(mode: DragMode, anchor: number) {
    if (isPlaying) stop()
    dragRef.current = { mode, anchor }
    setDomainDragging(true)
  }

  function startHandleDrag(mode: HandleSide, event: React.PointerEvent) {
    event.preventDefault()
    event.stopPropagation()
    beginDrag(mode, mode === 'tMin' ? tMin : tMax)
    ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
  }

  function startSelect(event: React.PointerEvent) {
    if (isPlaying || event.button !== 0) return
    const value = clampToAxis(valueFromClientX(event.clientX), axisMin, axisMax)
    beginDrag('select', value)
    setDomain({ tMin: value, tMax: value })
    trackRef.current?.setPointerCapture(event.pointerId)
  }

  function commitBound(side: BoundSide) {
    const parsed = parseDomainInput(draft)
    setEditing(null)
    if (parsed === null) return
    if (side === 'axisMin') setDomain({ axisMin: parsed })
    else setDomain({ axisMax: parsed })
  }

  function boundField(side: BoundSide, value: number) {
    const isEditing = editing === side
    return (
      <input
        className={styles.bound}
        aria-label={side === 'axisMin' ? 'Tengely minimum' : 'Tengely maximum'}
        value={isEditing ? draft : formatDomainInput(value, scaleSystem)}
        disabled={isPlaying}
        onFocus={() => {
          setEditing(side)
          setDraft(formatDomainInput(value, scaleSystem))
        }}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => commitBound(side)}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur()
          } else if (event.key === 'Escape') {
            setEditing(null)
            event.currentTarget.blur()
          }
        }}
      />
    )
  }

  const selLeft = pct(tMin, axisMin, axisMax)
  const selWidth = pct(tMax, axisMin, axisMax) - selLeft

  return (
    <div className={styles.root}>
      <div className={styles.toolbar}>
        <div className={styles.paramChip} aria-label={`Paraméter: ${paramName}`}>
          <span className={styles.paramLabel}>Paraméter</span>
          <code className={styles.paramName}>{paramName}</code>
        </div>
        {boundField('axisMin', axisMin)}
        <div className={styles.trackWrap}>
          <div
            ref={trackRef}
            className={`${styles.track} ${isPlaying ? styles.trackLocked : ''}`}
            onPointerDown={startSelect}
            role="slider"
            aria-label="Rajzolandó tartomány"
            aria-valuemin={axisMin}
            aria-valuemax={axisMax}
            aria-valuenow={tMin}
          >
            <div className={styles.rail} />
            {ticks.map((tick) => (
              <div
                key={tick.value}
                className={styles.tick}
                style={{ left: `${pct(tick.value, axisMin, axisMax)}%` }}
              >
                <span className={styles.tickMark} />
                <span className={styles.tickLabel}>{tick.label}</span>
              </div>
            ))}
            <div
              className={styles.selection}
              style={{ left: `${selLeft}%`, width: `${Math.max(selWidth, 0)}%` }}
            />
            <button
              type="button"
              className={`${styles.handle} ${styles.handleMin}`}
              style={{ left: `${selLeft}%` }}
              title={`Minimum: ${formatDomainInput(tMin, scaleSystem)}`}
              aria-label="Tartomány minimum"
              disabled={isPlaying}
              onPointerDown={(event) => startHandleDrag('tMin', event)}
            />
            <button
              type="button"
              className={`${styles.handle} ${styles.handleMax}`}
              style={{ left: `${pct(tMax, axisMin, axisMax)}%` }}
              title={`Maximum: ${formatDomainInput(tMax, scaleSystem)}`}
              aria-label="Tartomány maximum"
              disabled={isPlaying}
              onPointerDown={(event) => startHandleDrag('tMax', event)}
            />
          </div>
        </div>
        {boundField('axisMax', axisMax)}
        <div className={styles.playGroup}>
          <label className={styles.durationWrap}>
            <input
              className={styles.duration}
              type="number"
              min={0.5}
              max={120}
              step={0.5}
              value={durationSec}
              disabled={isPlaying}
              aria-label="Lejátszás hossza másodpercben"
              onChange={(event) => {
                const n = Number(event.target.value)
                if (Number.isFinite(n)) setDurationSec(Math.min(120, Math.max(0.5, n)))
              }}
            />
            <span className={styles.durationUnit}>s</span>
          </label>
          <button
            type="button"
            className={isPlaying ? styles.stopBtn : styles.playBtn}
            title={isPlaying ? 'Lejátszás megállítása' : 'Tartomány kirajzolása'}
            aria-label={isPlaying ? 'Stop' : 'Lejátszás'}
            disabled={!isPlaying && !(tMax > tMin)}
            onClick={togglePlay}
          >
            {isPlaying ? '■' : '▶'}
          </button>
        </div>
      </div>
    </div>
  )
}
