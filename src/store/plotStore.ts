import { create } from 'zustand'
import { axisBoundsFromRange, normalizeDomain } from '../math/domain'
import {
  convertDomainValue,
  type ScaleSystem,
} from '../math/scale'
import { getPreset, TRACE_COLORS, type PresetId, type TraceMode } from '../math/presets'

export type { TraceMode, ScaleSystem }

export type Trace = {
  id: string
  name: string
  xExpr: string
  yExpr: string
  zExpr: string
  color: string
  visible: boolean
  lineWidth: number
  mode: TraceMode
}

type PlotState = {
  presetId: PresetId
  paramName: string
  axisMin: number
  axisMax: number
  tMin: number
  tMax: number
  samples: number
  traces: Trace[]
  showAxes: boolean
  showGrid: boolean
  scaleSystem: ScaleSystem
  fitNonce: number
  /** True while the user drags the domain range on the axis below the plot. */
  domainDragging: boolean
  /** True while the domain Play animation is running. */
  domainPlaying: boolean
  /** Bumped to trigger an instant zoom-only fit at Play start. */
  playZoomSnapNonce: number
}

type DomainPatch = Partial<Pick<PlotState, 'axisMin' | 'axisMax' | 'tMin' | 'tMax' | 'samples'>>

type PlotActions = {
  setParamName: (paramName: string) => void
  setDomain: (patch: DomainPatch) => void
  setShowAxes: (showAxes: boolean) => void
  setShowGrid: (showGrid: boolean) => void
  setScaleSystem: (scaleSystem: ScaleSystem) => void
  updateTrace: (id: string, patch: Partial<Trace>) => void
  addTrace: (mode: TraceMode) => void
  removeTrace: (id: string) => void
  applyPreset: (id: PresetId) => void
  requestFit: () => void
  setDomainDragging: (domainDragging: boolean) => void
  setDomainPlaying: (domainPlaying: boolean) => void
  requestPlayZoomSnap: () => void
}

function uid(): string {
  return crypto.randomUUID()
}

function tracesFromPreset(id: PresetId): Trace[] {
  return getPreset(id).traces.map((trace) => ({ ...trace, id: uid() }))
}

const initial = getPreset('helix')
const initialBounds = axisBoundsFromRange(initial.tMin, initial.tMax)

export const usePlotStore = create<PlotState & PlotActions>((set, get) => ({
  presetId: 'helix',
  paramName: initial.paramName,
  axisMin: initialBounds.axisMin,
  axisMax: initialBounds.axisMax,
  tMin: initial.tMin,
  tMax: initial.tMax,
  samples: initial.samples,
  traces: tracesFromPreset('helix'),
  showAxes: true,
  showGrid: true,
  scaleSystem: 'linear',
  fitNonce: 0,
  domainDragging: false,
  domainPlaying: false,
  playZoomSnapNonce: 0,

  setParamName: (paramName) => set({ paramName }),
  setDomainDragging: (domainDragging) => set({ domainDragging }),
  setDomainPlaying: (domainPlaying) => set({ domainPlaying }),
  requestPlayZoomSnap: () => set({ playZoomSnapNonce: get().playZoomSnapNonce + 1 }),
  setDomain: (patch) => {
    const current = get()
    const merged = { ...current, ...patch }
    const normalized = normalizeDomain(
      merged.axisMin,
      merged.axisMax,
      merged.tMin,
      merged.tMax,
    )
    set({
      ...patch,
      ...normalized,
      samples: patch.samples ?? current.samples,
    })
  },
  setShowAxes: (showAxes) => set({ showAxes }),
  setShowGrid: (showGrid) => set({ showGrid }),
  setScaleSystem: (scaleSystem) => {
    const prev = get().scaleSystem
    if (prev === scaleSystem) return
    const convert = (value: number) => convertDomainValue(value, prev, scaleSystem)
    set({
      scaleSystem,
      axisMin: convert(get().axisMin),
      axisMax: convert(get().axisMax),
      tMin: convert(get().tMin),
      tMax: convert(get().tMax),
      fitNonce: get().fitNonce + 1,
    })
  },
  updateTrace: (id, patch) =>
    set({
      traces: get().traces.map((trace) => (trace.id === id ? { ...trace, ...patch } : trace)),
      ...(patch.mode ? { fitNonce: get().fitNonce + 1 } : {}),
    }),
  addTrace: (mode) => {
    const { traces, paramName } = get()
    const color = TRACE_COLORS[traces.length % TRACE_COLORS.length]
    const is2d = mode === '2d'
    set({
      traces: [
        ...traces,
        {
          id: uid(),
          name: `Görbe ${traces.length + 1}`,
          xExpr: is2d ? paramName : `cos(${paramName})`,
          yExpr: is2d ? `sin(${paramName})` : `sin(${paramName})`,
          zExpr: is2d ? '0' : paramName,
          color,
          visible: true,
          lineWidth: 1.25,
          mode,
        },
      ],
      fitNonce: get().fitNonce + 1,
    })
  },
  removeTrace: (id) => {
    const { traces } = get()
    if (traces.length <= 1) return
    set({ traces: traces.filter((trace) => trace.id !== id) })
  },
  applyPreset: (id) => {
    const preset = getPreset(id)
    const system = get().scaleSystem
    const tMin = convertDomainValue(preset.tMin, 'linear', system)
    const tMax = convertDomainValue(preset.tMax, 'linear', system)
    const bounds = axisBoundsFromRange(tMin, tMax)
    set({
      presetId: id,
      paramName: preset.paramName,
      axisMin: bounds.axisMin,
      axisMax: bounds.axisMax,
      tMin,
      tMax,
      samples: preset.samples,
      traces: tracesFromPreset(id),
      fitNonce: get().fitNonce + 1,
    })
  },
  requestFit: () => set({ fitNonce: get().fitNonce + 1 }),
}))

export function is2DView(traces: { mode: TraceMode; visible: boolean }[]): boolean {
  const visible = traces.filter((trace) => trace.visible)
  return visible.length > 0 && visible.every((trace) => trace.mode === '2d')
}
