export function axisBoundsFromRange(tMin: number, tMax: number): { axisMin: number; axisMax: number } {
  const lo = Math.min(tMin, tMax)
  const hi = Math.max(tMin, tMax)
  const span = hi - lo || Math.max(Math.abs(hi), 1)
  const pad = span * 0.12
  return { axisMin: lo - pad, axisMax: hi + pad }
}

export function normalizeDomain(
  axisMin: number,
  axisMax: number,
  tMin: number,
  tMax: number,
): { axisMin: number; axisMax: number; tMin: number; tMax: number } {
  let aMin = Number.isFinite(axisMin) ? axisMin : 0
  let aMax = Number.isFinite(axisMax) ? axisMax : 1
  if (aMin > aMax) [aMin, aMax] = [aMax, aMin]
  if (aMin === aMax) aMax = aMin + 1

  const span = aMax - aMin
  const minSpan = Math.max(span * 0.002, 1e-9)

  let lo = Number.isFinite(tMin) ? tMin : aMin
  let hi = Number.isFinite(tMax) ? tMax : aMax
  if (lo > hi) [lo, hi] = [hi, lo]

  lo = Math.max(aMin, Math.min(lo, aMax - minSpan))
  hi = Math.min(aMax, Math.max(hi, aMin + minSpan))
  if (hi - lo < minSpan) {
    hi = Math.min(aMax, lo + minSpan)
    lo = Math.max(aMin, hi - minSpan)
  }

  return { axisMin: aMin, axisMax: aMax, tMin: lo, tMax: hi }
}

export function clampToAxis(value: number, axisMin: number, axisMax: number): number {
  return Math.max(axisMin, Math.min(axisMax, value))
}
