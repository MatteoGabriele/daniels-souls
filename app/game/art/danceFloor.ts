import { TILE } from '../constants'
import { danceFloor, floorY } from '../level'
import { addGlow, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const PANEL_COLORS = ['#ff4a9a', '#4ad8ff', '#ffd84a']
const PANEL_GLOWS = ['rgba(255,74,154,.5)', 'rgba(74,216,255,.5)', 'rgba(255,216,74,.5)']

export function drawDanceFloor(ctx: Ctx, beat: number, lit: boolean): void {
  const y = floorY(danceFloor.left)
  const width = danceFloor.panelWidth * TILE
  const pulse = 1 - (((beat % 1) + 1) % 1)
  for (let i = 0; i < danceFloor.panels; i++) {
    const x = (danceFloor.left + i * danceFloor.panelWidth) * TILE
    const hue = (i + Math.floor(beat)) % PANEL_COLORS.length
    fillRect(ctx, lit ? (PANEL_COLORS[hue] ?? '#fff') : '#2a2238', x + 1, y, width - 2, 4)
    fillRect(ctx, lit && pulse > 0.6 ? '#ffffff' : '#3a3050', x + 1, y, width - 2, 1)
    fillRect(ctx, '#120c18', x, y, 1, 4)
    if (lit) addGlow(ctx, PANEL_GLOWS[hue] ?? 'white', x + width / 2, y - 2, Math.round(16 + pulse * 6), 0.45 + pulse * 0.4)
  }
}
