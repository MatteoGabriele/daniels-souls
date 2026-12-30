import { fillRect } from '#engine/pixel'

const COUNT = 2

export function drawMoths(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  clock: number,
): void {
  for (let i = 0; i < COUNT; i++) {
    const time = clock * (2.1 + i * 0.7) + i * 3
    const flap = Math.floor(clock * 14 + i) % 2

    fillRect(
      ctx,
      '#d8c8a8',
      x + Math.cos(time) * (6 + i * 3),
      y + Math.sin(time * 1.7) * 5,
      1 + flap,
      1,
    )
  }
}
