import { drawEnemy, drawPlayer, drawSmoke, drawStash, drawWarningGlow, lookOf } from './art/actors'
import { LOOK_COLORS } from './sprites'
import { drawEssence } from './art/soul'
import { bakeCoast, bakeSky, COAST_WIDTH } from './art/backdrop'
import { drawNitroFocus } from './art/nitroStrike'
import { beginFx, type FxLayer } from './fx/layer'
import { drawNitroFx } from './fx/nitro'
import { drawSlabs } from './art/slabs'
import { drawTrapdoor } from './art/trapdoor'
import { drawCablePulses } from './art/cableRoute'
import { drawServerLights } from './art/serverHall'
import { drawForgeDepths } from './art/underforge'
import { drawClimbingDaniel } from './art/climb'
import { drawSinkingDaniel } from './art/sinking'
import { drawLava } from './art/lava'
import { drawForgeLife } from './art/smiths'
import { bakeVolcano, drawVolcano } from './art/volcano'
import { eruptionAge } from './eruption'
import { drawShot } from './art/pullRequest'
import { drawShockwave } from './art/shockwave'
import { drawDent } from './art/dent'
import { drawDroppedSword } from './art/sword'
import { drawGrave, drawRisingDaniel } from './art/grave'
import { drawEntrance } from './art/entrance'
import { drawRecovery } from './art/recovery'
import { drawTerminalState } from './art/terminal'
import { drawTerminalPunch } from './art/terminalPunch'
import { drawDataCenterLights } from './art/dataCenterLights'
import { drawOfficeLife } from './art/office'
import { bakeOfficeDepth, drawOfficeDepth, type OfficeDepth } from './art/officeDepth'
import { drawForgeSign } from './art/forgeSign'
import { drawTipMark } from './art/tipMark'
import { drawStudent } from './art/student'
import { drawMeow } from './art/meow'
import { drawVent } from './art/vent'
import { drawCat } from './art/cat'
import { drawWarcat } from './art/warcat/draw'
import { bakeWarcat, type WarcatFrames } from './art/warcat/frames'
import { drawHeroScene } from './art/heroScene'
import { AI_VERDICT, drawScanBeam, drawScanner, HUMAN_VERDICT } from './art/scanner'
import { BOOT_TIME } from './agent'
import { DETECT_TIME, isScanning } from './disguise'
import { isLightingTerminal, isLit } from './terminal'
import { bakeWorld } from './art/world'
import { drawMatteo } from './art/matteo'
import { drawAgentScanLight } from './art/agentScanLight'
import { drawSeatedMatteo } from './art/seatedAgent'
import { HUMAN_DETECT_TIME, isScanningDesk } from './matteoDesk'
import type { View } from './camera'
import { isBigCat } from './catGait'
import { ROWS, TILE, VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { arena, areaAt, matteoDesk, terminals, signNear, signs } from './level'
import { drawInfoStandGlow } from './art/props'
import { drawText, fillRect } from './pixel'
import { isRising } from './rise'
import { darkness, PLUGGED, unplugPose, type UnplugPose } from './unplug'
import { drawUnplugDaniel, drawUnplugSword } from './art/unplugScene'
import type { World } from './world'

type Ctx = CanvasRenderingContext2D

const FADE_TIME = 1.2
const OFFSCREEN_MARGIN = 48

export interface Scenery {
  sky: HTMLCanvasElement
  volcano: HTMLCanvasElement
  coast: HTMLCanvasElement
  world: HTMLCanvasElement
  office: OfficeDepth
  warcat: WarcatFrames
}

export function bakeScenery(): Scenery {
  return { sky: bakeSky(), volcano: bakeVolcano(), coast: bakeCoast(), world: bakeWorld(), office: bakeOfficeDepth(), warcat: bakeWarcat() }
}

export function renderWorld(ctx: Ctx, scenery: Scenery, world: World, view: View): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  drawBackdrop(ctx, scenery, view, world)
  ctx.translate(-view.x, -view.y)
  drawOfficeDepth(ctx, scenery.office, view.x, world.clock)
  ctx.drawImage(scenery.world, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT)
  const unplug = world.unplug === null ? null : unplugPose(world.unplug, world.save.hasSword)
  drawSignsAndLights(ctx, world, unplug)
  drawGates(ctx, world)
  drawTrapdoor(ctx, world.save.trapdoorOpen)
  drawCablePulses(ctx, world.clock, view.x)
  drawLava(ctx, world.clock)
  drawSlabs(ctx, world.slabs, world.clock)
  for (const dent of world.dents) drawDent(ctx, dent)
  if (world.save.stash) drawStash(ctx, world.save.stash, world.clock)
  for (const particle of world.particles) {
    if (particle.floor !== null) fillRect(ctx, particle.color, particle.x, particle.y - particle.size + 1, particle.size, particle.size)
  }
  for (const essence of world.essences) drawEssence(ctx, essence)
  drawVent(ctx, world.vent, world.save.ventOpen, world.save.hasCat, world.clock)
  const visibleEnemies = world.enemies.filter((enemy) => enemy.x > view.x - OFFSCREEN_MARGIN && enemy.x < view.x + VIEW_WIDTH + OFFSCREEN_MARGIN)
  for (const enemy of visibleEnemies) drawEnemy(ctx, enemy, world.clock)
  drawDisguise(ctx, world)
  const drop = world.save.swordDrop
  if (drop) drawDroppedSword(ctx, drop, world.clock)
  drawGrave(ctx, world.rise)
  if (world.matteo) drawMatteo(ctx, world.matteo, world.clock)
  if (!world.heroScene) drawCompanion(ctx, scenery, world)
  const look = lookOf(world.save)
  if (unplug) drawUnplugSword(ctx, unplug)
  if (world.heroScene) drawHeroScene(ctx, world.heroScene, world.player, world.cat, scenery.warcat, world.clock, view)
  else if (unplug && !unplug.armed) drawUnplugDaniel(ctx, unplug, look)
  else if (world.rise?.story && isRising(world)) drawEntrance(ctx, world.rise, look)
  else if (world.rise && isRising(world)) drawRisingDaniel(ctx, world.rise, look)
  else if (world.sink) drawSinkingDaniel(ctx, world.sink, look, world.clock)
  else if (world.climb?.onLadder) drawClimbingDaniel(ctx, world.player, LOOK_COLORS[look])
  else if (world.terminalFx && isLightingTerminal(world) && !world.save.hasSword) drawTerminalPunch(ctx, world.player, world.terminalFx)
  else drawPlayer(ctx, world.player, world.clock, look, isScanning(world) || isScanningDesk(world), world.blast?.time ?? null)
  if (world.disguise && isScanning(world)) {
    drawScanner(ctx, world.player, world.clock)
    drawScanBeam(ctx, world.player, { x: world.disguise.x, y: world.disguise.y, time: world.disguise.time, detectTime: DETECT_TIME, verdict: AI_VERDICT })
  }
  if (isScanningDesk(world)) {
    drawScanner(ctx, world.player, world.clock)
    drawScanBeam(ctx, world.player, { ...matteoDesk, time: world.deskFind.time, detectTime: HUMAN_DETECT_TIME, verdict: HUMAN_VERDICT })
  }
  if (world.matteo && !world.hud.cinematic) drawAgentScanLight(ctx, world.matteo)
  for (const shot of world.shots) drawShot(ctx, shot)
  for (const wave of world.waves) drawShockwave(ctx, wave, world.clock)
  for (const enemy of visibleEnemies) drawWarningGlow(ctx, enemy)
  for (const smoke of world.smokes) drawSmoke(ctx, smoke)
  for (const particle of world.particles) {
    if (particle.floor === null) fillRect(ctx, particle.color, particle.x, particle.y, 1, 1)
  }
  if (world.recovery) drawRecovery(ctx, world.recovery, world.player)
  for (const floater of world.floaters) drawText(ctx, floater.text, floater.x - 3, floater.y - floater.time * 14, '#ffe27a')
  if (world.blast) drawNitroFocus(ctx, world.blast, view)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (world.rise?.story) drawFade(ctx, world.rise.time)
  drawBlack(ctx, world.fade)
  drawPowerCut(ctx, darkness(world))
}

