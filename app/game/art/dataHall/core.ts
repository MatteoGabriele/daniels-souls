import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { DEPTH, floorAt, HALL, type HallScene, isInView, isPowered, projectX } from './view'

type Ctx = CanvasRenderingContext2D

interface CoreLook {
  beam: string
  ring: string
  hot: string
  glow: string
}

const CORE_X = HALL.left + 118
const FLOOR = floorAt(DEPTH.core)
const RADIUS = 9
const RING_GAP = 18
const COLLARS = [44, 70, 96]
const ARC = { every: 4.3, time: 0.22, reach: 34 }

const LOOKS: Record<'calm' | 'alarm', CoreLook> = {
  calm: { beam: '#1c6a72', ring: '#4adcd0', hot: '#d8fff8', glow: 'rgba(70,220,210,.4)' },
  alarm: { beam: '#7a2c24', ring: '#ff8058', hot: '#ffe8d0', glow: 'rgba(255,100,60,.45)' },
}

export function drawCore(ctx: Ctx, scene: HallScene): void {
  const x = projectX(scene.eye, CORE_X, DEPTH.core)

  if (!isInView(scene.eye, x)) {
    return
  }

  drawTrunks(ctx, x)
  fillRect(ctx, '#0a121c', x - RADIUS - 2, HALL.top, RADIUS * 2 + 5, FLOOR - HALL.top)

  if (isPowered(scene, HALL.left)) {
    drawEnergy(ctx, x, scene)
  }

  for (const y of COLLARS) {
    fillRect(ctx, '#1a2838', x - RADIUS - 5, y, RADIUS * 2 + 11, 4)
    fillRect(ctx, '#3a5468', x - RADIUS - 5, y, RADIUS * 2 + 11, 1)
  }

  fillEllipse(ctx, x, FLOOR, 24, 4, '#101c2a')
  fillRect(ctx, '#1a2838', x - 17, FLOOR - 6, 35, 6)
  fillRect(ctx, '#3a5468', x - 17, FLOOR - 6, 35, 1)
}

function drawTrunks(ctx: Ctx, x: number): void {
  const sides = [-1, 1]

  for (const side of sides) {
    for (let i = 0; i < 90; i++) {
      const sag = Math.sin((i / 90) * Math.PI) * 14

      fillRect(ctx, '#0a121c', x + side * (RADIUS + i), 38 + sag - i * 0.1, 1, 3)
    }
  }
}

function drawEnergy(ctx: Ctx, x: number, { clock, alarm }: HallScene): void {
  const mood = alarm ? 'alarm' : 'calm'
  const look = LOOKS[mood]
  const speed = alarm ? 46 : 20
  const pulseRate = alarm ? 7 : 2
  const pulse = 0.6 + Math.sin(clock * pulseRate) * 0.2

  fillRect(ctx, look.beam, x - RADIUS, HALL.top, RADIUS * 2 + 1, FLOOR - HALL.top)
  fillRect(ctx, look.ring, x - 2, HALL.top, 5, FLOOR - HALL.top)
  fillRect(ctx, look.hot, x, HALL.top, 1, FLOOR - HALL.top)

  for (let y = FLOOR - ((clock * speed) % RING_GAP); y > HALL.top; y -= RING_GAP) {
    fillRect(ctx, look.ring, x - RADIUS, y, RADIUS * 2 + 1, 2)
    fillRect(ctx, look.hot, x - RADIUS + 3, y + 2, RADIUS * 2 - 5, 1)
  }

  const glowRows = [48, 82, 112]

  for (const y of glowRows) {
    addGlow(ctx, look.glow, x, y, 44, pulse)
  }

  const age = clock % ARC.every

  if (age < ARC.time) {
    drawArc(ctx, x, look.hot, Math.floor(clock / ARC.every), Math.floor(age * 30))
  }
}

function drawArc(ctx: Ctx, x: number, color: string, count: number, frame: number): void {
  const side = count % 2 ? 1 : -1
  let y = COLLARS[count % COLLARS.length] ?? 44

  for (let i = 0; i < ARC.reach; i++) {
    y += Math.round(Math.sin((i + frame * 5) * 1.9) * 1.6)
    fillRect(ctx, color, x + side * (RADIUS + 5 + i), y, 1, 1)
  }

  addGlow(ctx, 'rgba(200,255,250,.5)', x + side * (RADIUS + 20), y, 26, 0.6)
}
