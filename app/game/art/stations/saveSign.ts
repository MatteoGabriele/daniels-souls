import { addGlow, drawSprite, drawText, fillRect, type SpriteRows } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const FLOPPY: SpriteRows = ['cddc.', 'cddcc', 'ccccc', 'cwwwc', 'cwwwc']

const STANDBY = {
  body: '#d08a3a',
  label: '#ffe8c0',
  text: '#ffc878',
  frame: '#6a4a2a',
  glow: 'rgba(255,170,80,.35)',
}

const READY = {
  body: '#00b46a',
  label: '#d8ffec',
  text: '#5affb4',
  frame: '#0a7a4a',
  glow: 'rgba(0,220,130,.45)',
}

const SIGN_WIDTH = 24
const SIGN_HEIGHT = 7

export function drawSaveSign(
  ctx: Ctx,
  centerX: number,
  top: number,
  lit: boolean,
  clock: number,
): void {
  const colors = lit ? READY : STANDBY
  const left = centerX - SIGN_WIDTH / 2
  const pulse = 0.7 + Math.sin(clock * 2.4) * 0.3

  addGlow(ctx, colors.glow, centerX, top + SIGN_HEIGHT / 2, 22, pulse)
  fillRect(ctx, colors.frame, left - 1, top - 1, SIGN_WIDTH + 2, SIGN_HEIGHT + 2)
  fillRect(ctx, '#0a0e12', left, top, SIGN_WIDTH, SIGN_HEIGHT)
  drawSprite(ctx, FLOPPY, { c: colors.body, w: colors.label, d: '#0a0e12' }, left + 1, top + 1)
  drawText(ctx, 'SAVE', left + 8, top + 1, colors.text)
}
