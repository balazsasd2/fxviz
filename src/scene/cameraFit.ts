import type { PerspectiveCamera } from 'three'
import { Vector3 } from 'three'
import { plotExtent } from '../math/engine'

export type PlotBounds = {
  min: [number, number, number]
  max: [number, number, number]
}

const CORNERS = Array.from({ length: 8 }, () => new Vector3())
const _projected = new Vector3()

const ZOOM_BLEND = 0.0015
const ZOOM_STEP_OUT_CAP = 1.0025
const ZOOM_STEP_IN_CAP = 1 / ZOOM_STEP_OUT_CAP

const FILL_NDC = 0.88
const OUT_MARGIN = 1.06
const IN_NDC = 0.52

function fillCorners(bounds: PlotBounds): Vector3[] {
  const { min, max } = bounds
  CORNERS[0].set(min[0], min[1], min[2])
  CORNERS[1].set(max[0], min[1], min[2])
  CORNERS[2].set(min[0], max[1], min[2])
  CORNERS[3].set(max[0], max[1], min[2])
  CORNERS[4].set(min[0], min[1], max[2])
  CORNERS[5].set(max[0], min[1], max[2])
  CORNERS[6].set(min[0], max[1], max[2])
  CORNERS[7].set(max[0], max[1], max[2])
  return CORNERS
}

/** Max |NDC| among bounds corners from the current camera view. */
export function maxNdcExtent(camera: PerspectiveCamera, bounds: PlotBounds): number {
  camera.updateMatrixWorld()
  let maxNdc = 0
  for (const corner of fillCorners(bounds)) {
    _projected.copy(corner).project(camera)
    maxNdc = Math.max(maxNdc, Math.abs(_projected.x), Math.abs(_projected.y))
  }
  return maxNdc
}

/**
 * Distance multiplier (from orbit target) so bounds fit the current view frustum.
 * Uses the live camera orientation — not world axes or bounds center.
 */
export function viewFitDistanceRatio(
  camera: PerspectiveCamera,
  bounds: PlotBounds,
  fillNdc = FILL_NDC,
  outMargin = OUT_MARGIN,
  inNdc = IN_NDC,
): number {
  const ndc = maxNdcExtent(camera, bounds)
  if (ndc < 1e-8) return 1
  if (ndc > fillNdc) return (ndc / fillNdc) * outMargin
  if (ndc < inNdc) return ndc / fillNdc
  return 1
}

export function boundsCenter(bounds: PlotBounds): Vector3 {
  return new Vector3(
    (bounds.min[0] + bounds.max[0]) / 2,
    (bounds.min[1] + bounds.max[1]) / 2,
    (bounds.min[2] + bounds.max[2]) / 2,
  )
}

function flatFitDistance(
  target: Vector3,
  bounds: PlotBounds,
  tanHalf: number,
  aspect: number,
): number {
  const needW = Math.max(target.x - bounds.min[0], bounds.max[0] - target.x, 0.01)
  const needH = Math.max(target.y - bounds.min[1], bounds.max[1] - target.y, 0.01)
  return Math.max(needW / (tanHalf * aspect), needH / tanHalf)
}

/** For full camera reset (manual fit) — repositions view, not view-preserving zoom. */
export function idealCameraDistance(
  bounds: PlotBounds,
  flat: boolean,
  camera: PerspectiveCamera,
  viewport: { width: number; height: number },
  target = boundsCenter(bounds),
  margin = 1.12,
): number {
  const fov = (camera.fov * Math.PI) / 180
  const tanHalf = Math.tan(fov / 2)
  const aspect = viewport.width / Math.max(viewport.height, 1)

  if (flat) {
    const dx = Math.max(bounds.max[0] - bounds.min[0], 0.05)
    const dy = Math.max(bounds.max[1] - bounds.min[1], 0.05)
    const half = Math.max(dx, dy) * 0.62
    const fromSize = half / Math.max(tanHalf, 1e-6)
    const fromTarget = flatFitDistance(target, bounds, tanHalf, aspect)
    return Math.max(fromSize, fromTarget, 0.5) * margin
  }

  const ext = plotExtent(bounds)
  const radius = Math.max(ext * 0.55, 0.05)
  const minDist = radius / Math.max(tanHalf * Math.min(1, aspect), 1e-6)
  return Math.max(minDist, ext * 0.85) * margin
}

type OrbitLike = {
  target: Vector3
  update?: () => void
}

/** Full reset — new viewpoint + distance (Kamera visszaállítása). */
export function applyOptimalCamera(
  camera: PerspectiveCamera,
  orbit: OrbitLike | null,
  bounds: PlotBounds | null,
  flat: boolean,
  viewport: { width: number; height: number },
): void {
  if (!bounds) return

  const center = boundsCenter(bounds)

  if (flat) {
    const dist = idealCameraDistance(bounds, flat, camera, viewport, center)
    camera.up.set(0, 1, 0)
    camera.position.set(center.x, center.y, dist)
    camera.lookAt(center.x, center.y, 0)
    orbit?.target.set(center.x, center.y, 0)
  } else {
    const ext = plotExtent(bounds)
    camera.up.set(0, 0, 1)
    camera.position.set(center.x + ext * 0.75, center.y - ext * 0.95, center.z + ext * 0.55)
    camera.lookAt(center)
    orbit?.target.copy(center)
  }

  camera.updateProjectionMatrix()
  orbit?.update?.()
}

/** Instant zoom to fit bounds from the current view — keeps target and direction. */
export function snapZoomToBounds(
  camera: PerspectiveCamera,
  orbit: OrbitLike,
  bounds: PlotBounds,
): void {
  const ratio = viewFitDistanceRatio(camera, bounds)
  if (Math.abs(ratio - 1) < 0.001) return
  applyZoom(camera, orbit.target, ratio)
  orbit.update?.()
}

/** During Play: zoom along current view as bounds grow. */
export function followPlayCamera(
  camera: PerspectiveCamera,
  orbit: OrbitLike,
  bounds: PlotBounds,
  distAlpha = 0.22,
): void {
  const ratio = viewFitDistanceRatio(camera, bounds)
  if (ratio <= 1.002) return
  const step = 1 + (ratio - 1) * distAlpha
  applyZoom(camera, orbit.target, step)
  orbit.update?.()
}

export function cameraDistanceRatio(
  camera: PerspectiveCamera,
  bounds: PlotBounds,
): number {
  return viewFitDistanceRatio(camera, bounds, FILL_NDC, OUT_MARGIN, IN_NDC)
}

export function gentleZoomStep(targetRatio: number): number {
  if (targetRatio > 1.002) {
    const raw = 1 + (targetRatio - 1) * ZOOM_BLEND
    return Math.min(raw, ZOOM_STEP_OUT_CAP)
  }
  if (targetRatio < 0.998) {
    const raw = 1 - (1 - targetRatio) * ZOOM_BLEND
    return Math.max(raw, ZOOM_STEP_IN_CAP)
  }
  return 1
}

/** Dolly along the camera↔target axis (OrbitControls-compatible). */
export function applyZoom(
  camera: PerspectiveCamera,
  target: Vector3,
  factor: number,
): void {
  if (Math.abs(factor - 1) < 1e-6) return
  camera.position.sub(target).multiplyScalar(factor).add(target)
  camera.updateProjectionMatrix()
}
