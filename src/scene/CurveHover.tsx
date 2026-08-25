import { useEffect, useRef, useState } from 'react'
import { Html, Line } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import type { ScaleSystem, ScaleTick } from '../math/scale'
import type { SampledTraceView } from '../math/useSampledPlot'
import { useThemeSceneColors } from '../themes/readThemeColors'
import type { ScaleHighlight } from './ScaleFrame'
import styles from './CurveHover.module.css'

const PIXEL_RADIUS = 10

type MarkerKind = 'point' | 'cross'

type HoverHit = {
  kind: 'curve' | 'scale' | 'snap'
  point: [number, number, number]
  mode: '2d' | '3d'
  color: string
  marker: MarkerKind
  scaleLabel?: string
  scaleAxis?: 'x' | 'y' | 'z'
  scaleValue?: number
}

type CurveHoverProps = {
  traces: SampledTraceView[]
  extent: number
  ticks: ScaleTick[]
  flat: boolean
  scaleSystem: ScaleSystem
  onScaleHighlight: (highlight: ScaleHighlight) => void
}

export function CurveHover({
  traces,
  extent,
  ticks,
  flat,
  onScaleHighlight,
}: CurveHoverProps) {
  const { camera, gl, size } = useThree()
  const { hoverNeutral } = useThemeSceneColors()
  const [hover, setHover] = useState<HoverHit | null>(null)
  const [pin, setPin] = useState<HoverHit | null>(null)
  const scratch = useRef({
    a: new Vector3(),
    b: new Vector3(),
    sa: new Vector3(),
    sb: new Vector3(),
    p: new Vector3(),
  })

  useEffect(() => {
    const el = gl.domElement
    const visible = traces.filter((trace) => trace.visible && trace.segments.length > 0)

    const project = (x: number, y: number, z: number) => {
      const { p } = scratch.current
      p.set(x, y, z).project(camera)
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || Math.abs(p.z) > 1) return null
      return {
        sx: ((p.x + 1) / 2) * size.width,
        sy: ((-p.y + 1) / 2) * size.height,
      }
    }

    const findCurve = (mx: number, my: number) => {
      const { a, b, sa, sb } = scratch.current
      let bestDist = PIXEL_RADIUS
      let best: HoverHit | null = null

      for (const trace of visible) {
        for (const segment of trace.segments) {
          for (let i = 0; i < segment.length - 1; i += 1) {
            const p0 = segment[i]
            const p1 = segment[i + 1]
            a.set(p0[0], p0[1], p0[2])
            b.set(p1[0], p1[1], p1[2])
            sa.copy(a).project(camera)
            sb.copy(b).project(camera)
            if (!isFiniteScreen(sa) && !isFiniteScreen(sb)) continue

            const ax = ((sa.x + 1) / 2) * size.width
            const ay = ((-sa.y + 1) / 2) * size.height
            const bx = ((sb.x + 1) / 2) * size.width
            const by = ((-sb.y + 1) / 2) * size.height
            const closest = closestOnSegment(mx, my, ax, ay, bx, by)
            if (closest.dist >= bestDist) continue

            bestDist = closest.dist
            best = {
              kind: 'curve',
              point: [
                p0[0] + (p1[0] - p0[0]) * closest.t,
                p0[1] + (p1[1] - p0[1]) * closest.t,
                p0[2] + (p1[2] - p0[2]) * closest.t,
              ],
              mode: trace.mode,
              color: trace.color,
              marker: 'point',
            }
          }
        }
      }
      return best ? { hit: best, dist: bestDist } : null
    }

    const findScale = (mx: number, my: number) => {
      let bestDist = PIXEL_RADIUS
      let best: {
        axis: 'x' | 'y' | 'z'
        value: number
        label: string
        dist: number
      } | null = null

      for (const tick of ticks) {
        const candidates: Array<{ axis: 'x' | 'y' | 'z'; a: [number, number, number]; b: [number, number, number] }> = [
          { axis: 'x', a: [tick.value, -extent, 0], b: [tick.value, extent, 0] },
          { axis: 'y', a: [-extent, tick.value, 0], b: [extent, tick.value, 0] },
        ]
        if (!flat) {
          candidates.push(
            { axis: 'x', a: [tick.value, 0, -extent], b: [tick.value, 0, extent] },
            { axis: 'y', a: [0, tick.value, -extent], b: [0, tick.value, extent] },
            { axis: 'z', a: [-extent, 0, tick.value], b: [extent, 0, tick.value] },
            { axis: 'z', a: [0, -extent, tick.value], b: [0, extent, tick.value] },
          )
        }

        for (const c of candidates) {
          const pa = project(c.a[0], c.a[1], c.a[2])
          const pb = project(c.b[0], c.b[1], c.b[2])
          if (!pa || !pb) continue
          const closest = closestOnSegment(mx, my, pa.sx, pa.sy, pb.sx, pb.sy)
          if (closest.dist >= bestDist) continue
          bestDist = closest.dist
          best = { axis: c.axis, value: tick.value, label: tick.label, dist: closest.dist }
        }
      }
      return best
    }

    const snapCurveToScale = (
      axis: 'x' | 'y' | 'z',
      value: number,
      nearPoint: [number, number, number] | null,
    ): HoverHit | null => {
      let best: { point: [number, number, number]; color: string; mode: '2d' | '3d'; err: number } | null = null

      for (const trace of visible) {
        for (const segment of trace.segments) {
          for (let i = 0; i < segment.length - 1; i += 1) {
            const p0 = segment[i]
            const p1 = segment[i + 1]
            const a0 = axis === 'x' ? p0[0] : axis === 'y' ? p0[1] : p0[2]
            const a1 = axis === 'x' ? p1[0] : axis === 'y' ? p1[1] : p1[2]
            const da0 = a0 - value
            const da1 = a1 - value
            let t: number | null = null
            if (Math.abs(da0) < 1e-9) t = 0
            else if (Math.abs(da1) < 1e-9) t = 1
            else if (da0 * da1 <= 0 && Math.abs(a1 - a0) > 1e-12) {
              t = da0 / (da0 - da1)
            }
            if (t === null) continue
            t = Math.max(0, Math.min(1, t))
            const point: [number, number, number] = [
              p0[0] + (p1[0] - p0[0]) * t,
              p0[1] + (p1[1] - p0[1]) * t,
              p0[2] + (p1[2] - p0[2]) * t,
            ]
            const err = Math.abs((axis === 'x' ? point[0] : axis === 'y' ? point[1] : point[2]) - value)
            const nearBonus = nearPoint
              ? Math.hypot(point[0] - nearPoint[0], point[1] - nearPoint[1], point[2] - nearPoint[2])
              : 0
            const score = err + nearBonus * 0.05
            if (!best || score < best.err) {
              best = { point, color: trace.color, mode: trace.mode, err: score }
            }
          }
        }
      }

      if (!best) return null
      return {
        kind: 'snap',
        point: best.point,
        mode: best.mode,
        color: best.color,
        marker: 'cross',
        scaleAxis: axis,
        scaleValue: value,
      }
    }

    const onMove = (event: PointerEvent) => {
      if (event.buttons !== 0) return

      const rect = el.getBoundingClientRect()
      const mx = event.clientX - rect.left
      const my = event.clientY - rect.top

      // While a value is pinned, keep its tip; only allow subtle scale-line highlight.
      if (pin) {
        const scale = findScale(mx, my)
        if (scale && scale.dist <= PIXEL_RADIUS) {
          onScaleHighlight({ axis: scale.axis, value: scale.value })
        } else {
          onScaleHighlight(null)
        }
        setHover(null)
        return
      }

      const scale = findScale(mx, my)
      const curve = findCurve(mx, my)

      if (scale && curve && scale.dist <= PIXEL_RADIUS && curve.dist <= PIXEL_RADIUS) {
        const snapped = snapCurveToScale(scale.axis, scale.value, curve.hit.point)
        if (snapped) {
          setHover(snapped)
          onScaleHighlight({ axis: scale.axis, value: scale.value })
          return
        }
      }

      if (scale && scale.dist <= PIXEL_RADIUS) {
        const labelPos: [number, number, number] =
          scale.axis === 'x'
            ? [scale.value, 0, 0]
            : scale.axis === 'y'
              ? [0, scale.value, 0]
              : [0, 0, scale.value]
        setHover({
          kind: 'scale',
          point: labelPos,
          mode: flat ? '2d' : '3d',
          color: hoverNeutral,
          marker: 'cross',
          scaleLabel: scale.label,
          scaleAxis: scale.axis,
          scaleValue: scale.value,
        })
        onScaleHighlight({ axis: scale.axis, value: scale.value })
        return
      }

      if (curve) {
        setHover(curve.hit)
        onScaleHighlight(null)
        return
      }

      setHover(null)
      onScaleHighlight(null)
    }

    const onClick = (event: MouseEvent) => {
      if (event.button !== 0) return
      const rect = el.getBoundingClientRect()
      const mx = event.clientX - rect.left
      const my = event.clientY - rect.top

      // Re-evaluate quickly for click target
      const scale = findScale(mx, my)
      const curve = findCurve(mx, my)

      let next: HoverHit | null = null
      if (scale && curve && scale.dist <= PIXEL_RADIUS && curve.dist <= PIXEL_RADIUS) {
        next = snapCurveToScale(scale.axis, scale.value, curve.hit.point)
      } else if (curve && curve.dist <= PIXEL_RADIUS) {
        next = curve.hit
      } else if (scale && scale.dist <= PIXEL_RADIUS) {
        // Scale-only click: pin the scale label
        const labelPos: [number, number, number] =
          scale.axis === 'x'
            ? [scale.value, 0, 0]
            : scale.axis === 'y'
              ? [0, scale.value, 0]
              : [0, 0, scale.value]
        next = {
          kind: 'scale',
          point: labelPos,
          mode: flat ? '2d' : '3d',
          color: hoverNeutral,
          marker: 'cross',
          scaleLabel: scale.label,
          scaleAxis: scale.axis,
          scaleValue: scale.value,
        }
      }

      if (next) {
        setPin(next)
        setHover(null)
      } else {
        setPin(null)
      }
    }

    const onLeave = () => {
      setHover(null)
      onScaleHighlight(null)
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('click', onClick)
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('click', onClick)
    }
  }, [camera, extent, flat, gl, hoverNeutral, onScaleHighlight, pin, size.height, size.width, ticks, traces])

  const active = pin ?? hover
  if (!active) return null

  return <HitMarker hit={active} pinned={Boolean(pin)} />
}

