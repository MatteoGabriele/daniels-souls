import type { View } from '#engine/camera'
import { noise, seededRandom } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import type { Player } from '../entities'
import type { DuctLife } from '../ductLife'
import type { World } from '../world'
import { DUCT, DUCT_GRATE } from '../level'
import { createCanvas } from './backdrop'
import { drawCatNook } from './catNook'
import { drawTube, drawTubeDark, tubeOf } from './ductTube'
import { drawParcel } from './parcels'
import { drawRat } from './rat'
import { drawUnderDuct } from './underDuct'
import { drawWebCurtain } from './webCurtain'
import { drawWeb, type Web } from './webs'

type Ctx = CanvasRenderingContext2D

const TUBE = tubeOf(DUCT)
const { left: LEFT, right: RIGHT, top: TOP, floor: FLOOR } = TUBE
const BRANCH = LEFT + 140
const NOOK = { x: LEFT + 4, y: TOP - 51 }
const SPIDERS = [LEFT + 58, LEFT + 114]
const EYES = BRANCH + 5
const SHY_RANGE = 46

const CORNER_WEB_OFFSETS = [2, 36, 62, 98, 122, 158, 162, 190, 204]

const CORNER_WEBS: Web[] = CORNER_WEB_OFFSETS.map((dx, i) => ({
  x: LEFT + dx,
  y: TOP + 2,
  side: i % 2 ? -1 : 1,
  down: 1,
  size: 9 + Math.round(noise(i + 3) * 10),
}))

const FLOOR_WEB_OFFSETS = [18, 114, 160]

const FLOOR_WEBS: Web[] = FLOOR_WEB_OFFSETS.map((dx, i) => ({
  x: LEFT + dx,
  y: FLOOR - 1,
  side: i % 2 ? -1 : 1,
  down: -1,
  size: 8,
}))

const LOOSE_THREADS = 13
let webs: HTMLCanvasElement | undefined

export function drawDuct(ctx: Ctx): void {
  drawTube(ctx, DUCT)
  fillRect(ctx, '#9aa4b2', BRANCH - 1, TOP + 4, 15, 14)
  fillRect(ctx, '#030406', BRANCH, TOP + 5, 13, 12)

  drawParcel(
    ctx,
    { x: LEFT + 110, bottom: FLOOR, width: 17, height: 10, area: 'duct' },
    seededRandom(3),
  )

  for (let slit = 0; slit < DUCT_GRATE.width; slit += 3) {
    fillRect(ctx, '#ff9a4a', DUCT_GRATE.x + slit, FLOOR, 2, 4)
  }

  for (let i = 0; i < 26; i++) {
    fillRect(
      ctx,
      '#6a6250',
      LEFT + noise(i) * (RIGHT - LEFT),
      FLOOR - 1 - Math.round(noise(i + 9)),
      1 + Math.round(noise(i + 20) * 2),
      1,
    )
  }
}

export function drawDuctLife(ctx: Ctx, player: Player, life: DuctLife, clock: number): void {
  webs ??= bakeWebs()
  ctx.drawImage(webs, LEFT, TOP)

  for (const [i, x] of SPIDERS.entries()) {
    let threadLength: number

    if (Math.abs(player.x - x) < SHY_RANGE) {
      threadLength = 2
    } else {
      threadLength = 7 + Math.sin(clock * 0.8 + i * 2) * 4
    }

    drawSpider(ctx, x, threadLength)
  }

  drawRat(ctx, life.rat, FLOOR, RIGHT, clock)
}

export function drawDuctFront(ctx: Ctx, world: World, view: View): void {
  const { player, ductLife: life, clock } = world

  for (const curtain of life.curtains) {
    drawWebCurtain(ctx, curtain, TOP + 2, FLOOR, clock)
  }

  drawTubeDark(ctx, TUBE, player, view)
  drawCatNook(ctx, NOOK, world.save.hasCat, life.tubeTime)
  drawUnderDuct(ctx, { x: LEFT, y: FLOOR + 4 })

  addGlow(
    ctx,
    'rgba(255,90,30,.4)',
    DUCT_GRATE.x + DUCT_GRATE.width / 2,
    FLOOR - 2,
    24,
    0.6 + Math.sin(clock * 0.9) * 0.1,
  )

  drawEyes(ctx, EYES, player, clock)
}

function drawSpider(ctx: Ctx, x: number, drop: number): void {
  const y = TOP + 2 + Math.round(drop)

  fillRect(ctx, '#8a94a0', x, TOP + 1, 1, y - TOP - 1)
  fillRect(ctx, '#0a0a0e', x - 1, y, 3, 2)

  const legOffsets = [-3, 3]

  for (const dx of legOffsets) {
    fillRect(ctx, '#0a0a0e', x + dx, y - 1, 1, 1)
    fillRect(ctx, '#0a0a0e', x + dx, y + 2, 1, 1)
    fillRect(ctx, '#0a0a0e', x + dx - Math.sign(dx), y + 1, 1, 1)
  }
}

function drawEyes(ctx: Ctx, x: number, player: Player, clock: number): void {
  if (Math.abs(player.x - x) < SHY_RANGE || clock % 3.4 < 0.2) {
    return
  }

  const eyeOffsets = [0, 3]

  for (const dx of eyeOffsets) {
    fillRect(ctx, '#ff5a3a', x + dx, TOP + 11, 1, 1)
  }
}

function bakeWebs(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(RIGHT - LEFT, FLOOR - TOP)

  ctx.translate(-LEFT, -TOP)

  const allWebs = [...CORNER_WEBS, ...FLOOR_WEBS]

  for (const web of allWebs) {
    drawWeb(ctx, web)
  }

  for (let i = 0; i < LOOSE_THREADS; i++) {
    const x = LEFT + noise(i + 70) * (RIGHT - LEFT)
    const width = 14 + noise(i + 110) * 22
    const sag = 3 + noise(i + 150) * 8

    for (let step = 0; step < width; step++) {
      fillRect(
        ctx,
        'rgba(200,210,222,.4)',
        x + step,
        TOP + 2 + Math.sin((step / width) * Math.PI) * sag,
        1,
        1,
      )
    }
  }

  return canvas
}
