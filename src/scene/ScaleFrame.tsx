import { Html, Line } from '@react-three/drei'
import type { CSSProperties } from 'react'
import type { ScaleTick } from '../math/scale'
import { useThemeSceneColors } from '../themes/readThemeColors'

export type ScaleHighlight = {
  axis: 'x' | 'y' | 'z'
  value: number
} | null

type ScaleFrameProps = {
  extent: number
  ticks: ScaleTick[]
  flat: boolean
  showAxes: boolean
  showGrid: boolean
  highlight: ScaleHighlight
}

export function ScaleFrame({
  extent,
  ticks,
  flat,
  showAxes,
  showGrid,
  highlight,
}: ScaleFrameProps) {
  const L = extent
  const colors = useThemeSceneColors()

  return (
    <group>
      {showAxes && (
        <>
          <Line points={[[-L, 0, 0], [L, 0, 0]]} color={colors.axisX} lineWidth={1.1} />
          <Line points={[[0, -L, 0], [0, L, 0]]} color={colors.axisY} lineWidth={1.1} />
          {!flat && <Line points={[[0, 0, -L], [0, 0, L]]} color={colors.axisZ} lineWidth={1.1} />}
          <Html position={[L * 1.04, 0, 0]} center style={axisLabel(colors.axisX, colors.labelShadow)}>
            X
          </Html>
          <Html position={[0, L * 1.04, 0]} center style={axisLabel(colors.axisY, colors.labelShadow)}>
            Y
          </Html>
          {!flat && (
            <Html position={[0, 0, L * 1.04]} center style={axisLabel(colors.axisZ, colors.labelShadow)}>
              Z
            </Html>
          )}
        </>
      )}

      {showGrid &&
        ticks.map((tick) => (
          <TickLines
            key={`g-${tick.value}`}
            tick={tick}
            extent={L}
            flat={flat}
            highlight={highlight}
            colors={colors}
          />
        ))}

      {showAxes &&
        ticks.map((tick) => {
          if (Math.abs(tick.value) < 1e-12) return null
          return (
            <group key={`lbl-${tick.value}`}>
              <Html
                position={[tick.value, 0, 0]}
                center
                style={htmlShell}
                zIndexRange={[20, 0]}
              >
                <span style={tickLabelStyle(isHi(highlight, 'x', tick.value), colors)}>
                  {tick.label}
                </span>
              </Html>
              <Html
                position={[0, tick.value, 0]}
                center
                style={htmlShell}
                zIndexRange={[20, 0]}
              >
                <span style={tickLabelStyle(isHi(highlight, 'y', tick.value), colors)}>
                  {tick.label}
                </span>
              </Html>
              {!flat && (
                <Html
                  position={[0, 0, tick.value]}
                  center
                  style={htmlShell}
                  zIndexRange={[20, 0]}
                >
                  <span style={tickLabelStyle(isHi(highlight, 'z', tick.value), colors)}>
                    {tick.label}
                  </span>
                </Html>
              )}
            </group>
          )
        })}
    </group>
  )
}

function TickLines({
  tick,
  extent,
  flat,
  highlight,
  colors,
}: {
  tick: ScaleTick
  extent: number
  flat: boolean
  highlight: ScaleHighlight
  colors: ReturnType<typeof useThemeSceneColors>
}) {
  const L = extent
  const v = tick.value
  const hx = isHi(highlight, 'x', v)
  const hy = isHi(highlight, 'y', v)
  const hz = isHi(highlight, 'z', v)
  const base = colors.gridBase
  const bright = colors.gridBright

  return (
    <group>
      <Line
        points={[[v, -L, 0], [v, L, 0]]}
        color={hx ? bright : base}
        lineWidth={hx ? 1.2 : 0.7}
      />
      {!flat && (
        <Line
          points={[[v, 0, -L], [v, 0, L]]}
          color={hx ? bright : base}
          lineWidth={hx ? 1.2 : 0.7}
        />
      )}
      <Line
        points={[[-L, v, 0], [L, v, 0]]}
        color={hy ? bright : base}
        lineWidth={hy ? 1.2 : 0.7}
      />
      {!flat && (
        <Line
          points={[[0, v, -L], [0, v, L]]}
          color={hy ? bright : base}
          lineWidth={hy ? 1.2 : 0.7}
        />
      )}
      {!flat && (
        <>
          <Line
            points={[[-L, 0, v], [L, 0, v]]}
            color={hz ? bright : base}
            lineWidth={hz ? 1.2 : 0.7}
          />
          <Line
            points={[[0, -L, v], [0, L, v]]}
            color={hz ? bright : base}
            lineWidth={hz ? 1.2 : 0.7}
          />
        </>
      )}
    </group>
  )
}

function isHi(highlight: ScaleHighlight, axis: 'x' | 'y' | 'z', value: number): boolean {
  return Boolean(highlight && highlight.axis === axis && Math.abs(highlight.value - value) < 1e-9)
}

function axisLabel(color: string, shadow: string): CSSProperties {
  return {
    color,
    fontWeight: 700,
    fontSize: 13,
    userSelect: 'none',
    pointerEvents: 'none',
    textShadow: `0 1px 2px ${shadow}`,
    background: 'transparent',
    border: 'none',
    padding: 0,
  }
}

const htmlShell: CSSProperties = {
  background: 'transparent',
  border: 'none',
  boxShadow: 'none',
  padding: 0,
  margin: 0,
}

function tickLabelStyle(
  active: boolean,
  colors: ReturnType<typeof useThemeSceneColors>,
): CSSProperties {
  return {
    color: active ? colors.tickActive : colors.tickMuted,
    fontSize: 10,
    fontWeight: 500,
    fontFamily: 'var(--mono)',
    userSelect: 'none',
    pointerEvents: 'none',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    boxShadow: 'none',
    padding: 0,
    margin: 0,
    textShadow: 'none',
  }
}
