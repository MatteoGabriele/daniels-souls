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
import { drawTorches } from './art/underforge'
import { bakeFoundry, drawFoundry, type FoundryDepth } from './art/foundry/depth'
import { drawArchiveLife } from './art/archive'
import { drawBreakables } from './art/breakables'
import { drawCatwalkLamps } from './art/catwalk'
import { drawQuenchTanks } from './art/quenchHall'
import { drawMeltdown } from './art/rawModel'
import { drawRelics } from './art/relics'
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
import { drawRescue } from './art/rescue'
import { drawTerminalState } from './art/terminal'
import { drawTerminalPunch } from './art/terminalPunch'
import { drawDataCenterLights } from './art/dataCenterLights'
import { drawOfficeLife } from './art/office'
import { bakeOfficeDepth, drawOfficeDepth, type OfficeDepth } from './art/officeDepth'
import { bakeServerDepth, drawServerDepth, type ServerDepth } from './art/serverRoom/depth'
import { drawForgeSign } from './art/forgeSign'
import { drawTipMark } from './art/tipMark'
import { drawStudent } from './art/student'
import { drawVent } from './art/vent'
import { drawCat } from './art/cat'
import { drawWarcat } from './art/warcat/draw'
import { bakeWarcat, type WarcatFrames } from './art/warcat/frames'
import { drawHeroScene } from './art/heroScene'
import { drawScanBeam, drawScanner } from './art/scanner'
import { BOOT_TIME } from './agent'
import { DETECT_TIME, isAmbushed, isScanning } from './disguise'
import { isLightingTerminal, isLit } from './terminal'
import { bakeWorld } from './art/world'
import { bakeFog, drawFog, type FogArt } from './art/fog'
import { drawSlidingDoors, drawStepInShade } from './art/slidingDoor'
import type { View } from './camera'
import { isBigCat } from './catGait'
import { ROWS, TILE, VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { arena, areaAt, terminals, signNear, signs } from './level'
import { drawInfoStandGlow } from './art/props'
import { drawText, fillRect } from './pixel'
import { isRising } from './rise'
import { darkness, PLUGGED, unplugPose, type UnplugPose } from './unplug'
import { drawUnplugDaniel, drawUnplugSword } from './art/unplugScene'
import { drawCrawlingDaniel } from './art/crawl'
import { drawDuctFront, drawDuctLife } from './art/duct'
import { drawGrilles } from './art/grille'
import { drawJunk } from './art/junk'
import { drawAtticLife } from './art/attic'
import { drawRooftopLife } from './art/rooftop'
import { drawServiceLife } from './art/serviceRoom'
import { isCrawling } from './crawl'
import { drawLift, drawTapeTear } from './art/lift'
import { tearTime } from './tape'
import type { World } from './world'

type Ctx = CanvasRenderingContext2D

const FADE_TIME = 1.2
const OFFSCREEN_MARGIN = 48

export interface Scenery {
  sky: HTMLCanvasElement
  volcano: HTMLCanvasElement
  coast: HTMLCanvasElement
  world: HTMLCanvasElement
  fog: FogArt
  office: OfficeDepth
  servers: ServerDepth
  foundry: FoundryDepth[]
  warcat: WarcatFrames
}

export function bakeScenery(): Scenery {
  return { sky: bakeSky(), volcano: bakeVolcano(), coast: bakeCoast(), world: bakeWorld(), fog: bakeFog(), office: bakeOfficeDepth(), servers: bakeServerDepth(), foundry: bakeFoundry(), warcat: bakeWarcat() }
}

export function renderWorld(ctx: Ctx, scenery: Scenery, world: World, view: View): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  drawBackdrop(ctx, scenery, view, world)
  ctx.translate(-view.x, -view.y)
  drawOfficeDepth(ctx, scenery.office, view.x, world.clock)
  drawServerDepth(ctx, scenery.servers, view.x, world.clock)
  drawFoundry(ctx, scenery.foundry, view.x, world.clock)
  ctx.drawImage(scenery.world, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT, view.x, view.y, VIEW_WIDTH, VIEW_HEIGHT)
  const unplug = world.unplug === null ? null : unplugPose(world.unplug, world.save.hasSword)
  drawSignsAndLights(ctx, world, unplug, view)
  drawSlidingDoors(ctx, world, view.x, VIEW_WIDTH)
  drawFog(ctx, scenery.fog, world, view.x, 'back')
  drawGate(ctx, world)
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
  drawRelics(ctx, world)
  drawVent(ctx, world.vent, world.save.ventOpen, world.save.hasCat, world.clock)
  const visibleEnemies = world.enemies.filter((enemy) => enemy.x > view.x - OFFSCREEN_MARGIN && enemy.x < view.x + VIEW_WIDTH + OFFSCREEN_MARGIN)
  for (const enemy of visibleEnemies) drawEnemy(ctx, enemy, world.clock)
  drawDisguise(ctx, world)
  const drop = world.save.swordDrop
  if (drop) drawDroppedSword(ctx, drop, world.clock)
  drawGrave(ctx, world.rise)
  if (!world.heroScene) drawCompanion(ctx, scenery, world)
  const look = lookOf(world.save)
  const tear = tearTime(world)
  if (unplug) drawUnplugSword(ctx, unplug)
  if (world.heroScene) drawHeroScene(ctx, world.heroScene, world.player, world.cat, scenery.warcat, world.clock, view)
  else if (unplug && !unplug.armed) drawUnplugDaniel(ctx, unplug, look)
  else if (world.rise?.story && isRising(world)) drawEntrance(ctx, world.rise, look)
  else if (world.rise && isRising(world)) drawRisingDaniel(ctx, world.rise, look)
  else if (world.sink) drawSinkingDaniel(ctx, world.sink, look, world.clock)
  else if (world.climb?.onLadder) drawClimbingDaniel(ctx, world.player, LOOK_COLORS[look])
  else if (isCrawling(world.player)) drawCrawlingDaniel(ctx, world.player, look)
  else if (tear !== null) drawTapeTear(ctx, world.player, look, tear)
  else if (world.terminalFx && isLightingTerminal(world) && !world.save.hasSword) drawTerminalPunch(ctx, world.player, world.terminalFx)
  else drawPlayer(ctx, world.player, world.clock, look, isScanning(world), world.blast?.time ?? null)
  drawStepInShade(ctx, world)
  if (world.disguise && isScanning(world)) {
    drawScanner(ctx, world.player, world.clock)
    drawScanBeam(ctx, world.player, world.disguise)
  }
  for (const meltdown of world.meltdowns) drawMeltdown(ctx, meltdown)
  for (const shot of world.shots) drawShot(ctx, shot)
  for (const wave of world.waves) drawShockwave(ctx, wave, world.clock)
  for (const enemy of visibleEnemies) drawWarningGlow(ctx, enemy)
  for (const smoke of world.smokes) drawSmoke(ctx, smoke)
  for (const particle of world.particles) {
    if (particle.floor === null) fillRect(ctx, particle.color, particle.x, particle.y, 1, 1)
  }
  drawFog(ctx, scenery.fog, world, view.x, 'front')
  if (isCrawling(world.player)) drawDuctFront(ctx, world, view)
  if (world.recovery) drawRecovery(ctx, world.recovery, world.player)
  if (world.rescue !== null) drawRescue(ctx, world.rescue, world.player)
  for (const floater of world.floaters) drawText(ctx, floater.text, floater.x - 3, floater.y - floater.time * 14, '#ffe27a')
  if (world.blast) drawNitroFocus(ctx, world.blast, view)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (world.rise?.story) drawFade(ctx, world.rise.time)
  drawBlack(ctx, world.fade)
  drawPowerCut(ctx, darkness(world))
}

