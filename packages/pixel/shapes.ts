type Ctx = CanvasRenderingContext2D

export function fillRect(
  ctx: Ctx,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), width, height)
}

export function fillEllipse(
  ctx: Ctx,
  centerX: number,
  centerY: number,
  radiusX: number,
  radiusY: number,
  color: string,
): void {
  const rows = Math.max(1, Math.round(radiusY))

  ctx.fillStyle = color

  for (let row = -rows; row <= rows; row++) {
    const half = Math.round(radiusX * Math.sqrt(Math.max(0, 1 - (row / rows) ** 2)))

    ctx.fillRect(Math.round(centerX - half), Math.round(centerY + row), half * 2 + 1, 1)
  }
}

/** Draws a ring of single pixels. A squash below 1 makes it flat, like a ring on the floor. */
export function drawRing(
  ctx: Ctx,
  centerX: number,
  centerY: number,
  radius: number,
  color: string,
  squash = 1,
): void {
  const points = Math.max(16, Math.round(radius * 7))

  ctx.fillStyle = color

  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2

    ctx.fillRect(
      Math.round(centerX + Math.cos(angle) * radius),
      Math.round(centerY + Math.sin(angle) * radius * squash),
      1,
      1,
    )
  }
}
