import { usePlotStore } from '../../store/plotStore'
import { usePlotData } from '../../math/PlotDataContext'
import { CollapsibleSection } from './CollapsibleSection'
import { ScaleSystemPicker } from './ScaleSystemPicker'
import { TraceEditor } from './TraceEditor'
import styles from './Configurator.module.css'

export function Configurator() {
  const paramName = usePlotStore((s) => s.paramName)
  const samples = usePlotStore((s) => s.samples)
  const traces = usePlotStore((s) => s.traces)
  const showAxes = usePlotStore((s) => s.showAxes)
  const showGrid = usePlotStore((s) => s.showGrid)
  const scaleSystem = usePlotStore((s) => s.scaleSystem)
  const setParamName = usePlotStore((s) => s.setParamName)
  const setDomain = usePlotStore((s) => s.setDomain)
  const setShowAxes = usePlotStore((s) => s.setShowAxes)
  const setShowGrid = usePlotStore((s) => s.setShowGrid)
  const setScaleSystem = usePlotStore((s) => s.setScaleSystem)
  const addTrace = usePlotStore((s) => s.addTrace)
  const plot = usePlotData()

  const errorsById = new Map(plot.traces.map((trace) => [trace.id, trace.errors]))

  return (
    <div className={styles.panel}>
      <CollapsibleSection title="Paraméter" defaultOpen>
        <label className={styles.field}>
          Név
          <input
            value={paramName}
            onChange={(event) => setParamName(event.target.value || 't')}
          />
        </label>
        <label className={styles.field}>
          Minták
          <input
            type="number"
            min={2}
            max={5000}
            value={samples}
            onChange={(event) =>
              setDomain({ samples: Math.min(5000, Math.max(2, Number(event.target.value) || 2)) })
            }
          />
        </label>

        <div className={styles.field}>
          <span>Skálarendszer</span>
          <ScaleSystemPicker value={scaleSystem} onChange={setScaleSystem} />
        </div>

        <div className={styles.iconToggles}>
          <button
            type="button"
            className={`${styles.iconToggle} ${showAxes ? styles.iconToggleOn : ''}`}
            title="Tengelyek"
            aria-pressed={showAxes}
            onClick={() => setShowAxes(!showAxes)}
          >
            <span className={styles.axisIcon} aria-hidden>
              ┼
            </span>
            <span>Tengelyek</span>
          </button>
          <button
            type="button"
            className={`${styles.iconToggle} ${showGrid ? styles.iconToggleOn : ''}`}
            title="Rács"
            aria-pressed={showGrid}
            onClick={() => setShowGrid(!showGrid)}
          >
            <span className={styles.gridIcon} aria-hidden>
              ▦
            </span>
            <span>Rács</span>
          </button>
        </div>
      </CollapsibleSection>

      <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Görbék</h2>
          <div className={styles.addGroup}>
            <button type="button" onClick={() => addTrace('2d')}>
              + 2D
            </button>
            <button type="button" onClick={() => addTrace('3d')}>
              + 3D
            </button>
          </div>
        </div>
        <div className={styles.traces}>
          {traces.map((trace) => (
            <TraceEditor
              key={trace.id}
              trace={trace}
              canRemove={traces.length > 1}
              errors={errorsById.get(trace.id)}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