function drawCompanion(ctx: Ctx, scenery: Scenery, world: World): void {
  if (!world.cat) return
  if (isBigCat(world)) drawWarcat(ctx, scenery.warcat, world.cat, world.clock)
  else drawCat(ctx, world.cat, world.clock)
  drawMeow(ctx, world.cat, isBigCat(world), world.clock - world.deskFind.calledAt)
}

export function renderFx(layer: FxLayer, world: World, view: View): void {
  if (!world.blast && !layer.dirty) return
  beginFx(layer, view)
  layer.dirty = world.blast !== null
  if (world.blast) drawNitroFx(layer.ctx, world.blast, world.player, view)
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
    glitch: revealing || detected ? 1 : isScanning(world) ? 0.35 : 0,
    rise: revealing ? Math.min(1, disguise.time / BOOT_TIME) : 0,
  })
}

function drawDeskMatteo(ctx: Ctx, world: World): void {
  const { phase, time } = world.deskFind
  const waking = phase === 'reveal'
  const tick = Math.floor(time * 16)
  drawSeatedMatteo(ctx, waking ? (tick % 3) - 1 : 0, waking && tick % 4 === 0)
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
}

function drawSignsAndLights(ctx: Ctx, world: World, unplug: UnplugPose | null): void {
  const clock = world.clock
  drawForgeSign(ctx, clock)
  drawOfficeLife(ctx, clock, !world.save.hasMatteo)
  if (!world.save.hasMatteo) drawDeskMatteo(ctx, world)
  drawServerLights(ctx, clock)
  drawForgeDepths(ctx, clock)
  drawForgeLife(ctx, clock)
  drawDataCenterLights(ctx, clock, world.unplug, unplug?.plug ?? PLUGGED)
  const reading = signNear(world.player)
  signs.forEach((sign, i) => {
    if (areaAt(sign.x) === 'office') drawInfoStandGlow(ctx, sign.x, sign.y)
    drawTipMark(ctx, sign, i, clock, sign === reading)
  })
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

