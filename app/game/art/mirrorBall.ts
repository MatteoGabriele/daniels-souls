import { denVent } from '../level'
import { fillRect, noise } from '../pixel'

const x = denVent.x + 224
const y = 50

export function drawMirrorBall(ctx: CanvasRenderingContext2D, clock: number): void {
  fillRect(ctx, '#5a5460', x, 34, 1, y - 40)
  for (let row = -5; row <= 5; row++) {
    const half = Math.round(Math.sqrt(30 - row * row))
    for (let dx = -half; dx <= half; dx++) {
      const facet = noise(Math.floor((dx + clock * 3) / 2) * 7 + Math.floor((row + 5) / 2) * 31)
      fillRect(ctx, facet > 0.86 ? '#ffffff' : facet > 0.5 ? '#a8b0c8' : '#5c6480', x + dx, y + row, 1, 1)
    }
  }
  for (let i = 0; i < 34; i++) {
    const across = (noise(i * 5.3) + clock * 0.018) % 1
    const fade = Math.sin(across * Math.PI) * 0.3
    ctx.fillStyle = `rgba(${i % 3 ? '200,215,255' : '255,190,215'},${fade.toFixed(2)})`
    ctx.fillRect(Math.round(denVent.x + 94 + across * 256), Math.round(56 + noise(i * 11.7) * 100), 2, 2)
  }
}
