import type { CSSProperties } from 'react'
import { formatDomainInput } from '../../math/domainInput'
import { getPreset } from '../../math/presets'
import { is2DView, usePlotStore } from '../../store/plotStore'
import styles from './ViewportCaption.module.css'

export function ViewportCaption() {
  const presetId = usePlotStore((s) => s.presetId)
  const paramName = usePlotStore((s) => s.paramName)
  const tMin = usePlotStore((s) => s.tMin)
  const tMax = usePlotStore((s) => s.tMax)
  const scaleSystem = usePlotStore((s) => s.scaleSystem)
  const traces = usePlotStore((s) => s.traces)

  const presetLabel = getPreset(presetId).label
  const visible = traces.filter((trace) => trace.visible)
  const flat = is2DView(traces)
  const lo = formatDomainInput(tMin, scaleSystem)
  const hi = formatDomainInput(tMax, scaleSystem)

  if (visible.length === 0) return null

  return (
    <div className={styles.caption} aria-label="Grafikon felirata">
      <div className={styles.head}>
        <span className={styles.preset}>{presetLabel}</span>
        <span className={styles.mode}>{flat ? '2D' : '3D'}</span>
      </div>
      <div className={styles.domain}>
        {paramName} ∈ [{lo}, {hi}]
      </div>
      <ul className={styles.traces}>
        {visible.map((trace) => (
          <li
            key={trace.id}
            className={styles.traceItem}
            style={{ '--trace-color': trace.color } as CSSProperties}
          >
            <span className={styles.traceStripe} aria-hidden />
            <div className={styles.traceBody}>
              <span className={styles.traceName}>{trace.name}</span>
              <div className={styles.formulas}>
                <span className={styles.formula}>
                  <span className={styles.formulaAxis}>x</span> = {trace.xExpr}
                </span>
                <span className={styles.formula}>
                  <span className={styles.formulaAxis}>y</span> = {trace.yExpr}
                </span>
                {!flat && trace.mode === '3d' && (
                  <span className={styles.formula}>
                    <span className={styles.formulaAxis}>z</span> = {trace.zExpr}
                  </span>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
