export type PresetId = string

export type TraceMode = '2d' | '3d'

export type PresetTrace = {
  name: string
  xExpr: string
  yExpr: string
  zExpr: string
  color: string
  visible: boolean
  lineWidth: number
  mode: TraceMode
}

export type PlotPreset = {
  id: PresetId
  label: string
  paramName: string
  tMin: number
  tMax: number
  samples: number
  traces: PresetTrace[]
}

export type PresetCategory = {
  id: string
  label: string
  presets: PlotPreset[]
}

export const TRACE_COLORS = ['#73BF69', '#F2CC0C', '#FF7383', '#5794F2', '#B877D9', '#FF9830']

const TRACE_DEFAULTS = {
  visible: true,
  lineWidth: 1.25,
}

function trace(
  name: string,
  xExpr: string,
  yExpr: string,
  zExpr: string,
  color: string,
  mode?: TraceMode,
): PresetTrace {
  return {
    name,
    xExpr,
    yExpr,
    zExpr,
    color,
    ...TRACE_DEFAULTS,
    mode: mode ?? (zExpr.trim() === '0' ? '2d' : '3d'),
  }
}

function preset(
  id: string,
  label: string,
  traces: PresetTrace[],
  domain: { paramName?: string; tMin: number; tMax: number; samples?: number },
): PlotPreset {
  return {
    id,
    label,
    paramName: domain.paramName ?? 't',
    tMin: domain.tMin,
    tMax: domain.tMax,
    samples: domain.samples ?? 400,
    traces,
  }
}

