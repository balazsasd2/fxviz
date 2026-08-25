import { useCallback, useEffect, useRef, useState } from 'react'
import { usePlotStore } from '../../store/plotStore'

export function useDomainPlay() {
  const tMin = usePlotStore((s) => s.tMin)
  const tMax = usePlotStore((s) => s.tMax)
  const setDomain = usePlotStore((s) => s.setDomain)
  const setDomainPlaying = usePlotStore((s) => s.setDomainPlaying)
  const requestPlayZoomSnap = usePlotStore((s) => s.requestPlayZoomSnap)

  const [durationSec, setDurationSec] = useState(10)
  const [isPlaying, setIsPlaying] = useState(false)
  const rafRef = useRef<number | null>(null)
  const startupRef = useRef<number[]>([])
  const runRef = useRef(0)

  const cancelStartup = useCallback(() => {
    for (const id of startupRef.current) cancelAnimationFrame(id)
    startupRef.current = []
  }, [])

  const stop = useCallback(() => {
    runRef.current += 1
    cancelStartup()
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setIsPlaying(false)
    setDomainPlaying(false)
  }, [cancelStartup, setDomainPlaying])

  const startPlay = useCallback(() => {
    if (isPlaying) return

    const startMin = tMin
    const endMax = tMax
    if (!(endMax > startMin)) return

    const durationMs = Math.max(0.5, durationSec) * 1000
    const runId = runRef.current + 1
    runRef.current = runId

    cancelStartup()
    setIsPlaying(true)
    setDomainPlaying(true)
    setDomain({ tMin: startMin, tMax: startMin })

    let t0 = performance.now()

    function tick(now: number) {
      if (runRef.current !== runId) return

      const linear = Math.min(1, (now - t0) / durationMs)
      const currentMax = startMin + linear * (endMax - startMin)
      setDomain({ tMin: startMin, tMax: currentMax })

      if (linear < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        setDomain({ tMin: startMin, tMax: endMax })
        setIsPlaying(false)
        setDomainPlaying(false)
        rafRef.current = null
      }
    }

    const id1 = requestAnimationFrame(() => {
      if (runRef.current !== runId) return
      const id2 = requestAnimationFrame(() => {
        if (runRef.current !== runId) return
        requestPlayZoomSnap()
        t0 = performance.now()
        rafRef.current = requestAnimationFrame(tick)
      })
      startupRef.current.push(id2)
    })
    startupRef.current.push(id1)
  }, [
    cancelStartup,
    durationSec,
    isPlaying,
    requestPlayZoomSnap,
    setDomain,
    setDomainPlaying,
    tMax,
    tMin,
  ])

  const togglePlay = useCallback(() => {
    if (isPlaying) stop()
    else startPlay()
  }, [isPlaying, startPlay, stop])

  useEffect(() => () => stop(), [stop])

  return {
    durationSec,
    setDurationSec,
    isPlaying,
    startPlay,
    stop,
    togglePlay,
  }
}
