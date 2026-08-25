import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { mergeBounds, sampleTrace, type FieldErrors, type SampledTrace } from './engine'
import type { ScaleSystem } from './scale'
import type { Trace } from '../store/plotStore'
import { usePlotStore } from '../store/plotStore'

export type SampledTraceView = {
  id: string
  name: string
  color: string
  lineWidth: number
  visible: boolean
  mode: Trace['mode']
  segments: [number, number, number][][]
  errors: FieldErrors
}

export type SampledPlot = {
  traces: SampledTraceView[]
  bounds: { min: [number, number, number]; max: [number, number, number] } | null
}

type CacheEntry = {
  segments: [number, number, number][][]
  bounds: SampledTrace['bounds']
  scaleSystem: ScaleSystem
}

function sampleNow(
  traces: Trace[],
  paramName: string,
  tMin: number,
  tMax: number,
  samples: number,
  scaleSystem: ScaleSystem,
  cache: Map<string, CacheEntry>,
): SampledPlot {
  const views: SampledTraceView[] = traces.map((trace) => {
    const result = sampleTrace({
      xExpr: trace.xExpr,
      yExpr: trace.yExpr,
      zExpr: trace.mode === '2d' ? '0' : trace.zExpr,
      paramName,
      tMin,
      tMax,
      samples,
      scaleSystem,
    })

    const hasError = Boolean(result.errors.x || result.errors.y || result.errors.z)
    const cached = cache.get(trace.id)
    const cacheOk = cached && cached.scaleSystem === scaleSystem
    const keepPrevious = (hasError || result.segments.length === 0) && cacheOk
    const segments = keepPrevious && cached ? cached.segments : result.segments

    if (!hasError && result.segments.length > 0) {
      cache.set(trace.id, {
        segments: result.segments,
        bounds: result.bounds,
        scaleSystem,
      })
    }

    return {
      id: trace.id,
      name: trace.name,
      color: trace.color,
      lineWidth: trace.lineWidth,
      visible: trace.visible,
      mode: trace.mode,
      segments,
      errors: result.errors,
    }
  })

  const liveIds = new Set(traces.map((trace) => trace.id))
  for (const id of [...cache.keys()]) {
    if (!liveIds.has(id)) cache.delete(id)
  }

  return {
    traces: views,
    bounds: mergeBounds(views.map((view) => cache.get(view.id)?.bounds ?? null)),
  }
}

export function useSampledPlot(): SampledPlot {
  const traces = usePlotStore((s) => s.traces)
  const paramName = usePlotStore((s) => s.paramName)
  const tMin = usePlotStore((s) => s.tMin)
  const tMax = usePlotStore((s) => s.tMax)
  const samples = usePlotStore((s) => s.samples)
  const scaleSystem = usePlotStore((s) => s.scaleSystem)
  const cacheRef = useRef(new Map<string, CacheEntry>())

  const sample = () =>
    sampleNow(traces, paramName, tMin, tMax, samples, scaleSystem, cacheRef.current)

  const [plot, setPlot] = useState<SampledPlot>(sample)

  // Live resample while dragging the domain axis or changing scale/samples.
  useLayoutEffect(() => {
    setPlot(sample())
  }, [tMin, tMax, samples, scaleSystem])

  // Debounce formula edits — domain changes are handled above immediately.
  useEffect(() => {
    const timer = window.setTimeout(() => setPlot(sample()), 150)
    return () => window.clearTimeout(timer)
  }, [traces, paramName])

  return plot
}