export const PRESET_CATEGORIES: PresetCategory[] = [
  {
    id: 'space',
    label: 'Térgörbék',
    presets: [
      preset('helix', 'Rúgó (helix)', [
        trace('Helix', 'cos(z)', 'sin(z)', 'z', '#73BF69'),
      ], { paramName: 'z', tMin: 0, tMax: 4 * Math.PI }),
      preset('helix-dense', 'Sűrű rúgó', [
        trace('Helix', 'cos(t)', 'sin(t)', 't / 6', '#73BF69'),
      ], { tMin: 0, tMax: 16 * Math.PI, samples: 700 }),
      preset('helix-left', 'Balmenetes rúgó', [
        trace('Helix', 'cos(t)', '-sin(t)', 't / 5', '#FF7383'),
      ], { tMin: 0, tMax: 10 * Math.PI, samples: 600 }),
      preset('helix-cone', 'Kúpos rúgó', [
        trace('Kúphelix', 't * cos(t) / 10', 't * sin(t) / 10', 't / 5', '#FF9830'),
      ], { tMin: 0, tMax: 10 * Math.PI, samples: 600 }),
      preset('spiral', 'Csigavonal', [
        trace('Spirál', 't * cos(t) / 6', 't * sin(t) / 6', 't / 4', '#FF9830'),
      ], { tMin: 0, tMax: 6 * Math.PI, samples: 500 }),
      preset('viviani', 'Viviani-görbe', [
        trace('Viviani', 'cos(t)^2', 'cos(t) * sin(t)', 'sin(t)', '#B877D9'),
      ], { tMin: 0, tMax: 4 * Math.PI, samples: 500 }),
      preset('sphere-spiral', 'Gömbspirál', [
        trace('Gömbspirál', 'cos(8*t) * sin(t)', 'sin(8*t) * sin(t)', 'cos(t)', '#5794F2'),
      ], { tMin: 0, tMax: Math.PI, samples: 600 }),
      preset('lissajous-3d', 'Lissajous 3D', [
        trace('Lissajous', 'sin(3*t)', 'sin(2*t)', 'cos(t)', '#B877D9'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('trefoil', 'Háromlevelű csomó', [
        trace('Trefoil', 'sin(t) + 2*sin(2*t)', 'cos(t) - 2*cos(2*t)', '-sin(3*t)', '#FF7383'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('twisted', 'Csavart köbös', [
        trace('Csavart', 't', 't^2', 't^3', '#F2CC0C'),
      ], { tMin: -1.4, tMax: 1.4, samples: 300 }),
    ],
  },
  {
    id: 'axes',
    label: 'Tengelyek és egyenesek',
    presets: [
      preset('axis-x', 'X tengely', [
        trace('X', 't', '0', '0', '#f14c4c'),
      ], { tMin: -4, tMax: 4, samples: 80 }),
      preset('axis-y', 'Y tengely', [
        trace('Y', '0', 't', '0', '#4caf50'),
      ], { tMin: -4, tMax: 4, samples: 80 }),
      preset('axis-z', 'Z tengely', [
        trace('Z', '0', '0', 't', '#5794F2'),
      ], { tMin: -4, tMax: 4, samples: 80 }),
      preset('line-y-x', 'y = x átló', [
        trace('y = x', 't', 't', '0', '#F2CC0C'),
      ], { tMin: -4, tMax: 4, samples: 80 }),
      preset('line-linear', 'y = 2x + 1', [
        trace('Lineáris', 't', '2*t + 1', '0', '#73BF69'),
      ], { tMin: -3, tMax: 3, samples: 80 }),
      preset('line-space', 'Térátló x = y = z', [
        trace('Térátló', 't', 't', 't', '#B877D9'),
      ], { tMin: -3, tMax: 3, samples: 80 }),
    ],
  },
  {
    id: 'functions',
    label: 'Alapfüggvények',
    presets: [
      preset('abs', 'y = |x| abszolútérték', [
        trace('|x|', 't', 'abs(t)', '0', '#5794F2'),
      ], { tMin: -4, tMax: 4, samples: 200 }),
      preset('parabola', 'y = x² parabola', [
        trace('x²', 't', 't^2', '0', '#F2CC0C'),
      ], { tMin: -2.5, tMax: 2.5, samples: 300 }),
      preset('cubic', 'y = x³ köbfüggvény', [
        trace('x³', 't', 't^3', '0', '#FF7383'),
      ], { tMin: -1.6, tMax: 1.6, samples: 300 }),
      preset('sqrt', 'y = √x gyök', [
        trace('√x', 't', 'sqrt(t)', '0', '#73BF69'),
      ], { tMin: 0, tMax: 9, samples: 250 }),
      preset('reciprocal', 'y = 1/x hiperbola', [
        trace('1/x', 't', '1/t', '0', '#FF9830'),
      ], { tMin: -5, tMax: 5, samples: 400 }),
      preset('exp', 'y = eˣ exponenciális', [
        trace('eˣ', 't', 'exp(t)', '0', '#73BF69'),
      ], { tMin: -2, tMax: 2.2, samples: 250 }),
      preset('ln', 'y = ln(x) logaritmus', [
        trace('ln(x)', 't', 'log(t)', '0', '#5794F2'),
      ], { tMin: 0.15, tMax: 8, samples: 250 }),
      preset('powers', 'x, x², x³ együtt', [
        trace('x', 't', 't', '0', '#5794F2'),
        trace('x²', 't', 't^2', '0', '#F2CC0C'),
        trace('x³', 't', 't^3', '0', '#FF7383'),
      ], { tMin: -1.5, tMax: 1.5, samples: 300 }),
    ],
  },
  {
    id: 'trig',
    label: 'Trigonometria',
    presets: [
      preset('sine', 'Szinuszhullám', [
        trace('sin', 't', 'sin(t)', '0', '#73BF69'),
      ], { tMin: -2 * Math.PI, tMax: 2 * Math.PI, samples: 400 }),
      preset('cosine', 'Koszinuszhullám', [
        trace('cos', 't', 'cos(t)', '0', '#5794F2'),
      ], { tMin: -2 * Math.PI, tMax: 2 * Math.PI, samples: 400 }),
      preset('sine-cosine', 'sin és cos együtt', [
        trace('sin', 't', 'sin(t)', '0', '#73BF69'),
        trace('cos', 't', 'cos(t)', '0', '#5794F2'),
      ], { tMin: -2 * Math.PI, tMax: 2 * Math.PI, samples: 400 }),
      preset('tangent', 'Tangens', [
        trace('tan', 't', 'tan(t)', '0', '#FF7383'),
      ], { tMin: -2 * Math.PI, tMax: 2 * Math.PI, samples: 500 }),
      preset('sine-2t', 'sin(t) és sin(2t)', [
        trace('sin(t)', 't', 'sin(t)', '0', '#73BF69'),
        trace('sin(2t)', 't', 'sin(2*t)', '0', '#F2CC0C'),
      ], { tMin: -2 * Math.PI, tMax: 2 * Math.PI, samples: 400 }),
      preset('damped', 'Csillapított rezgés', [
        trace('e⁻ᵃᵗ sin', 't', 'exp(-0.25*t) * sin(6*t)', '0', '#B877D9'),
      ], { tMin: 0, tMax: 12, samples: 500 }),
      preset('beats', 'Lebegés sin(6t)+sin(7t)', [
        trace('Lebegés', 't', 'sin(6*t) + sin(7*t)', '0', '#FF9830'),
      ], { tMin: 0, tMax: 16 * Math.PI, samples: 700 }),
      preset('unit-circle-wave', 'Egységkör + szinusz', [
        trace('Kör', 'cos(t) - 3', 'sin(t)', '0', '#5794F2'),
        trace('sin', 't', 'sin(t)', '0', '#73BF69'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 360 }),
    ],
  },
  {
    id: 'conics',
    label: 'Kúpszeletek',
    presets: [
      preset('circle', 'Kör', [
        trace('Kör', 'cos(t)', 'sin(t)', '0', '#5794F2'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 256 }),
      preset('ellipse', 'Ellipszis', [
        trace('Ellipszis', '2 * cos(t)', 'sin(t)', '0', '#73BF69'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 300 }),
      preset('parabola-conic', 'Parabola (kúpszelet)', [
        trace('Parabola', 't^2', '2*t', '0', '#F2CC0C'),
      ], { tMin: -2.2, tMax: 2.2, samples: 250 }),
      preset('hyperbola', 'Hiperbola (cosh, sinh)', [
        trace('Hiperbola', 'cosh(t)', 'sinh(t)', '0', '#FF9830'),
      ], { tMin: -1.6, tMax: 1.6, samples: 250 }),
    ],
  },
  {
    id: 'famous',
    label: 'Nevezetes síkgörbék',
    presets: [
      preset('cycloid', 'Ciklois', [
        trace('Ciklois', 't - sin(t)', '1 - cos(t)', '0', '#5794F2'),
      ], { tMin: 0, tMax: 4 * Math.PI, samples: 400 }),
      preset('cardioid', 'Kardioid (szív alakú)', [
        trace('Kardioid', '(1 - cos(t)) * cos(t)', '(1 - cos(t)) * sin(t)', '0', '#FF7383'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 360 }),
      preset('astroid', 'Asztroid', [
        trace('Asztroid', 'cos(t)^3', 'sin(t)^3', '0', '#B877D9'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 360 }),
      preset('lemniscate', 'Lemniszkáta (∞)', [
        trace('Bernoulli', 'cos(t) / (1 + sin(t)^2)', 'sin(t)*cos(t) / (1 + sin(t)^2)', '0', '#F2CC0C'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 400 }),
      preset('rose4', 'Rózsagörbe (4 szirmú)', [
        trace('Rózsa', 'cos(2*t) * cos(t)', 'cos(2*t) * sin(t)', '0', '#FF7383'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 400 }),
      preset('rose3', 'Rózsagörbe (3 szirmú)', [
        trace('Rózsa', 'cos(3*t) * cos(t)', 'cos(3*t) * sin(t)', '0', '#B877D9'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 400 }),
      preset('archimedes', 'Archimédeszi spirál', [
        trace('Spirál', 't * cos(t) / 4', 't * sin(t) / 4', '0', '#FF9830'),
      ], { tMin: 0, tMax: 8 * Math.PI, samples: 500 }),
      preset('log-spiral', 'Logaritmikus spirál', [
        trace('Logspirál', 'exp(0.12*t) * cos(t)', 'exp(0.12*t) * sin(t)', '0', '#73BF69'),
      ], { tMin: -8, tMax: 8, samples: 500 }),
      preset('heart', 'Szívgörbe', [
        trace('Szív', '16*sin(t)^3 / 16', '(13*cos(t) - 5*cos(2*t) - 2*cos(3*t) - cos(4*t)) / 16', '0', '#FF7383'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 400 }),
      preset('butterfly', 'Pillangógörbe', [
        trace(
          'Pillangó',
          'sin(t) * (exp(cos(t)) - 2*cos(4*t) - sin(t/12)^5)',
          'cos(t) * (exp(cos(t)) - 2*cos(4*t) - sin(t/12)^5)',
          '0',
          '#B877D9',
        ),
      ], { tMin: 0, tMax: 12 * Math.PI, samples: 900 }),
      preset('lissajous-2d', 'Lissajous 2D (3:2)', [
        trace('Lissajous', 'sin(3*t)', 'sin(2*t)', '0', '#5794F2'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 400 }),
      preset('lissajous-54', 'Lissajous 2D (5:4)', [
        trace('Lissajous', 'sin(5*t)', 'sin(4*t)', '0', '#73BF69'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
    ],
  },
  {
    id: 'exotic',
    label: 'Érdekességek',
    presets: [
      preset('epicycloid', 'Epicykloid (6 csúcs)', [
        trace('Epicykloid', '6*cos(t) - cos(6*t)', '6*sin(t) - sin(6*t)', '0', '#5794F2'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('hypotrochoid', 'Spirograph (hypotrochoid)', [
        trace('Spirograph', '2*cos(t) + 5*cos(2*t/3)', '2*sin(t) - 5*sin(2*t/3)', '0', '#FF7383'),
      ], { tMin: 0, tMax: 12 * Math.PI, samples: 800 }),
      preset('superflower', 'Szupervirág (Gielis)', [
        trace(
          'Szupervirág',
          '(abs(cos(3*t/4))^6 + abs(sin(3*t/4))^6)^(-1/6) * cos(t)',
          '(abs(cos(3*t/4))^6 + abs(sin(3*t/4))^6)^(-1/6) * sin(t)',
          '0',
          '#B877D9',
        ),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('maurer-rose', 'Maurer-rózsa (7)', [
        trace('Maurer', 'sin(7*t) * cos(t)', 'sin(7*t) * sin(t)', '0', '#F2CC0C'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('folium', 'Descartes-folium', [
        trace('Folium', '3*t / (1 + t^3)', '3*t^2 / (1 + t^3)', '0', '#73BF69'),
      ], { tMin: -2.8, tMax: 2.8, samples: 700 }),
      preset('gerono', 'Gerono-lemniskáta (8-as)', [
        trace('Nyolcas', 'sin(t)', 'sin(t) * cos(t)', '0', '#5794F2'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 400 }),
      preset('fish', 'Hal-görbe', [
        trace(
          'Hal',
          'cos(t) - sin(t)^2 / 2',
          '-cos(t) * sin(t) - sin(2*t) / 2',
          '0',
          '#FF9830',
        ),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('harmonograph', 'Harmonográf', [
        trace('Harmonográf', 'sin(2*t) + sin(5*t) / 2', 'cos(3*t) + cos(7*t) / 2', '0', '#B877D9'),
      ], { tMin: 0, tMax: 12 * Math.PI, samples: 800 }),
      preset('quadrifolium', 'Quadrifolium (4 levél)', [
        trace('Quadrifolium', 'cos(t) * (4 + cos(4*t))', 'sin(t) * (4 + cos(4*t))', '0', '#FF7383'),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('involute', 'Kör involutája', [
        trace('Involuta', 'cos(t) + t * sin(t)', 'sin(t) - t * cos(t)', '0', '#73BF69'),
      ], { tMin: 0, tMax: 6 * Math.PI, samples: 600 }),
      preset('seashell', 'Kagylóspirál (3D)', [
        trace(
          'Kagyló',
          '(1 - t / (2*pi)) * cos(6*t) * (1 + cos(t)) + cos(6*t)',
          '(1 - t / (2*pi)) * sin(6*t) * (1 + cos(t)) + sin(6*t)',
          't / (2*pi) + sin(6*t)',
          '#FF9830',
        ),
      ], { paramName: 't', tMin: 0, tMax: 2 * Math.PI, samples: 700 }),
      preset('torus-knot', 'Torus csomó (2,3)', [
        trace(
          'Torus csomó',
          '(2 + cos(3*t)) * cos(2*t)',
          '(2 + cos(3*t)) * sin(2*t)',
          'sin(3*t)',
          '#5794F2',
        ),
      ], { tMin: 0, tMax: 2 * Math.PI, samples: 500 }),
      preset('scarab', 'Scarabée-görbe', [
        trace(
          'Scarabée',
          'cos(t) * (exp(cos(t)) - 2*cos(8*t) - sin(t/12)^5)',
          'sin(t) * (exp(cos(t)) - 2*cos(8*t) - sin(t/12)^5)',
          '0',
          '#F2CC0C',
        ),
      ], { tMin: 0, tMax: 12 * Math.PI, samples: 900 }),
      preset('polar-bloom', 'Polar virág (5 szirmú)', [
        trace(
          'Virág',
          'cos(5*t/2) * cos(t) * (1 + 0.3*cos(7*t))',
          'cos(5*t/2) * sin(t) * (1 + 0.3*cos(7*t))',
          '0',
          '#B877D9',
        ),
      ], { tMin: 0, tMax: 4 * Math.PI, samples: 600 }),
    ],
  },
]

export const PRESETS: PlotPreset[] = PRESET_CATEGORIES.flatMap((category) => category.presets)

export function getPreset(id: PresetId): PlotPreset {
  const found = PRESETS.find((item) => item.id === id)
  if (!found) {
    throw new Error(`Unknown preset: ${id}`)
  }
  return found
}
