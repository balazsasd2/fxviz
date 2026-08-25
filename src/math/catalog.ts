import { math } from './engine'

export type CatalogKind = 'constant' | 'function'

export type CatalogItem = {
  name: string
  snippet: string
  kind: CatalogKind
  description: string
  cursorOffset: number
}

export type CatalogCategory = {
  id: string
  label: string
  items: CatalogItem[]
}

const EXCLUDE = new Set([
  'compile',
  'parse',
  'evaluate',
  'parser',
  'help',
  'import',
  'config',
  'typed',
  'create',
  'all',
  'chain',
  'reviver',
  'replacer',
])

const SNIPPETS: Record<string, string> = {
  atan2: 'atan2(y, x)',
  pow: 'pow(x, y)',
  log: 'log()',
  nthRoot: 'nthRoot(x, n)',
  hypot: 'hypot(a, b)',
  mod: 'mod(x, y)',
  round: 'round()',
  min: 'min(a, b)',
  max: 'max(a, b)',
  combinations: 'combinations(n, k)',
  permutations: 'permutations(n, k)',
  random: 'random()',
  randomInt: 'randomInt()',
  and: 'and(x, y)',
  or: 'or(x, y)',
  xor: 'xor(x, y)',
  not: 'not(x)',
  equal: 'equal(x, y)',
  unequal: 'unequal(x, y)',
  smaller: 'smaller(x, y)',
  larger: 'larger(x, y)',
  smallerEq: 'smallerEq(x, y)',
  largerEq: 'largerEq(x, y)',
}

const DESCRIPTIONS: Record<string, string> = {
  pi: 'Kör kerülete / átmérője (π)',
  e: 'Euler-szám',
  tau: '2π',
  phi: 'Aranymetszés (φ)',
  LN2: 'ln(2)',
  LN10: 'ln(10)',
  LOG2E: 'log₂(e)',
  LOG10E: 'log₁₀(e)',
  SQRT2: '√2',
  SQRT1_2: '√(1/2)',
  sin: 'Szinusz (radián)',
  cos: 'Koszinusz (radián)',
  tan: 'Tangens (radián)',
  asin: 'Arkusz szinusz',
  acos: 'Arkusz koszinusz',
  atan: 'Arkusz tangens',
  atan2: 'Arkusz tangens két argumentummal',
  sec: 'Szekáns',
  csc: 'Koszekáns',
  cot: 'Kotangens',
  sinh: 'Hiperbolikus szinusz',
  cosh: 'Hiperbolikus koszinusz',
  tanh: 'Hiperbolikus tangens',
  asinh: 'Area szinusz hiperbolikusz',
  acosh: 'Area koszinusz hiperbolikusz',
  atanh: 'Area tangens hiperbolikusz',
  sech: 'Hiperbolikus szekáns',
  csch: 'Hiperbolikus koszekáns',
  coth: 'Hiperbolikus kotangens',
  acot: 'Arkusz kotangens',
  acoth: 'Area kotangens hiperbolikusz',
  acsc: 'Arkusz koszekáns',
  acsch: 'Area koszekáns hiperbolikusz',
  asec: 'Arkusz szekáns',
  asech: 'Area szekáns hiperbolikusz',
  exp: 'e^x',
  expm1: 'e^x − 1',
  log: 'Természetes logaritmus (opcionális alap)',
  log10: '10-es alapú logaritmus',
  log2: '2-es alapú logaritmus',
  log1p: 'ln(1 + x)',
  pow: 'Hatvány: x^y',
  sqrt: 'Négyzetgyök',
  cbrt: 'Köbgyök',
  nthRoot: 'n-edik gyök',
  abs: 'Abszolútérték',
  sign: 'Előjel (−1, 0, 1)',
  ceil: 'Felfelé kerekítés',
  floor: 'Lefelé kerekítés',
  round: 'Kerekítés',
  fix: 'Egész rész (0 felé)',
  mod: 'Maradékos osztás',
  hypot: 'Pitagorasz / euklideszi norma',
  square: 'Négyzet (x²)',
  cube: 'Köb (x³)',
  gamma: 'Gamma-függvény',
  erf: 'Hibafüggvény',
  zeta: 'Riemann-féle zéta',
  factorial: 'Faktoriális',
  combinations: 'Kombinációk száma',
  permutations: 'Permutációk száma',
  and: 'Logikai ÉS',
  or: 'Logikai VAGY',
  not: 'Logikai NEM',
  xor: 'Kizáró VAGY',
  equal: 'Egyenlőség (1 vagy 0)',
  unequal: 'Egyenlőtlenség',
  smaller: 'Kisebb-e',
  larger: 'Nagyobb-e',
  random: 'Egyenletes véletlen',
  randomInt: 'Véletlen egész',
}

