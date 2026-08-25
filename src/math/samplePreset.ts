import { mergeBounds, sampleTrace } from './engine'
import type { PlotPreset } from './presets'
import type { ScaleSystem } from './scale'

type SampledPresetTrace = {
  name: string
  color: string
  lineWidth: number
  visible: boolean
  mode: '2d' | '3d'
  segments: [number, number, number][][]
}

type SampledPreset = {
  traces: SampledPresetTrace[]
  bounds: { min: [number, number, number]; max: [number, number, number] } | null
  flat: boolean
}

export function samplePresetPlot(
  preset: PlotPreset,
  scaleSystem: ScaleSystem = 'linear',
  maxSamples = 280,
): SampledPreset {
  const samples = Math.min(preset.samples, maxSamples)
  const traces: SampledPresetTrace[] = preset.traces.map((trace) => {
    const result = sampleTrace({
      xExpr: trace.xExpr,
      yExpr: trace.yExpr,
      zExpr: trace.mode === '2d' ? '0' : trace.zExpr,
      paramName: preset.paramName,
      tMin: preset.tMin,
      tMax: preset.tMax,
      samples,
      scaleSystem,
    })
    return {
      name: trace.name,
      color: trace.color,
      lineWidth: trace.lineWidth,
      visible: trace.visible,
      mode: trace.mode,
      segments: result.segments,
    }
  })

  const visible = traces.filter((trace) => trace.visible)
  const flat = visible.length > 0 && visible.every((trace) => trace.mode === '2d')

  const boundsList = preset.traces.map((trace, index) => {
    if (!trace.visible) return null
    const segs = traces[index]?.segments ?? []
    if (segs.length === 0) return null
    let min: [number, number, number] | null = null
    let max: [number, number, number] | null = null
    for (const seg of segs) {
      for (const [x, y, z] of seg) {
        if (!min || !max) {
          min = [x, y, z]
          max = [x, y, z]
        } else {
          min[0] = Math.min(min[0], x)
          min[1] = Math.min(min[1], y)
          min[2] = Math.min(min[2], z)
          max[0] = Math.max(max[0], x)
          max[1] = Math.max(max[1], y)
          max[2] = Math.max(max[2], z)
        }
      }
    }
    return min && max ? { min, max } : null
  })

  return {
    traces,
    bounds: mergeBounds(boundsList),
    flat,
  }
}
