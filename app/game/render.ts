import { drawEnemy, drawPlayer, drawSmoke, drawStash, drawWarningGlow, lookOf } from './art/actors'
import { LOOK_COLORS } from './sprites'
import { drawEssence } from './art/soul'
import { bakeCoast, bakeSky, COAST_WIDTH } from './art/backdrop'
import { drawNitroBuild, drawNitroRain } from './art/nitroBuild'
import { drawSlabs } from './art/slabs'
import { drawTrapdoor } from './art/trapdoor'
import { drawCablePulses } from './art/cableRoute'
import { drawServerLights } from './art/serverHall'
import { drawForgeDepths } from './art/underforge'
import { DESCENT_FADE } from './trapdoor'
import { drawLava } from './art/lava'
import { drawForgeLife } from './art/smiths'
import { bakeVolcano, drawVolcano } from './art/volcano'
import { eruptionAge } from './eruption'
import { drawShot } from './art/pullRequest'
import { drawDroppedSword } from './art/sword'
import { drawGrave, drawRisingDaniel } from './art/grave'
import { drawEntrance } from './art/entrance'
import { drawRecovery } from './art/recovery'
import { drawTerminalState } from './art/terminal'
import { drawTerminalPunch } from './art/terminalPunch'
import { drawDataCenterLights } from './art/dataCenterLights'
import { drawOfficeLife } from './art/office'
import { drawForgeSign } from './art/forgeSign'
import { drawTipMark } from './art/tipMark'
import { drawStudent } from './art/student'
import { drawScanBeam, drawScanner } from './art/scanner'
import { BOOT_TIME } from './agent'
import { DETECT_TIME, isScanning } from './disguise'
import { isLightingTerminal, isLit } from './terminal'
import { bakeWorld } from './art/world'
import type { View } from './camera'
import { ROWS, TILE, VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { arena, terminals, signNear, signs } from './level'
import { drawText, fillRect } from './pixel'
import { isRising } from './rise'
import { darkness, PLUGGED, unplugPose, type UnplugPose } from './unplug'
import { drawUnplugDaniel, drawUnplugSword } from './art/unplugScene'
import type { World } from './world'

type Ctx = CanvasRenderingContext2D

const BOSS_WAVE = ['#ff9ad0', '#ffe9f4']
const SWORD_WAVE = ['#ffe27a', '#ffffff']
const FADE_TIME = 1.2

export interface Scenery {
  sky: HTMLCanvasElement
  volcano: HTMLCanvasElement
  coast: HTMLCanvasElement
  world: HTMLCanvasElement
}

export function bakeScenery(): Scenery {
  return { sky: bakeSky(), volcano: bakeVolcano(), coast: bakeCoast(), world: bakeWorld() }
}

export function renderWorld(ctx: Ctx, scenery: Scenery, world: World, view: View): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  drawBackdrop(ctx, scenery, view, world)
  ctx.translate(-view.x, -view.y)
  const unplug = world.unplug === null ? null : unplugPose(world.unplug, world.save.hasSword)
  drawSignsAndLights(ctx, world, unplug)
  drawGates(ctx, world)
  drawTrapdoor(ctx, world.save.trapdoorOpen)
  drawCablePulses(ctx, world.clock, view.x)
  drawLava(ctx, world.clock)
  drawSlabs(ctx, world.slabs, world.clock)
  if (world.save.stash) drawStash(ctx, world.save.stash, world.clock)
  for (const particle of world.particles) {
    if (particle.floor !== null) fillRect(ctx, particle.color, particle.x, particle.y, particle.size, 1)
  }
  for (const essence of world.essences) drawEssence(ctx, essence)
  if (world.blast) drawNitroRain(ctx, world.blast)
  for (const enemy of world.enemies) drawEnemy(ctx, enemy, world.clock)
  drawDisguise(ctx, world)
  const drop = world.save.swordDrop
  if (drop) drawDroppedSword(ctx, drop, world.clock)
  drawGrave(ctx, world.rise)
  const look = lookOf(world.save.hasSword)
  if (unplug) drawUnplugSword(ctx, unplug)
  if (unplug && !unplug.armed) drawUnplugDaniel(ctx, unplug, LOOK_COLORS[look])
  else if (world.rise?.story && isRising(world)) drawEntrance(ctx, world.rise, look)
  else if (world.rise && isRising(world)) drawRisingDaniel(ctx, world.rise, look)
  else if (world.terminalFx && isLightingTerminal(world) && !world.save.hasSword) drawTerminalPunch(ctx, world.player, world.terminalFx)
  else drawPlayer(ctx, world.player, world.clock, world.save.hasSword, isScanning(world))
  if (world.disguise && isScanning(world)) {
    drawScanner(ctx, world.player, world.clock)
    drawScanBeam(ctx, world.player, world.disguise)
  }
  for (const shot of world.shots) drawShot(ctx, shot)
  drawShockwaves(ctx, world)
  for (const enemy of world.enemies) drawWarningGlow(ctx, enemy)
  for (const smoke of world.smokes) drawSmoke(ctx, smoke)
  for (const particle of world.particles) {
    if (particle.floor === null) fillRect(ctx, particle.color, particle.x, particle.y, 1, 1)
  }
  if (world.blast) drawNitroBuild(ctx, world.blast, world.player)
  if (world.recovery) drawRecovery(ctx, world.recovery, world.player)
  for (const floater of world.floaters) drawText(ctx, floater.text, floater.x - 3, floater.y - floater.time * 14, '#ffe27a')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (world.rise?.story) drawFade(ctx, world.rise.time)
  drawBlack(ctx, world.fade / DESCENT_FADE)
  drawPowerCut(ctx, darkness(world))
}

