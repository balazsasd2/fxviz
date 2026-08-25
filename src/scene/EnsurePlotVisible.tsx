import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import type { PerspectiveCamera } from 'three'
import { Vector3 } from 'three'
import { usePlotStore } from '../store/plotStore'
import type { PlotBounds } from './cameraFit'
import {
  applyZoom,
  cameraDistanceRatio,
  followPlayCamera,
  gentleZoomStep,
  snapZoomToBounds,
} from './cameraFit'

type OrbitLike = {
  target: Vector3
  update?: () => void
}

type EnsurePlotVisibleProps = {
  bounds: PlotBounds | null
  flat: boolean
}

export function EnsurePlotVisible({ bounds, flat }: EnsurePlotVisibleProps) {
  const { camera, controls } = useThree()
  const lastSnapNonce = useRef(0)
  void flat

  useFrame(() => {
    if (!bounds) return

    const state = usePlotStore.getState()
    const persp = camera as PerspectiveCamera
    const orbit = controls as OrbitLike | null
    if (!orbit?.target) return

    if (state.playZoomSnapNonce !== lastSnapNonce.current) {
      lastSnapNonce.current = state.playZoomSnapNonce
      snapZoomToBounds(persp, orbit, bounds)
      return
    }

    if (state.domainPlaying) {
      followPlayCamera(persp, orbit, bounds)
      return
    }

    if (!state.domainDragging) return

    const ratio = cameraDistanceRatio(persp, bounds)
    const step = gentleZoomStep(ratio)
    if (Math.abs(step - 1) < 0.0001) return

    applyZoom(persp, orbit.target, step)
    orbit.update?.()
  })

  return null
}