const CATEGORY_NAMES: { id: string; label: string; names: string[] }[] = [
  {
    id: 'constants',
    label: 'Konstansok',
    names: ['pi', 'e', 'tau', 'phi', 'LN2', 'LN10', 'LOG2E', 'LOG10E', 'SQRT2', 'SQRT1_2'],
  },
  {
    id: 'trig',
    label: 'Trigonometria',
    names: [
      'sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'atan2',
      'sec', 'csc', 'cot', 'sinh', 'cosh', 'tanh',
      'asinh', 'acosh', 'atanh', 'sech', 'csch', 'coth',
      'acot', 'acoth', 'acsc', 'acsch', 'asec', 'asech',
    ],
  },
  {
    id: 'explog',
    label: 'Exponenciális / log',
    names: ['exp', 'expm1', 'log', 'log10', 'log2', 'log1p', 'pow', 'sqrt', 'cbrt', 'nthRoot'],
  },
  {
    id: 'arith',
    label: 'Aritmetika',
    names: ['abs', 'sign', 'ceil', 'floor', 'round', 'fix', 'mod', 'hypot', 'square', 'cube'],
  },
  {
    id: 'special',
    label: 'Speciális',
    names: ['gamma', 'erf', 'zeta', 'factorial'],
  },
  {
    id: 'prob',
    label: 'Valószínűség',
    names: ['combinations', 'permutations'],
  },
  {
    id: 'logic',
    label: 'Logikai / reláció',
    names: ['and', 'or', 'not', 'xor', 'equal', 'unequal', 'smaller', 'larger'],
  },
  {
    id: 'random',
    label: 'Véletlen',
    names: ['random', 'randomInt'],
  },
]

function existsInMath(name: string): boolean {
  return Object.prototype.hasOwnProperty.call(math, name)
}

function isConstant(name: string): boolean {
  const value = (math as unknown as Record<string, unknown>)[name]
  return typeof value === 'number'
}

function makeItem(name: string): CatalogItem | null {
  if (!existsInMath(name) || EXCLUDE.has(name)) {
    return null
  }
  const kind: CatalogKind = isConstant(name) ? 'constant' : 'function'
  const snippet =
    kind === 'constant' ? name : (SNIPPETS[name] ?? `${name}()`)
  const open = snippet.indexOf('(')
  const cursorOffset = open >= 0 ? open + 1 : snippet.length
  return {
    name,
    snippet,
    kind,
    description: DESCRIPTIONS[name] ?? name,
    cursorOffset,
  }
}

let cached: CatalogCategory[] | null = null

export function getCatalog(): CatalogCategory[] {
  if (cached) return cached

  const used = new Set<string>()
  const categories: CatalogCategory[] = []

  for (const group of CATEGORY_NAMES) {
    const items: CatalogItem[] = []
    for (const name of group.names) {
      const item = makeItem(name)
      if (!item) continue
      items.push(item)
      used.add(name)
    }
    if (items.length > 0) {
      categories.push({ id: group.id, label: group.label, items })
    }
  }

  cached = categories
  return categories
}

export function flattenCatalog(): CatalogItem[] {
  return getCatalog().flatMap((category) => category.items)
}

export function filterCatalog(query: string): CatalogItem[] {
  const q = query.trim().toLowerCase()
  if (!q) return flattenCatalog()
  return flattenCatalog().filter(
    (item) =>
      item.name.toLowerCase().startsWith(q) ||
      item.name.toLowerCase().includes(q),
  )
}

export function currentIdentifier(value: string, cursor: number): { start: number; text: string } | null {
  const before = value.slice(0, cursor)
  const match = before.match(/[A-Za-z_]\w*$/)
  if (!match) return null
  return { start: cursor - match[0].length, text: match[0] }
}
