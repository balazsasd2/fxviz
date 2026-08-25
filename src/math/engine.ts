import { all, create } from 'mathjs'
import type { ScaleSystem } from './scale'

function createMath() {
  return create(all, { number: 'number' })
}

export const math = createMath()

const mathDegree = createMath()

function toNum(x: unknown): number {
  return typeof x === 'number' ? x : Number(x)
}

const DEG = Math.PI / 180
const RAD = 180 / Math.PI

mathDegree.import(
  {
    sin: (x: unknown) => Math.sin(toNum(x) * DEG),
    cos: (x: unknown) => Math.cos(toNum(x) * DEG),
    tan: (x: unknown) => Math.tan(toNum(x) * DEG),
    asin: (x: unknown) => Math.asin(toNum(x)) * RAD,
    acos: (x: unknown) => Math.acos(toNum(x)) * RAD,
    atan: (x: unknown) => Math.atan(toNum(x)) * RAD,
    atan2: (y: unknown, x: unknown) => Math.atan2(toNum(y), toNum(x)) * RAD,
    sec: (x: unknown) => 1 / Math.cos(toNum(x) * DEG),
    csc: (x: unknown) => 1 / Math.sin(toNum(x) * DEG),
    cot: (x: unknown) => 1 / Math.tan(toNum(x) * DEG),
  },
  { override: true },
)

function engineFor(system: ScaleSystem) {
  return system === 'degree' ? mathDegree : math
}

export const MATH_CONSTANTS: Record<string, number> = {
  pi: Math.PI,
  e: Math.E,
  tau: Math.PI * 2,
  phi: (1 + Math.sqrt(5)) / 2,
}

function makeScope(paramName: string, value: number): Record<string, number> {
  return {
    ...MATH_CONSTANTS,
    t: value,
    z: value,
    [paramName]: value,
  }
}

type CompiledExpr = {
  evaluate: (scope: Record<string, number>) => unknown
}

/** Hungarian `3,14` → `3.14`. Leaves `atan2(y, x)` and `min(1, 2)` alone. */
export function normalizeExpression(expr: string): string {
  return expr.replace(/(\d),(\d)/g, '$1.$2')
}

function formatMathError(message: string): string {
  if (/Too many arguments/i.test(message)) {
    return `${message}. Tizedeshez írhatsz 3,14-et vagy 3.14-et; függvényargumentumoknál legyen szóköz a vessző után (pl. atan2(y, x)).`
  }
  if (/Unit/i.test(message)) {
    return `${message}. A t és z a paraméter értéke; más betűk (m, s, g) mértékegységként értelmeződnek.`
  }
  if (/Undefined symbol/i.test(message)) {
    return `${message}. A független változó t, z, vagy a Paraméter mezőben megadott név.`
  }
  return message
}

function toReal(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value === 'boolean') {
    return value ? 1 : 0
  }
  if (value && typeof value === 'object' && 're' in value && 'im' in value) {
    const c = value as { re: number; im: number }
    if (Number.isFinite(c.re) && Math.abs(c.im) < 1e-10) {
      return c.re
    }
  }
  return null
}

export type FieldErrors = {
  x?: string
  y?: string
  z?: string
}

export type SampledTrace = {
  segments: [number, number, number][][]
  errors: FieldErrors
  bounds: { min: [number, number, number]; max: [number, number, number] } | null
}

function compileField(
  expr: string,
  required: boolean,
  emptyFallback: CompiledExpr | null,
  system: ScaleSystem,
): { compiled: CompiledExpr | null; error?: string } {
  const trimmed = expr.trim()
  if (!trimmed) {
    if (required) {
      return { compiled: null, error: 'Kötelező mező' }
    }
    return { compiled: emptyFallback }
  }
  try {
    return { compiled: engineFor(system).compile(normalizeExpression(trimmed)) }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return { compiled: null, error: formatMathError(message) }
  }
}

function evalField(
  compiled: CompiledExpr,
  scope: Record<string, number>,
): number | null {
  try {
    return toReal(compiled.evaluate(scope))
  } catch {
    return null
  }
}

function probeField(
  compiled: CompiledExpr,
  scope: Record<string, number>,
): string | undefined {
  try {
    compiled.evaluate(scope)
    return undefined
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return formatMathError(message)
  }
}

