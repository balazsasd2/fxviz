import { Canvas } from '@react-three/fiber'
import { is2DView, usePlotStore } from '../../store/plotStore'
import { PlotScene } from '../../scene/PlotScene'
import { DomainAxis } from './DomainAxis'
import { PresetInfo } from './PresetInfo'
import { ViewportCaption } from './ViewportCaption'
import styles from './Viewport.module.css'

export function Viewport() {
  const traces = usePlotStore((s) => s.traces)
  const flat = is2DView(traces)

  return (
    <div className={styles.root}>
      <div className={styles.canvasWrap}>
        <Canvas
          key={flat ? '2d' : '3d'}
          camera={{
            position: flat ? [0, 0, 12] : [7, -9, 6],
            up: flat ? [0, 1, 0] : [0, 0, 1],
            fov: 46,
            near: 0.1,
            far: 500,
          }}
          dpr={[1, 2]}
          gl={{ antialias: true }}
        >
          <PlotScene />
        </Canvas>
        <PresetInfo />
        <ViewportCaption />
        <p className={styles.hint}>
          {flat
            ? '2D nézet (XY) · Zoom: görgő · Pan: húzás'
            : '3D nézet · Pan: húzás · Zoom: görgő · Forgatás: jobb klikk'}
        </p>
      </div>
      <DomainAxis />
    </div>
  )
}
