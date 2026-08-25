import { Line } from '@react-three/drei'

type ParametricCurveProps = {
  segments: [number, number, number][][]
  color: string
  lineWidth: number
}

export function ParametricCurve({ segments, color, lineWidth }: ParametricCurveProps) {
  return (
    <group>
      {segments.map((points, index) =>
        points.length >= 2 ? (
          <Line
            key={index}
            points={points}
            color={color}
            lineWidth={Math.max(0.75, lineWidth)}
          />
        ) : null,
      )}
    </group>
  )
}
