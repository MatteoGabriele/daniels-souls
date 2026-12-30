type Ctx = CanvasRenderingContext2D

export function drawFxGlow(
  ctx: Ctx,
  x: number,
  y: number,
  radius: number,
  rgb: string,
  alpha: number,
): void {
  if (alpha <= 0 || radius <= 0) {
    return
  }

  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)

  gradient.addColorStop(0, `rgba(${rgb},${alpha})`)
  gradient.addColorStop(0.35, `rgba(${rgb},${alpha * 0.4})`)
  gradient.addColorStop(1, `rgba(${rgb},0)`)
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}
