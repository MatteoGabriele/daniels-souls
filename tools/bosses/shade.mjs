import { BOSS_STYLE, RIM_COLOR } from './style.mjs'

const TONE_STEPS = { 2: [2, 4], 3: [1, 3, 4.6], 4: [1, 2.6, 3.8, 5], 5: [0, 2, 3, 4, 5.2], 6: [0, 1, 2, 3, 4, 5.4] }
const EDGE_DEPTH = 1.6
const RIM_DEPTH = 7
const RIM_SHARE = 0.42

const channels = (color) => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16))

function tonesOf({ ramp, isExact }) {
  const steps = TONE_STEPS[BOSS_STYLE.tones]
  if (isExact || !steps || steps.length >= ramp.length) return ramp
  return steps.map((step) => ramp[Math.round((step / 6) * (ramp.length - 1))])
}

export function shadePixels(pixels, materials, { width }) {
  const tones = Object.fromEntries(Object.entries(materials).map(([key, material]) => [key, tonesOf(material)]))
  let levels = pixels.map((pixel) => {
    if (!pixel) return -1
    const count = tones[pixel.key].length
    return Math.floor(Math.max(0, Math.min(0.999, pixel.plain + (pixel.bumpy - pixel.plain) * BOSS_STYLE.texture)) * count)
  })
  for (let pass = 0; pass < BOSS_STYLE.smoothing; pass++) levels = smoothLevels(levels, pixels, materials, width)
  return pixels.map((pixel, index) => pixel && colorAt(pixels, index, materials, tones[pixel.key][levels[index]], width))
}

function smoothLevels(levels, pixels, materials, width) {
  const around = [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1]
  return levels.map((own, index) => {
    const pixel = pixels[index]
    if (!pixel || materials[pixel.key].isExact) return own
    const votes = new Map([[own, 1.5]])
    for (const offset of around) {
      const near = pixels[index + offset]
      if (near?.key === pixel.key && near.part === pixel.part) votes.set(levels[index + offset], (votes.get(levels[index + offset]) ?? 0) + 1)
    }
    return [...votes].sort((a, b) => b[1] - a[1])[0][0]
  })
}

function colorAt(pixels, index, materials, tone, width) {
  const pixel = pixels[index]
  const { ramp, line = ramp[1] } = materials[pixel.key]
  const right = pixels[index + 1]
  const isBehind = [index - 1, index + 1, index - width, index + width].some((near) => pixels[near] && pixels[near].part !== pixel.part && pixels[near].depth < pixel.depth - EDGE_DEPTH)
  if (isBehind) return channels(line)
  const isRim = pixel.rim > 0.12 && (!right || right.depth > pixel.depth + RIM_DEPTH)
  const share = isRim ? RIM_SHARE * BOSS_STYLE.rim : 0
  const rim = channels(RIM_COLOR)
  return channels(tone).map((value, channel) => Math.round(value * (1 - share) + rim[channel] * share))
}
