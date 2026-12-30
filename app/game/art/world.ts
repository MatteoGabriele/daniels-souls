import { rockTone } from '#engine/materials'
import { seededRandom } from '#engine/math'
import { fillRect, scaleColor } from '#engine/pixel'
import { COLS, ROWS, TILE, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { areaAt, floorY, isLava, terminals, tileAt, type Area } from '../level'
import { createCanvas } from './backdrop'
import { drawDoorFloor, drawPorch } from './campus/entrance'
import { drawPlaza } from './campus/plaza'
import { drawWallDetails, drawFloorDetails } from './details/index'
import { drawForgeShop } from './forgeShop'
import { drawGround, drawScorchedRock, GROUND } from './ground'
import { applyLighting } from './lighting'
import { drawSewer } from './sewer'
import { bakeSewerLamps, type LitLamp } from './sewer/lamps'
import { drawWatchRoom } from './watchRoom'
import { drawHeadquarters } from './headquarters'
import { drawOffice, drawOfficeFurniture } from './office'
import { drawServerHall, drawServerFurniture } from './serverHall'
import { drawUnderforge } from './underforge'
import { drawArchive } from './archive'
import { drawCatwalk } from './catwalk'
import { drawDoorFrames } from './doorways'
import { drawQuenchHall } from './quenchHall'
import { drawDuct } from './duct'
import { drawReturnDuct } from './returnDuct'
import { drawOldDoor } from './oldDoor'
import { drawAttic } from './attic'
import { drawRooftop } from './rooftop'
import { ROOM } from './loft/layout'
import { drawLoft, drawLoftHatch } from './loft/room'
import { drawGiantKitchen } from './giantKitchen'
import { drawEngineDeck } from './engineDeck'
import { drawPeaks } from './peaks'
import { drawDataCenter } from './dataCenter'
import { drawApproach } from './approach'
import { drawDataCenterFront } from './dataCenterFront'
import { drawCableRoute } from './cableRoute'
import { drawYard } from './yard'
import { drawSections } from './sections'
import { drawStation } from './stations/index'
import { SCREEN_OFF } from './stations/station'
import { CAMPUS_LAMPS, drawLamp } from './lamps'

type Ctx = CanvasRenderingContext2D

export function bakeWorld(): { canvas: HTMLCanvasElement; sewerLamps: LitLamp[] } {
  const [canvas, ctx] = createCanvas(WORLD_WIDTH, WORLD_HEIGHT)
  const random = seededRandom(7)

  drawYard(ctx)
  drawHeadquarters(ctx)
  drawOffice(ctx)
  drawServerHall(ctx)
  drawUnderforge(ctx)
  drawPeaks(ctx)
  drawApproach(ctx)
  drawDataCenterFront(ctx)
  drawDataCenter(ctx)
  drawArchive(ctx)
  drawOldDoor(ctx)
  drawQuenchHall(ctx)
  drawEngineDeck(ctx)
  drawAttic(ctx)
  drawRooftop(ctx)
  drawLoft(ctx)
  drawDoorFrames(ctx)
  drawCableRoute(ctx)
  drawWallDetails(ctx)

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      drawTile(ctx, col, row, random)
    }
  }

  drawGiantKitchen(ctx)
  drawDuct(ctx)
  drawReturnDuct(ctx)
  drawLoftHatch(ctx)
  drawSewer(ctx)
  drawWatchRoom(ctx)
  drawProps(ctx)

  const sewerLamps = bakeSewerLamps(ctx)

  applyLighting(ctx, WORLD_WIDTH, WORLD_HEIGHT)
  drawSections(ctx)

  return { canvas, sewerLamps }
}