export function sampleTrace(options: {
  xExpr: string
  yExpr: string
  zExpr: string
  paramName: string
  tMin: number
  tMax: number
  samples: number
  scaleSystem?: ScaleSystem
}): SampledTrace {
  const {
    xExpr,
    yExpr,
    zExpr,
    paramName,
    tMin,
    tMax,
    samples,
    scaleSystem = 'linear',
  } = options
  const n = Math.max(2, Math.floor(samples))

  const identity: CompiledExpr = {
    evaluate: (scope) => scope[paramName],
  }

  const x = compileField(xExpr, true, null, scaleSystem)
  const y = compileField(yExpr, true, null, scaleSystem)
  const z = compileField(zExpr, false, identity, scaleSystem)

  const errors: FieldErrors = {}
  if (x.error) errors.x = x.error
  if (y.error) errors.y = y.error
  if (z.error) errors.z = z.error

  const probeT =
    Number.isFinite(tMin) && Number.isFinite(tMax) ? (tMin + tMax) / 2 : 0
  const probeScope = makeScope(paramName, probeT)
  if (x.compiled && !errors.x) {
    const probe = probeField(x.compiled, probeScope)
    if (probe) errors.x = probe
  }
  if (y.compiled && !errors.y) {
    const probe = probeField(y.compiled, probeScope)
    if (probe) errors.y = probe
  }
  if (z.compiled && !errors.z) {
    const probe = probeField(z.compiled, probeScope)
    if (probe) errors.z = probe
  }

  if (!x.compiled || !y.compiled || !z.compiled || errors.x || errors.y || errors.z) {
    return { segments: [], errors, bounds: null }
  }

  const span = tMax - tMin
  const segments: [number, number, number][][] = []
  let current: [number, number, number][] = []
  let min: [number, number, number] | null = null
  let max: [number, number, number] | null = null

  for (let i = 0; i < n; i += 1) {
    const t = n === 1 ? tMin : tMin + (span * i) / (n - 1)
    const scope = makeScope(paramName, t)
    const px = evalField(x.compiled, scope)
    const py = evalField(y.compiled, scope)
    const pz = evalField(z.compiled, scope)

    if (px === null || py === null || pz === null) {
      if (current.length >= 2) {
        segments.push(current)
      }
      current = []
      continue
    }

    const point: [number, number, number] = [px, py, pz]
    current.push(point)

    if (!min || !max) {
      min = [...point]
      max = [...point]
    } else {
      min[0] = Math.min(min[0], px)
      min[1] = Math.min(min[1], py)
      min[2] = Math.min(min[2], pz)
      max[0] = Math.max(max[0], px)
      max[1] = Math.max(max[1], py)
      max[2] = Math.max(max[2], pz)
    }
  }

  if (current.length >= 2) {
    segments.push(current)
  }

  return {
    segments,
    errors,
    bounds: min && max ? { min, max } : null,
  }
}

export function mergeBounds(
  boundsList: Array<{ min: [number, number, number]; max: [number, number, number] } | null>,
): { min: [number, number, number]; max: [number, number, number] } | null {
  let min: [number, number, number] | null = null
  let max: [number, number, number] | null = null
  for (const b of boundsList) {
    if (!b) continue
    if (!min || !max) {
      min = [...b.min]
      max = [...b.max]
    } else {
      min[0] = Math.min(min[0], b.min[0])
      min[1] = Math.min(min[1], b.min[1])
      min[2] = Math.min(min[2], b.min[2])
      max[0] = Math.max(max[0], b.max[0])
      max[1] = Math.max(max[1], b.max[1])
      max[2] = Math.max(max[2], b.max[2])
    }
  }
  return min && max ? { min, max } : null
}

export function plotExtent(
  bounds: { min: [number, number, number]; max: [number, number, number] } | null,
): number {
  if (!bounds) return 4
  const dx = Math.max(Math.abs(bounds.min[0]), Math.abs(bounds.max[0]))
  const dy = Math.max(Math.abs(bounds.min[1]), Math.abs(bounds.max[1]))
  const dz = Math.max(Math.abs(bounds.min[2]), Math.abs(bounds.max[2]))
  return Math.max(dx, dy, dz, 1) * 1.25
}
