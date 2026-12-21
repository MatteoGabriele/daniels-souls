import { drawText, fillEllipse, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export function drawPalm(ctx: Ctx, x: number, y: number): void {
  let topX = x
  let topY = y
  for (let i = 0; i < 26; i++) {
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

export function drawJukebox(ctx: Ctx, centerX: number, floor: number): void {
  const x = centerX - 8
  const y = floor - 22
  fillEllipse(ctx, centerX, floor, 10, 2, '#00000066')
  fillRect(ctx, '#6b3418', x, y + 5, 16, 17)
  fillRect(ctx, '#4a2210', x, y + 5, 2, 17)
  fillRect(ctx, '#8a4a24', x + 14, y + 5, 2, 17)
  fillEllipse(ctx, centerX, y + 5, 8, 5, '#6b3418')
  fillEllipse(ctx, centerX, y + 5, 6, 4, '#e8432e')
  fillEllipse(ctx, centerX, y + 5, 4, 3, '#f7a531')
  fillEllipse(ctx, centerX, y + 6, 2, 1, '#6b3418')
  fillRect(ctx, '#ffcf6a', x + 3, y + 9, 10, 6)
  fillRect(ctx, '#fff5d2', x + 4, y + 10, 2, 1)
  fillRect(ctx, '#2a140a', x + 3, y + 16, 10, 5)
  fillRect(ctx, '#4a2a14', x + 4, y + 17, 8, 1)
  fillRect(ctx, '#4a2a14', x + 4, y + 19, 8, 1)
}

export function drawSignpost(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#5a3a20', x - 1, floor - 14, 2, 14)
  fillRect(ctx, '#8a5a30', x - 6, floor - 17, 12, 7)
  fillRect(ctx, '#6a4420', x - 6, floor - 11, 12, 1)
  fillRect(ctx, '#3a2410', x - 4, floor - 15, 8, 1)
}

export function drawLounger(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#d8d0c0', x, floor - 5, 18, 2)
  for (let i = 0; i < 5; i++) fillRect(ctx, '#d8d0c0', x + 1 + i * 3, floor - 9 + (i > 2 ? 3 : 0), 2, 4)
  fillRect(ctx, '#9a9080', x + 1, floor - 3, 1, 3)
  fillRect(ctx, '#9a9080', x + 16, floor - 3, 1, 3)
}

export function drawParasol(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#e8e0d0', x, floor - 26, 1, 26)
  for (let i = 0; i < 9; i++) {
    const half = 2 + i
    fillRect(ctx, i % 2 ? '#ff6aa8' : '#ffe9f2', x - half, floor - 34 + i, half * 2 + 1, 1)
  }
  for (let k = -10; k <= 10; k += 5) fillRect(ctx, '#ffd84a', x + k, floor - 25, 1, 2)
}

export function drawFlamingo(ctx: Ctx, x: number, floor: number): void {
  fillEllipse(ctx, x, floor - 3, 8, 3, '#f27aa6')
  fillEllipse(ctx, x, floor - 3, 4, 1, '#2f6a7a')
  fillRect(ctx, '#f27aa6', x + 6, floor - 11, 2, 7)
  fillRect(ctx, '#f27aa6', x + 7, floor - 13, 3, 2)
}

export function drawStaffDoor(ctx: Ctx, centerX: number, floor: number): void {
  fillRect(ctx, '#1a0e0a', centerX - 11, floor - 30, 22, 30)
  fillRect(ctx, '#4a2a18', centerX - 9, floor - 28, 18, 28)
  for (let i = 0; i < 18; i += 2) {
    fillRect(ctx, '#8a8c94', centerX - 9 + i, floor - 26 + i * 1.3, 2, 2)
    fillRect(ctx, '#8a8c94', centerX + 7 - i, floor - 26 + i * 1.3, 2, 2)
  }
  fillRect(ctx, '#e8e0cc', centerX - 12, floor - 40, 24, 8)
  drawText(ctx, 'STAFF', centerX - 10, floor - 39, '#1a0e0a')
}
