import { useCallback, useLayoutEffect, useState } from 'react'
import { Bounds, OrbitControls, useBounds } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { MOUSE, PerspectiveCamera, Vector3 } from 'three'
import { plotExtent } from '../math/engine'
import { usePlotData } from '../math/PlotDataContext'
import { is2DView, usePlotStore } from '../store/plotStore'
import { applyOptimalCamera } from './cameraFit'
import { CurveHover } from './CurveHover'
import { EnsurePlotVisible } from './EnsurePlotVisible'
import { ParametricCurve } from './ParametricCurve'
import { ScaleFrame, type ScaleHighlight } from './ScaleFrame'
import { SceneBackground } from './SceneBackground'
import { useVisibleScale } from './useVisibleScale'

export function PlotScene() {
  const plot = usePlotData()
  const traces = usePlotStore((s) => s.traces)
  const showAxes = usePlotStore((s) => s.showAxes)
  const showGrid = usePlotStore((s) => s.showGrid)
  const scaleSystem = usePlotStore((s) => s.scaleSystem)
  const fitNonce = usePlotStore((s) => s.fitNonce)
  const plotSize = plotExtent(plot.bounds)
  const flat = is2DView(traces)
  const visible = useVisibleScale(plotSize, scaleSystem, flat)
  const [scaleHighlight, setScaleHighlight] = useState<ScaleHighlight>(null)
  const onScaleHighlight = useCallback((h: ScaleHighlight) => setScaleHighlight(h), [])

  return (
    <>
      <SceneBackground />
      <ambientLight intensity={0.7} />
      <directionalLight position={[8, -10, 14]} intensity={0.9} />
      <directionalLight position={[-6, 8, 4]} intensity={0.3} />
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        enableRotate={!flat}
        screenSpacePanning={flat}
        mouseButtons={{
          LEFT: MOUSE.PAN,
          MIDDLE: MOUSE.DOLLY,
          RIGHT: MOUSE.ROTATE,
        }}
      />
      <ViewCamera flat={flat} nonce={fitNonce} />
      <EnsurePlotVisible bounds={plot.bounds} flat={flat} />
      {flat ? (
        <group>
          {plot.traces.map((trace) =>
            trace.visible ? (
              <ParametricCurve
                key={trace.id}
                segments={trace.segments}
                color={trace.color}
                lineWidth={trace.lineWidth}
              />
            ) : null,
          )}
        </group>
      ) : (
        <Bounds fit clip margin={1.4}>
          <Fitter nonce={fitNonce} />
          <FitProxy bounds={plot.bounds} />
          {plot.traces.map((trace) =>
            trace.visible ? (
              <ParametricCurve
                key={trace.id}
                segments={trace.segments}
                color={trace.color}
                lineWidth={trace.lineWidth}
              />
            ) : null,
          )}
        </Bounds>
      )}
      <ScaleFrame
        extent={visible.axisExtent}
        ticks={visible.ticks}
        flat={flat}
        showAxes={showAxes}
        showGrid={showGrid}
        highlight={scaleHighlight}
      />
      <CurveHover
        traces={plot.traces}
        extent={visible.axisExtent}
        ticks={visible.ticks}
        flat={flat}
        scaleSystem={scaleSystem}
        onScaleHighlight={onScaleHighlight}
      />
    </>
  )
}

function ViewCamera({ flat, nonce }: { flat: boolean; nonce: number }) {
  const { camera, controls, size } = useThree()
  const plot = usePlotData()

  useLayoutEffect(() => {
    applyOptimalCamera(
      camera as PerspectiveCamera,
      controls as { target: Vector3; update?: () => void } | null,
      plot.bounds,
      flat,
      size,
    )
  }, [camera, controls, flat, nonce, size])

  return null
}

function Fitter({ nonce }: { nonce: number }) {
  const bounds = useBounds()
  const plot = usePlotData()
  const hasPoints = plot.traces.some((trace) => trace.segments.some((seg) => seg.length >= 2))

  useLayoutEffect(() => {
    if (!hasPoints) return
    const timer = window.setTimeout(() => {
      bounds.refresh().clip().fit()
    }, 220)
    return () => window.clearTimeout(timer)
  }, [bounds, hasPoints, nonce])

  return null
}

function FitProxy({
  bounds,
}: {
  bounds: { min: [number, number, number]; max: [number, number, number] } | null
}) {
  if (!bounds) return null
  const size: [number, number, number] = [
    Math.max(bounds.max[0] - bounds.min[0], 0.05),
    Math.max(bounds.max[1] - bounds.min[1], 0.05),
    Math.max(bounds.max[2] - bounds.min[2], 0.05),
  ]
  const center: [number, number, number] = [
    (bounds.min[0] + bounds.max[0]) / 2,
    (bounds.min[1] + bounds.max[1]) / 2,
    (bounds.min[2] + bounds.max[2]) / 2,
  ]
  return (
    <mesh position={center} visible={false}>
      <boxGeometry args={size} />
      <meshBasicMaterial />
    </mesh>
  )
}
