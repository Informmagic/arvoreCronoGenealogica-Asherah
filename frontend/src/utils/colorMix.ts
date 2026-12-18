const clamp = (n: number) => Math.max(0, Math.min(1, n))
function rgb(hex: string) {
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
}
function hsl(hex: string) {
  const [r, g, b] = rgb(hex)
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min, l = (max + min) / 2
  const h = !d ? 0 : max === r ? (g - b) / d : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [((h * 60) + 360) % 360, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]
}
function hexFromHsl(h: number, s: number, l: number) {
  const a = s * Math.min(l, 1 - l)
  return '#' + [0, 8, 4].map(n => {
    const k = (n + h / 30) % 12
    return Math.round(255 * clamp(l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0')
  }).join('')
}
// A pigment wheel: the artist's primaries red, yellow and blue are 120° apart.
const display = [0, 26, 48, 145, 215, 278, 360]
const pigment = [0, 60, 120, 180, 240, 300, 360]
function mapHue(h: number, from: number[], to: number[]) {
  const i = Math.max(0, from.findIndex((v, j) => j > 0 && h <= v) - 1)
  return to[i] + (to[i + 1] - to[i]) * (h - from[i]) / (from[i + 1] - from[i])
}
export function mixPigmentColors(hexA: string, hexB: string) {
  const [h1, s1, l1] = hsl(hexA), [h2, s2, l2] = hsl(hexB)
  const a = mapHue(h1, display, pigment), b = mapHue(h2, display, pigment)
  const delta = ((b - a + 540) % 360) - 180
  const angle = Math.abs(delta) === 180 ? (a + b) / 2 : a + delta * (s2 / (s1 + s2 || 1))
  const hue = mapHue((angle + 360) % 360, pigment, display)
  const saturation = ((s1 + s2) / 2) * (1 - Math.abs(delta) / 900)
  return hexA.toLowerCase() === hexB.toLowerCase() ? hexA : hexFromHsl(hue, saturation, (l1 + l2) / 2 * 0.88)
}
export function fadeColor(hex: string) {
  return hexFromHsl(hsl(hex)[0], 0.32, 0.76)
}
export function getReadableTextColor(bgHex: string) {
  const luminance = (hex: string) => rgb(hex).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)
    .reduce((sum, x, i) => sum + x * [0.2126, 0.7152, 0.0722][i], 0)
  const bg = luminance(bgHex)
  return (bg + 0.05) / (luminance('#0F172A') + 0.05) >= 1.05 / (bg + 0.05) ? '#0F172A' : '#FFFFFF'
}

export const MIN_CROSSING_COLOR_DISTANCE = 55

const CROSSING_FALLBACK_PALETTE = [
  '#0F766E', // teal escuro
  '#C026D3', // fúcsia vibrante
  '#0369A1', // azul oceano
  '#B45309', // âmbar queimado
  '#BE185D', // magenta rubi
  '#4338CA', // índigo
  '#15803D', // verde folha
  '#B91C1C', // carmesim
  '#0E7490', // ciano profundo
  '#7C3AED', // violeta vivo
  '#A16207', // ocre dourado
  '#1D4ED8', // azul cobalto
]

export function colorDistance(hexA: string, hexB: string): number {
  const [h1, s1, l1] = hsl(hexA)
  const [h2, s2, l2] = hsl(hexB)
  const hueDiff = Math.min(Math.abs(h1 - h2), 360 - Math.abs(h1 - h2))
  const avgSat = (s1 + s2) / 2
  return Math.hypot(hueDiff * (0.4 + 0.6 * avgSat), (l1 - l2) * 140, (s1 - s2) * 60)
}

/**
 * Garante que uma linhagem que cruza outras no canvas tenha cor visivelmente
 * distinta de todas as linhagens cruzadas (BR08), preservando `baseHex` quando
 * já houver separação suficiente.
 */
export function distinctLineageColor(
  baseHex: string,
  avoidHexes: string[],
  minDistance = MIN_CROSSING_COLOR_DISTANCE,
): string {
  if (!avoidHexes.length || avoidHexes.every(hex => colorDistance(baseHex, hex) >= minDistance)) {
    return baseHex
  }
  const [baseH, baseS, baseL] = hsl(baseHex)
  const rotated = [70, -70, 115, -115, 160, -160, 180].map(offset =>
    hexFromHsl((baseH + offset + 360) % 360, clamp(Math.max(baseS, 0.62)), clamp(Math.min(Math.max(baseL, 0.36), 0.5))),
  )
  const candidates = [...CROSSING_FALLBACK_PALETTE, ...rotated]
  let best = candidates[0]
  let bestScore = -1
  for (const candidate of candidates) {
    const score = Math.min(...avoidHexes.map(hex => colorDistance(candidate, hex)))
    if (score > bestScore) {
      bestScore = score
      best = candidate
    }
  }
  return best
}
