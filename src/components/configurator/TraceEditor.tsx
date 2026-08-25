import type { FieldErrors } from '../../math/engine'
import { usePlotStore, type Trace, type TraceMode } from '../../store/plotStore'
import { FormulaField } from './FormulaField'
import styles from './TraceEditor.module.css'

type TraceEditorProps = {
  trace: Trace
  canRemove: boolean
  errors?: FieldErrors
}

export function TraceEditor({ trace, canRemove, errors }: TraceEditorProps) {
  const updateTrace = usePlotStore((s) => s.updateTrace)
  const removeTrace = usePlotStore((s) => s.removeTrace)
  const paramName = usePlotStore((s) => s.paramName)
  const is2d = trace.mode === '2d'

  function setMode(mode: TraceMode) {
    if (mode === trace.mode) return
    updateTrace(trace.id, {
      mode,
      zExpr: mode === '2d' ? '0' : paramName,
    })
  }

  return (
    <article className={styles.card} style={{ borderLeftColor: trace.color }}>
      <header className={styles.head}>
        <input
          className={styles.name}
          value={trace.name}
          onChange={(event) => updateTrace(trace.id, { name: event.target.value })}
        />
        <div className={styles.mode}>
          <button
            type="button"
            className={is2d ? styles.modeOn : undefined}
            onClick={() => setMode('2d')}
          >
            2D
          </button>
          <button
            type="button"
            className={!is2d ? styles.modeOn : undefined}
            onClick={() => setMode('3d')}
          >
            3D
          </button>
        </div>
        <label className={styles.iconBtn} title="Látható">
          <input
            type="checkbox"
            checked={trace.visible}
            onChange={(event) => updateTrace(trace.id, { visible: event.target.checked })}
          />
          <span>{trace.visible ? '👁' : '–'}</span>
        </label>
        <button
          type="button"
          className={styles.iconBtn}
          disabled={!canRemove}
          onClick={() => removeTrace(trace.id)}
          title="Törlés"
        >
          ×
        </button>
      </header>

      <FormulaField
        label="X"
        value={trace.xExpr}
        error={errors?.x}
        placeholder={`pl. cos(${paramName})`}
        onChange={(xExpr) => updateTrace(trace.id, { xExpr })}
      />
      <FormulaField
        label="Y"
        value={trace.yExpr}
        error={errors?.y}
        placeholder={`pl. sin(${paramName})`}
        onChange={(yExpr) => updateTrace(trace.id, { yExpr })}
      />
      {!is2d && (
        <FormulaField
          label="Z"
          value={trace.zExpr}
          error={errors?.z}
          placeholder={paramName}
          onChange={(zExpr) => updateTrace(trace.id, { zExpr })}
        />
      )}

      <div className={styles.look}>
        <label>
          Szín
          <input
            type="color"
            value={trace.color}
            onChange={(event) => updateTrace(trace.id, { color: event.target.value })}
          />
        </label>
        <label>
          Vonal
          <input
            type="number"
            min={0.5}
            max={8}
            step={0.25}
            value={trace.lineWidth}
            onChange={(event) =>
              updateTrace(trace.id, { lineWidth: Number(event.target.value) || 1 })
            }
          />
        </label>
      </div>
    </article>
  )
}
