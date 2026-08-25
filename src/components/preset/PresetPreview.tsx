import { useLayoutEffect, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import type { PerspectiveCamera } from 'three'
import { Vector3 } from 'three'
import { getPreset, type PlotPreset } from '../../math/presets'
import { samplePresetPlot } from '../../math/samplePreset'
import { applyOptimalCamera } from '../../scene/cameraFit'
import { ParametricCurve } from '../../scene/ParametricCurve'
import { SceneBackground } from '../../scene/SceneBackground'
import styles from './PresetPreview.module.css'

type PresetPreviewProps = {
  presetId: string
}

function PreviewCamera({
  flat,
  bounds,
}: {
  flat: boolean
  bounds: { min: [number, number, number]; max: [number, number, number] } | null
}) {
  const { camera, controls, size } = useThree()

  useLayoutEffect(() => {
    applyOptimalCamera(
      camera as PerspectiveCamera,
      controls as { target: Vector3; update?: () => void } | null,
      bounds,
      flat,
      size,
    )
  }, [bounds, camera, controls, flat, size])

  return null
}

function PreviewScene({ preset }: { preset: PlotPreset }) {
  const plot = useMemo(() => samplePresetPlot(preset), [preset])

  return (
    <>
      <SceneBackground />
      <ambientLight intensity={0.75} />
      <directionalLight position={[6, -8, 10]} intensity={0.85} />
      <PreviewCamera flat={plot.flat} bounds={plot.bounds} />
      <group>
        {plot.traces.map((trace) =>
          trace.visible ? (
            <ParametricCurve
              key={trace.name}
              segments={trace.segments}
              color={trace.color}
              lineWidth={trace.lineWidth}
            />
          ) : null,
        )}
      </group>
    </>
  )
}

export function PresetPreview({ presetId }: PresetPreviewProps) {
  const preset = getPreset(presetId)
  const flat = preset.traces.filter((t) => t.visible).every((t) => t.mode === '2d')

  return (
    <div className={styles.frame}>
      <Canvas
        key={presetId}
        className={styles.canvas}
        camera={{
          position: flat ? [0, 0, 10] : [5, -6, 4],
          up: flat ? [0, 1, 0] : [0, 0, 1],
          fov: 42,
          near: 0.05,
          far: 200,
        }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false }}
        frameloop="always"
      >
        <PreviewScene preset={preset} />
      </Canvas>
      <span className={styles.badge}>{flat ? '2D' : '3D'}</span>
    </div>
  )
}
