import { formatScaleValue, type ScaleSystem } from './scale'

const PI = Math.PI

function evalPiExpression(text: string): number | null {
  const s = text
    .trim()
    .replace(/,/g, '.')
    .replace(/π/g, 'pi')
    .replace(/\s+/g, '')
    .toLowerCase()

  if (!s) return null
  if (s === 'pi') return PI
  if (s === '-pi') return -PI

  const div = /^(-?\d+(?:\.\d+)?)\*?pi\/(\d+(?:\.\d+)?)$/.exec(s)
  if (div) return (Number(div[1]) * PI) / Number(div[2])

  const mul = /^(-?\d+(?:\.\d+)?)\*?pi$/.exec(s)
  if (mul) return Number(mul[1]) * PI

  const over = /^pi\/(\d+(?:\.\d+)?)$/.exec(s)
  if (over) return PI / Number(over[1])

  const negOver = /^-pi\/(\d+(?:\.\d+)?)$/.exec(s)
  if (negOver) return -PI / Number(negOver[1])

  return null
}

export function parseDomainInput(text: string): number | null {
  const trimmed = text.trim()
  if (!trimmed) return null

  const piVal = evalPiExpression(trimmed)
  if (piVal !== null && Number.isFinite(piVal)) return piVal

  const normalized = trimmed.replace(/,/g, '.')
  const n = Number(normalized)
  return Number.isFinite(n) ? n : null
}

export function formatDomainInput(value: number, system: ScaleSystem): string {
  return formatScaleValue(value, system)
}
