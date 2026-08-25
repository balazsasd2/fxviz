export type ScaleSystem = 'linear' | 'pi' | 'degree'

export type ScaleTick = {
  value: number
  label: string
}

export const SCALE_SYSTEMS: { id: ScaleSystem; label: string }[] = [
  { id: 'linear', label: 'Lineáris (radián)' },
  { id: 'pi', label: 'π-skála (radián)' },
  { id: 'degree', label: 'Fok' },
]

/** Convert domain endpoints when switching into/out of degree mode. */
export function convertDomainValue(
  value: number,
  from: ScaleSystem,
  to: ScaleSystem,
): number {
  if (from === to) return value
  const fromDeg = from === 'degree'
  const toDeg = to === 'degree'
  if (fromDeg === toDeg) return value
  if (toDeg) return (value * 180) / Math.PI
  return (value * Math.PI) / 180
}

/** Target roughly this many major ticks across the visible span. */
const TARGET_TICKS = 8

function niceLinearStep(span: number): number {
  if (!(span > 0) || !Number.isFinite(span)) return 1
  const raw = span / TARGET_TICKS
  const pow = 10 ** Math.floor(Math.log10(raw))
  const n = raw / pow
  const nice = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10
  return nice * pow
}

function pickStep(span: number, candidates: number[]): number {
  if (!(span > 0) || !Number.isFinite(span)) return candidates[candidates.length - 1]
  let best = candidates[0]
  let bestScore = Infinity
  for (const step of candidates) {
    const count = span / step
    const score = Math.abs(count - TARGET_TICKS)
    if (count >= 3 && count <= 24 && score < bestScore) {
      best = step
      bestScore = score
    }
  }
  // If nothing in range, pick closest that still yields at least 2 ticks.
  if (bestScore === Infinity) {
    for (const step of candidates) {
      if (span / step >= 2) best = step
    }
  }
  return best
}

function formatLinear(value: number, step: number): string {
  if (Math.abs(value) < step * 1e-9) return '0'
  const abs = Math.abs(value)
  if (abs >= 1000 || (abs > 0 && abs < 1e-4)) return value.toPrecision(3)
  const decimals = Math.max(0, Math.min(6, Math.ceil(-Math.log10(step) - 1e-12)))
  const rounded = Number(value.toFixed(decimals))
  return String(rounded)
}

function formatPi(value: number): string {
  if (Math.abs(value) < 1e-9) return '0'
  const q = value / Math.PI
  // Match k/12 multiples for finer zoom levels.
  const nearestTwelfth = Math.round(q * 12) / 12
  if (Math.abs(q - nearestTwelfth) > 1e-6) return formatLinear(value, Math.PI / 12)

  const sign = nearestTwelfth < 0 ? '−' : ''
  const a = Math.abs(nearestTwelfth)
  if (a === 0) return '0'
  if (a === 1) return `${sign}π`
  if (Number.isInteger(a)) return `${sign}${a}π`

  // a = num/den in twelfths
  let num = Math.round(a * 12)
  let den = 12
  const g = gcd(num, den)
  num /= g
  den /= g
  if (num === 1) return `${sign}π/${den}`
  return `${sign}${num}π/${den}`
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a)
  let y = Math.abs(b)
  while (y) {
    const t = y
    y = x % y
    x = t
  }
  return x || 1
}

function formatDegree(value: number, step: number): string {
  if (Math.abs(value) < step * 1e-9) return '0°'
  const decimals = step < 1 ? 1 : 0
  const rounded = Number(value.toFixed(decimals))
  return `${rounded}°`
}

export function formatScaleValue(value: number, system: ScaleSystem): string {
  if (system === 'pi') return formatPi(value)
  if (system === 'degree') return formatDegree(value, 1)
  return formatLinear(value, 1)
}

const PI_STEPS = [
  Math.PI / 12,
  Math.PI / 6,
  Math.PI / 4,
  Math.PI / 2,
  Math.PI,
  2 * Math.PI,
  4 * Math.PI,
  8 * Math.PI,
]

const DEG_STEPS = [1, 2, 5, 10, 15, 30, 45, 90, 180, 360, 720]

function emitTicks(
  lo: number,
  hi: number,
  step: number,
  format: (v: number) => string,
  limit = 48,
): ScaleTick[] {
  const start = Math.ceil((lo - step * 1e-9) / step) * step
  const ticks: ScaleTick[] = []
  for (let v = start; v <= hi + step * 1e-9; v += step) {
    const value = Math.abs(v) < step * 1e-9 ? 0 : v
    ticks.push({ value, label: format(value) })
    if (ticks.length > limit) break
  }
  return ticks
}

function ticksLinear(min: number, max: number): ScaleTick[] {
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  const step = niceLinearStep(hi - lo)
  return emitTicks(lo, hi, step, (v) => formatLinear(v, step))
}

function ticksPi(min: number, max: number): ScaleTick[] {
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  const step = pickStep(hi - lo, PI_STEPS)
  return emitTicks(lo, hi, step, formatPi)
}

function ticksDegree(min: number, max: number): ScaleTick[] {
  const lo = Math.min(min, max)
  const hi = Math.max(min, max)
  const step = pickStep(hi - lo, DEG_STEPS)
  return emitTicks(lo, hi, step, (v) => formatDegree(v, step))
}

/**
 * Build ticks for a visible world-space interval.
 * Zoom in → smaller span → finer round steps; zoom out → coarser steps.
 */
export function buildTicks(min: number, max: number, system: ScaleSystem): ScaleTick[] {
  const span = Math.abs(max - min)
  const pad = Math.max(span * 0.02, system === 'degree' ? 0.5 : 1e-6)
  const lo = Math.min(min, max) - pad
  const hi = Math.max(min, max) + pad
  if (system === 'pi') return ticksPi(lo, hi)
  if (system === 'degree') return ticksDegree(lo, hi)
  return ticksLinear(lo, hi)
}