function drawTile(ctx: Ctx, col: number, row: number, random: () => number): void {
  const tile = tileAt(col, row)
  const x = col * TILE
  const y = row * TILE
  const area = areaAt(x)
  const exposed = row > 0 && tileAt(col, row - 1) === '.'

  if (area === 'loft' && row * TILE >= ROOM.floor && x >= ROOM.left && x < ROOM.right) {
    return
  }

  const hanging = row < ROWS - 1 && tileAt(col, row + 1) === '.'

  if (tile === '#' && (isLava(col - 1) || isLava(col + 1))) {
    drawScorchedStone(ctx, x, y, exposed, row)
  } else if (tile === '#') {
    drawGround(ctx, area, col, row)

    if (exposed) {
      drawSurface(ctx, area, col, x, y, random)
    }

    if (hanging && area === 'forge') {
      drawStalactites(ctx, x, y + TILE, random)
    }
  } else if (tile === '=' && area !== 'servers' && area !== 'campus') {
    drawPlatform(ctx, area, col, row)
  } else if (tile === '~') {
    drawCatwalk(ctx, col, row)
  }
}

function drawScorchedStone(ctx: Ctx, x: number, y: number, exposed: boolean, row: number): void {
  drawScorchedRock(ctx, x, y, row >= ROWS - 2)

  if (!exposed) {
    return
  }

  fillRect(ctx, '#4a3a3a', x, y, TILE, 2)
  fillRect(ctx, '#6a5654', x, y, TILE, 1)
}

function drawStalactites(ctx: Ctx, x: number, bottom: number, random: () => number): void {
  fillRect(ctx, '#5a3a34', x, bottom - 3, TILE, 2)
  fillRect(ctx, '#8a5a44', x, bottom - 1, TILE, 1)

  for (let k = 0; k < 2; k++) {
    const tipX = x + 2 + Math.floor(random() * 11)
    const length = 3 + Math.floor(random() * 6)

    for (let i = 0; i < length; i++) {
      const rockColor = i < length - 1 ? '#4a302c' : '#9a6048'
      const widthShift = i < 2 ? 1 : 0
      const rockWidth = i < 2 ? 3 : 1

      fillRect(ctx, rockColor, tipX - widthShift, bottom + i, rockWidth, 1)
    }
  }
}

function drawSurface(
  ctx: Ctx,
  area: Area,
  col: number,
  x: number,
  y: number,
  random: () => number,
): void {
  if (area === 'campus') {
    fillRect(ctx, '#5a5e6a', x, y, TILE, 5)
    fillRect(ctx, '#7a7e8c', x, y, TILE, 1)
    fillRect(ctx, '#3a3e48', x + 7, y + 1, 1, 4)
    fillRect(ctx, '#3a3e48', x, y + 4, TILE, 1)
  } else if (area === 'yard') {
    fillRect(ctx, '#2a4a26', x, y, TILE, 3)
    fillRect(ctx, '#3a6232', x, y, TILE, 1)

    for (let k = 0; k < 4; k++) {
      fillRect(ctx, '#3a6232', x + random() * 15, y - 1, 1, 1)
    }
  } else if (area === 'office') {
    fillRect(ctx, '#2e3444', x, y, TILE, 4)
    fillRect(ctx, '#4a5266', x, y, TILE, 1)

    for (let k = col % 2; k < TILE; k += 3) {
      fillRect(ctx, '#262b38', x + k, y + 2, 1, 1)
    }
  } else if (
    area === 'servers' ||
    area === 'dataCenter' ||
    area === 'archive' ||
    area === 'quench' ||
    area === 'service'
  ) {
    fillRect(ctx, '#5a606c', x, y, TILE, 4)
    fillRect(ctx, '#7a808c', x, y, TILE, 1)

    for (let k = 2; k < TILE; k += 4) {
      fillRect(ctx, '#3a3e48', x + k, y + 2, 1, 1)
    }

    fillRect(ctx, '#2a2e38', x + 15, y, 1, 4)
  } else if (area === 'loft') {
    fillRect(ctx, '#3a4856', x, y, TILE, 4)
    fillRect(ctx, '#8aa0b2', x, y, TILE, 1)

    for (let k = 1; k < TILE; k += 3) {
      fillRect(ctx, '#161c1c', x + k, y + 2, 2, 1)
    }
  } else if (area === 'attic') {
    fillRect(ctx, '#6a5240', x, y, TILE, 4)
    fillRect(ctx, '#8a6c50', x, y, TILE, 1)
    fillRect(ctx, '#3a2c22', x + (col % 2) * 8, y, 1, 4)
  } else if (area === 'roof') {
    fillRect(ctx, '#565a66', x, y, TILE, 4)
    fillRect(ctx, '#a8acb8', x, y, TILE, 1)
  } else if (area === 'forge') {
    fillRect(ctx, '#3a2a2a', x, y, TILE, 3)
    fillRect(ctx, '#5a4440', x, y, TILE, 1)

    if (random() > 0.6) {
      fillRect(ctx, '#8a2a1a', x + random() * 12, y + 2, 3, 1)
    }
  } else if (area === 'peaks') {
    fillRect(ctx, '#4a3e44', x, y, TILE, 3)
    fillRect(ctx, '#6a5a5e', x, y, TILE, 1)

    for (let k = 0; k < 3; k++) {
      fillRect(ctx, '#7a6a6a', x + random() * 15, y - 1, 2, 1)
    }
  }

  if (area === 'campus' || area === 'yard') {
    for (let k = 0; k < 3; k++) {
      fillRect(
        ctx,
        scaleColor(GROUND[area].color, 0.7),
        x + random() * 15,
        y + 6 + random() * 8,
        1,
        1,
      )
    }
  }
}

