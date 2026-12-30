const channel = (color: string, index: number): number =>
  parseInt(color.slice(1 + index * 2, 3 + index * 2), 16)

function mapChannels(color: string, change: (value: number, index: number) => number): string {
  const channels = [0, 1, 2]
  const changed = channels.map((index) => Math.round(change(channel(color, index), index)))

  const hexParts = changed.map((value) => value.toString(16).padStart(2, '0'))

  return `#${hexParts.join('')}`
}

/** Mixes two `#rrggbb` colors. An amount of 0 gives the first color and 1 gives the second. */
export function mixColor(from: string, to: string, amount: number): string {
  return mapChannels(from, (value, index) => value + (channel(to, index) - value) * amount)
}

/** Makes a `#rrggbb` color darker with a scale below 1, and lighter with a scale above 1. */
export function scaleColor(color: string, scale: number): string {
  return mapChannels(color, (value) => Math.min(255, value * scale))
}
