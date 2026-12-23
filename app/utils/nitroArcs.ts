export const ARC_BOX = { width: 125, height: 30, barTop: 10, barBottom: 20 }

const between = (low: number, high: number) => low + Math.random() * (high - low)

function jagged(fromX: number, fromY: number, toX: number, toY: number, segments: number, jag: number): string {
  const points = [`${fromX},${fromY}`]
  for (let i = 1; i < segments; i++) {
    const along = i / segments
    points.push(`${(fromX + (toX - fromX) * along + between(-jag, jag)).toFixed(1)},${(fromY + (toY - fromY) * along + between(-jag, jag)).toFixed(1)}`)
  }
  points.push(`${toX.toFixed(1)},${toY.toFixed(1)}`)
  return points.join(' ')
}

function crackle(): string {
  const start = between(0, ARC_BOX.width * 0.6)
  const middle = (ARC_BOX.barTop + ARC_BOX.barBottom) / 2
  return jagged(start, middle, start + between(25, 50), middle, 7, 4)
}

function leap(): string {
  const x = between(4, ARC_BOX.width - 4)
  const up = Math.random() < 0.5
  const edge = up ? ARC_BOX.barTop : ARC_BOX.barBottom
  const tip = up ? between(0, 4) : between(ARC_BOX.height - 4, ARC_BOX.height)
  return jagged(x, edge, x + between(-10, 10), tip, 3, 3)
}

export function randomArcs(): string[] {
  const arcs = [crackle(), leap()]
  if (Math.random() < 0.6) arcs.push(leap())
  if (Math.random() < 0.3) arcs.push(crackle())
  return arcs
}