function drawDisguise(ctx: Ctx, world: World): void {
  const disguise = world.disguise
  if (!disguise) return
  const revealing = disguise.phase === 'reveal'
  const detected = disguise.phase === 'scan' && disguise.time >= DETECT_TIME
  drawStudent(ctx, {
    x: disguise.x,
    y: disguise.y,
    facing: disguise.facing,
    time: world.clock,
    talking: world.monologue?.lines[world.monologue.page]?.speaker === 'Student',
    glitch: revealing || detected ? 1 : isScanning(world) ? 0.35 : 0,
    rise: revealing ? Math.min(1, disguise.time / BOOT_TIME) : 0,
  })
}

function drawPowerCut(ctx: Ctx, amount: number): void {
  if (amount <= 0) return
  ctx.globalAlpha = amount * 0.8
  fillRect(ctx, '#000', 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}

function drawFade(ctx: Ctx, time: number): void {
  drawBlack(ctx, 1 - time / FADE_TIME)
}

function drawBlack(ctx: Ctx, amount: number): void {
  if (amount <= 0) return
  ctx.globalAlpha = Math.min(1, amount)
  fillRect(ctx, '#000', 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}

function drawBackdrop(ctx: Ctx, scenery: Scenery, view: View, world: World): void {
  ctx.drawImage(scenery.sky, 0, view.y, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  drawVolcano(ctx, scenery.volcano, view.x, view.y, world.clock, eruptionAge(world))
  const offset = Math.round(view.x * 0.25) % COAST_WIDTH
  const firstWidth = Math.min(COAST_WIDTH - offset, VIEW_WIDTH)
  ctx.drawImage(scenery.coast, offset, view.y, firstWidth, VIEW_HEIGHT, 0, 0, firstWidth, VIEW_HEIGHT)
  if (firstWidth < VIEW_WIDTH) {
    ctx.drawImage(scenery.coast, 0, view.y, VIEW_WIDTH - firstWidth, VIEW_HEIGHT, firstWidth, 0, VIEW_WIDTH - firstWidth, VIEW_HEIGHT)
  }
  ctx.drawImage(scenery.world, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
}

function drawSignsAndLights(ctx: Ctx, world: World, unplug: UnplugPose | null): void {
  const clock = world.clock
  drawForgeSign(ctx, clock)
  drawOfficeLife(ctx, clock)
  drawServerLights(ctx, clock)
  drawForgeDepths(ctx, clock)
  drawForgeLife(ctx, clock)
  drawDataCenterLights(ctx, clock, world.unplug, unplug?.plug ?? PLUGGED)
  const reading = signNear(world.player)
  signs.forEach((sign, i) => drawTipMark(ctx, sign, i, clock, sign === reading))
  terminals.forEach((box, i) => {
    drawTerminalState(ctx, box, isLit(world.save, i), clock, world.terminalFx?.index === i ? world.terminalFx : null)
  })
}

function drawGates(ctx: Ctx, world: World): void {
  if (!world.gatesClosed) return
  for (const col of [arena.left, arena.right]) {
    fillRect(ctx, '#5a5c64', col * TILE, 0, TILE, (ROWS - 2) * TILE)
    for (let y = 0; y < (ROWS - 2) * TILE; y += 6) fillRect(ctx, '#3a3c44', col * TILE, y, TILE, 2)
    fillRect(ctx, '#e0303c', col * TILE + 6, 8, 4, 4)
  }
}

function drawShockwaves(ctx: Ctx, world: World): void {
  for (const wave of world.waves) {
    for (let i = 0; i < 7; i++) {
      const height = Math.max(1, 7 - i)
      const lift = Math.max(0, 7 - i) * (0.6 + 0.4 * Math.sin(world.clock * 30))
      const colors = wave.friendly ? SWORD_WAVE : BOSS_WAVE
      fillRect(ctx, colors[i % 2] ?? '#fff', wave.x - wave.direction * i, wave.y - 2 - lift, 1, height)
    }
  }
}