function HitMarker({
  hit,
  pinned,
}: {
  hit: HoverHit
  pinned: boolean
}) {
  const [x, y, z] = hit.point
  const crossSize = Math.max(0.08, Math.hypot(x, y, z) * 0.02 + 0.06)

  return (
    <group position={hit.point}>
      {hit.marker === 'cross' ? (
        <group rotation={[0, 0, Math.PI / 4]}>
          <Line
            points={[[-crossSize, 0, 0], [crossSize, 0, 0]]}
            color={hit.color}
            lineWidth={1.5}
          />
          <Line
            points={[[0, -crossSize, 0], [0, crossSize, 0]]}
            color={hit.color}
            lineWidth={1.5}
          />
          {hit.mode === '3d' && (
            <Line
              points={[[0, 0, -crossSize], [0, 0, crossSize]]}
              color={hit.color}
              lineWidth={1.5}
            />
          )}
        </group>
      ) : (
        <mesh>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color={hit.color} depthTest={false} />
        </mesh>
      )}
      <Html center style={{ pointerEvents: 'none' }} zIndexRange={[100, 0]}>
        <div
          className={`${styles.tip} ${pinned ? styles.pinned : ''}`}
          style={{ borderColor: hit.color }}
        >
          {hit.kind === 'scale' && hit.scaleLabel ? (
            <div className={styles.row}>{hit.scaleLabel}</div>
          ) : (
            <>
              <div className={styles.row}>X {x.toFixed(2)}</div>
              <div className={styles.row}>Y {y.toFixed(2)}</div>
              {hit.mode === '3d' && (
                <div className={styles.row}>Z {z.toFixed(2)}</div>
              )}
            </>
          )}
        </div>
      </Html>
    </group>
  )
}

function isFiniteScreen(v: Vector3): boolean {
  return Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z) && Math.abs(v.z) <= 1
}

function closestOnSegment(
  px: number,
  py: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
): { dist: number; t: number } {
  const dx = bx - ax
  const dy = by - ay
  const len2 = dx * dx + dy * dy
  if (len2 < 1e-8) {
    return { dist: Math.hypot(px - ax, py - ay), t: 0 }
  }
  let t = ((px - ax) * dx + (py - ay) * dy) / len2
  t = Math.max(0, Math.min(1, t))
  return { dist: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t }
}