function drawCompanion(ctx: Ctx, scenery: Scenery, world: World): void {
  if (!world.cat || (isBigCat(world) && isCrawling(world.player))) return
  if (isBigCat(world)) drawWarcat(ctx, scenery.warcat, world.cat, world.clock)
  else drawCat(ctx, world.cat, world.clock)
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
  const revealing = isAmbushed(world)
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

function drawSignsAndLights(ctx: Ctx, world: World, unplug: UnplugPose | null, view: View): void {
  const clock = world.clock
  drawForgeSign(ctx, clock)
  drawOfficeLife(ctx, clock)
  drawServerLights(ctx, clock)
  drawTorches(ctx, clock)
  drawArchiveLife(ctx, clock, view.x)
  drawQuenchTanks(ctx, clock, view.x)
  drawCatwalkLamps(ctx, view.x)
  drawBreakables(ctx, world)
  drawLift(ctx, world)
  drawGrilles(ctx, world)
  drawServiceLife(ctx, clock)
  drawAtticLife(ctx, clock, view.x)
  drawRooftopLife(ctx, clock, view.x)
  if (isCrawling(world.player)) drawDuctLife(ctx, world.player, world.ductLife, clock)
  for (const junk of world.junk) drawJunk(ctx, junk)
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

function drawGate(ctx: Ctx, world: World): void {
  if (!world.gatesClosed) return
  const left = arena.right * TILE
  const height = (ROWS - 2) * TILE
  fillRect(ctx, '#5a5c64', left, 0, TILE, height)
  for (let y = 0; y < height; y += 6) fillRect(ctx, '#3a3c44', left, y, TILE, 2)
  fillRect(ctx, '#e0303c', left + 6, 8, 4, 4)
}