function groundBelow(col: number, row: number): number {
  let below = row + 1

  while (below < ROWS && tileAt(col, below) !== '#') {
    below++
  }

  return below * TILE
}

function drawPlatform(ctx: Ctx, area: Area, col: number, row: number): void {
  const x = col * TILE
  const y = row * TILE

  if (area === 'office' && y > 6 * TILE) {
    fillRect(ctx, '#d8dce4', x, y, TILE, 4)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#3a3e4a', x, y + 4, TILE, WORLD_HEIGHT - 2 * TILE - y - 4)

    if (col % 2) {
      fillRect(ctx, '#2c303a', x, y + 4, 1, WORLD_HEIGHT - 2 * TILE - y - 4)
    }

    fillRect(ctx, '#262a33', x, WORLD_HEIGHT - 2 * TILE - 3, TILE, 3)
    fillRect(ctx, '#00dc82', x, y + 6, TILE, 1)
  } else if (area === 'office') {
    fillRect(ctx, '#8a6a4a', x, y, TILE, 3)
    fillRect(ctx, '#a8845a', x, y, TILE, 1)
    fillRect(ctx, '#4a3a2a', x + 7, y + 3, 2, 4)
  } else {
    fillRect(ctx, '#4a3e44', x, y, TILE, 5)
    fillRect(ctx, '#6a5a5e', x, y, TILE, 1)

    if (tileAt(col - 1, row) === '=' && tileAt(col + 1, row) === '=') {
      drawRockStack(ctx, x + TILE / 2, y + 5, groundBelow(col, row))
    }
  }
}

function drawRockStack(ctx: Ctx, center: number, top: number, bottom: number): void {
  for (let y = top; y < bottom; y++) {
    const spread = Math.max(0, 14 - (y - top)) + Math.max(0, 16 - (bottom - y)) * 0.6
    const half = Math.round(8 + spread + Math.sin(y * 0.35) * 1.5)

    for (let x = center - half; x < center + half; x++) {
      const isLit = x < center + half - 3
      const stoneColor = isLit ? '#30262c' : '#20181e'

      fillRect(ctx, rockTone(x, y, stoneColor), x, y, 1, 1)
    }

    fillRect(ctx, '#4a3e44', center - half, y, 1, 1)
  }
}

function drawProps(ctx: Ctx): void {
  for (const x of CAMPUS_LAMPS) {
    drawLamp(ctx, x, floorY(Math.floor(x / TILE)))
  }

  drawPlaza(ctx)
  drawPorch(ctx)
  drawDoorFloor(ctx)
  drawFloorDetails(ctx)
  drawOfficeFurniture(ctx)
  drawServerFurniture(ctx)
  drawForgeShop(ctx)

  for (const box of terminals) {
    drawStation(ctx, box, SCREEN_OFF)
  }
}
