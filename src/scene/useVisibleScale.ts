import { useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { PerspectiveCamera } from 'three'
import { buildTicks, type ScaleSystem, type ScaleTick } from '../math/scale'

export type VisibleScale = {
  /** Half-extent used to draw axes / grid lines. */
  axisExtent: number
  /** World units currently visible across the larger viewport axis. */
  visibleSpan: number
  ticks: ScaleTick[]
}

type OrbitLike = {
  target: { x: number; y: number; z: number }
}

/**
 * Derive scale ticks from the camera's current zoom (visible world span).
 * Zoom in → finer round ticks; zoom out → coarser ticks replace fine ones.
 * Pan moves which absolute tick values fall into the visible window.
 */
export function useVisibleScale(
  plotExtent: number,
  system: ScaleSystem,
  flat: boolean,
): VisibleScale {
  const { camera, size, controls } = useThree()
  const lastKey = useRef('')
  const [state, setState] = useState<VisibleScale>(() =>
    makeScale(plotExtent * 2, 0, 0, 0, plotExtent, system, flat),
  )

  useFrame(() => {
    const persp = camera as PerspectiveCamera
    const orbit = controls as OrbitLike | null
    const tx = orbit?.target?.x ?? 0
    const ty = orbit?.target?.y ?? 0
    const tz = orbit?.target?.z ?? 0
    const dist = Math.hypot(
      persp.position.x - tx,
      persp.position.y - ty,
      persp.position.z - tz,
    )
    const vFov = ((persp.fov ?? 46) * Math.PI) / 180
    const visibleHeight = 2 * Math.tan(vFov / 2) * Math.max(dist, 0.01)
    const aspect = size.width / Math.max(size.height, 1)
    const visibleWidth = visibleHeight * aspect
    const span = Math.max(visibleWidth, visibleHeight, 0.01)

    // Bucket by step-ish key so tiny scroll deltas don't thrash React state.
    const stepHint = span / 8
    const bucket = Number(stepHint.toPrecision(2))
    const key = `${system}|${flat}|${bucket}|${tx.toFixed(2)}|${ty.toFixed(2)}|${tz.toFixed(2)}|${plotExtent.toFixed(2)}`
    if (key === lastKey.current) return
    lastKey.current = key
    setState(makeScale(span, tx, ty, tz, plotExtent, system, flat))
  })

  return state
}

function makeScale(
  visibleSpan: number,
  cx: number,
  cy: number,
  cz: number,
  plotExtent: number,
  system: ScaleSystem,
  flat: boolean,
): VisibleScale {
  const halfVis = visibleSpan * 0.55
  // Visible value range across plotted axes (absolute world coords).
  const candidates = flat
    ? [cx - halfVis, cx + halfVis, cy - halfVis, cy + halfVis]
    : [cx - halfVis, cx + halfVis, cy - halfVis, cy + halfVis, cz - halfVis, cz + halfVis]
  const lo = Math.min(...candidates)
  const hi = Math.max(...candidates)
  const ticks = buildTicks(lo, hi, system)
  const axisExtent = Math.max(
    plotExtent,
    Math.abs(lo),
    Math.abs(hi),
    halfVis,
    system === 'degree' ? 5 : 0.5,
  )
  return {
    axisExtent,
    visibleSpan,
    ticks,
  }
}
