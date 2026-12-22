import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export function drawPalm(ctx: Ctx, x: number, y: number, height = 26): void {
  let topX = x
  let topY = y
  for (let i = 0; i < height; i++) {
    topX = x + Math.round(Math.sin(i / 9) * 3)
    topY = y - i
    fillRect(ctx, i % 3 ? '#7a5a3a' : '#5a3f26', topX, topY, 2, 1)
  }
  for (let leaf = 0; leaf < 6; leaf++) {
    const angle = (leaf / 6) * Math.PI * 2 + 0.3
    for (let t = 0; t < 12; t++) {
      const px = topX + 1 + Math.cos(angle) * t
      const py = topY + Math.sin(angle) * t * 0.5 + t * t * 0.05
      fillRect(ctx, t % 2 ? '#7c6e40' : '#5e5230', px, py, 2, 1)
    }
  }
}

export function drawSignpost(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#5a3a20', x - 1, floor - 14, 2, 14)
  fillRect(ctx, '#8a5a30', x - 6, floor - 17, 12, 7)
  fillRect(ctx, '#6a4420', x - 6, floor - 11, 12, 1)
  fillRect(ctx, '#3a2410', x - 4, floor - 15, 8, 1)
}
