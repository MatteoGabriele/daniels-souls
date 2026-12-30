import type { View } from '#engine/camera'
import { beginFineLayer, drawText, fillRect, type FineLayer } from '#engine/pixel'
import { drawEnemy, drawPlayer, drawSmoke, drawStash, drawWarningGlow, lookOf } from './art/actors'
import { LOOK_COLORS, wearShoes } from './sprites'
import type { Wind } from './blownHair'
import { draughtStrength } from './draught'
import { hasForcePush, hasRedShoes } from './state'
import { drawCrabPlush, drawHugPaws, isHuggingPlush } from './art/crabPlush'
import { drawDropLadder } from './art/dropLadder'
import { drawLoftLife } from './art/loft/life'
import { drawSubAgent } from './art/subAgent'
import { drawEssence } from './art/soul'
import { bakeCoast, bakeSky, COAST_WIDTH } from './art/backdrop'
import { drawNitroFocus } from './art/nitroStrike'
import { drawNitroFx } from './fx/nitro'
import { drawSlabs } from './art/slabs'
import { drawTrapdoor } from './art/trapdoor'
import { drawCablePulses } from './art/cableRoute'
import { bakeCampusDepth, drawCampusDepth, type CampusDepth } from './art/campus/depth'
import { drawCampusLife } from './art/campus/life'
import { drawDetailLife } from './art/details/index'
import { drawServerLights } from './art/serverHall'
import { drawTorches } from './art/underforge'
import { bakeFoundry, drawFoundry, type FoundryDepth } from './art/foundry/depth'
import { drawArchiveLife } from './art/archive'
import { drawBreakables } from './art/breakables'
import { drawForcePunch } from './art/forcePunch'
import { drawHookBox, drawHookGlove } from './art/hookBox'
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
import { drawCrabEnd } from './art/crabEnd'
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
import { drawGroundMessages } from './art/groundMessages'
import { drawSoulGlow, drawSoulGuide } from './art/soulGuide'
import { drawStudent } from './art/student'
import { drawBushes } from './art/campus/bushes'
import { drawMatteo } from './art/matteo'
import { drawVent } from './art/vent'
import { catColors, drawCat } from './art/cat'
import { drawTappingCat } from './art/catTap'
import { drawSpinningCat } from './art/catSpin'
import { drawTappingWarcat, drawWarcat } from './art/warcat/draw'
import { bakeWarcat, type WarcatFrames } from './art/warcat/frames'
import { drawHeroScene } from './art/heroScene'
import { drawScanBeam } from './art/scanBeam'
import { drawScanner } from './art/scanner'
import { BOOT_TIME } from './agent'
import { DETECT_TIME, isAmbushed, isScanning } from './disguise'
import { isLightingTerminal, isLit } from './terminal'
import { bakeWorld } from './art/world'
import { drawSewerLamps, type LitLamp } from './art/sewer/lamps'
import { bakeDataHall, drawDataHall, type DataHall } from './art/dataHall/depth'
import { drawGates } from './art/gates'
import { bakeFog, drawFog, type FogArt } from './art/fog'
import { drawSlidingDoors, drawStepInShade } from './art/slidingDoor'
import { isBigCat } from './catGait'
import { LATE_COLS, TILE, VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { areaAt, RETURN_DUCT, terminals, UNDERGROUND_X, zoneAt } from './level'
import { isRising } from './rise'
import { darkness, PLUGGED, unplugPose, type UnplugPose } from './unplug'
import { drawUnplugDaniel, drawUnplugSword } from './art/unplugScene'
import { drawCrawlingDaniel } from './art/crawl'
import { drawDuctFront, drawDuctLife } from './art/duct'
import { drawGrilles } from './art/grille'
import { drawLoosePackages } from './art/loosePackages'
import { drawAtticLife } from './art/attic'
import { drawRooftopLife } from './art/rooftop'
import { drawEngineDeckLife } from './art/engineDeck/life'
import { bakeJamesHeap, type JamesHeap } from './art/jamesHeap'
import { drawJames } from './art/james'
import { bakeServiceStore, drawServiceStore, type StoreRow } from './art/serviceStore'
import { isCrawling } from './crawl'
import { gameFeatures } from './gameFeatures'
import { drawLift } from './art/lift'
import { drawReturnDuctFront } from './art/returnDuct'
import { drawCordPull } from './art/cordPull'
import { drawValvePush } from './art/valvePush'
import { drawFrontRacks } from './art/frontRacks'
import { drawBundleHeap } from './art/bundle'
import { drawPitLife } from './art/pit/life'
import { drawLaunchParty } from './art/launchParty'
import { isStandingAtCord } from './cordPull'
import { isClimbingOut, isInsideRack, panelTime } from './rackExit'
import { isSpinning } from './vacuum'
import type { World } from './world'
import { viewport } from './viewport'

const COAST_START = COAST_WIDTH - 188

type Ctx = CanvasRenderingContext2D

const FADE_TIME = 1.2
const OFFSCREEN_MARGIN = 48

export interface Scenery {
  sky: HTMLCanvasElement
  volcano: HTMLCanvasElement
  coast: HTMLCanvasElement
  world: HTMLCanvasElement
  sewerLamps: LitLamp[]
  fog: FogArt
  campus: CampusDepth
  office: OfficeDepth
  servers: ServerDepth
  foundry: FoundryDepth[]
  dataHall: DataHall
  serviceStore: StoreRow[]
  jamesHeap: JamesHeap
  warcat: WarcatFrames
}

export function bakeScenery(): Scenery {
  const { canvas, sewerLamps } = bakeWorld()

  return {
    sky: bakeSky(),
    volcano: bakeVolcano(),
    coast: bakeCoast(),
    world: canvas,
    sewerLamps,
    fog: bakeFog(),
    campus: bakeCampusDepth(),
    office: bakeOfficeDepth(),
    servers: bakeServerDepth(),
    foundry: bakeFoundry(),
    dataHall: bakeDataHall(),
    serviceStore: bakeServiceStore(),
    jamesHeap: bakeJamesHeap(),
    warcat: bakeWarcat(),
  }
}

export function renderWorld(ctx: Ctx, scenery: Scenery, world: World, view: View): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  drawBackdrop(ctx, scenery, view, world)
  ctx.translate(-view.x, -view.y)
  drawCampusDepth(ctx, scenery.campus, view.x, world.clock)
  drawOfficeDepth(ctx, scenery.office, view.x, world.clock)
  drawServerDepth(ctx, scenery.servers, view.x, world.clock)
  drawFoundry(ctx, scenery.foundry, view.x, world.clock)
  drawDataHall(ctx, scenery.dataHall, world, view.x)
  drawServiceStore(ctx, scenery.serviceStore, view.x)

  ctx.drawImage(
    scenery.world,
    view.x,
    view.y,
    viewport.width,
    VIEW_HEIGHT,
    view.x,
    view.y,
    viewport.width,
    VIEW_HEIGHT,
  )

  drawSewerLamps(ctx, scenery.sewerLamps, world.clock, view.x)

  const unplug = world.unplug === null ? null : unplugPose(world.unplug, world.save.hasSword)

  drawPropsAndLights(ctx, world, unplug, view)

  if (areaAt(world.player.x) === 'service') {
    drawJames(ctx, world, scenery.jamesHeap)
  }

  drawSlidingDoors(ctx, world, view.x, viewport.width)
  gameFeatures.draw('doors', ctx, world, view)
  drawFog(ctx, scenery.fog, world, view.x, 'back')
  drawGates(ctx, world)
  drawTrapdoor(ctx, world.save.trapdoorOpen)
  drawCablePulses(ctx, world.clock, view.x)
  drawLava(ctx, world.clock)
  drawSlabs(ctx, world.slabs, world.clock)

  for (const dent of world.dents) {
    drawDent(ctx, dent)
  }

  if (world.save.stash) {
    drawStash(ctx, world.save.stash, world.clock)
  }

  for (const particle of world.particles) {
    if (particle.floor !== null) {
      fillRect(
        ctx,
        particle.color,
        particle.x,
        particle.y - particle.size + 1,
        particle.size,
        particle.size,
      )
    }
  }

  for (const essence of world.essences) {
    drawEssence(ctx, essence)
  }

  drawRelics(ctx, world)
  drawVent(ctx, world.vent, world.save.ventOpen, world.save.hasCat, world.clock)
  gameFeatures.draw('street', ctx, world, view)
  drawMatteo(ctx, world)
  drawBushes(ctx, world, view.x)
  gameFeatures.draw('streetFront', ctx, world, view)

  const area = areaAt(world.player.x)

  if (area === 'archive') {
    drawLaunchParty(ctx, world)
    drawPitLife(ctx, world)
    drawBundleHeap(ctx, world)
    drawHookBox(ctx, world)
  }

  if (area === 'servers') {
    drawFrontRacks(ctx, world.clock, panelTime(world))
  }

  const visibleEnemies = world.enemies.filter(
    (enemy) =>
      enemy.x > view.x - OFFSCREEN_MARGIN && enemy.x < view.x + viewport.width + OFFSCREEN_MARGIN,
  )

  for (const enemy of visibleEnemies) {
    drawEnemy(ctx, enemy, world.clock)
  }

  drawDisguise(ctx, world)

  const drop = world.save.swordDrop

  if (drop) {
    drawDroppedSword(ctx, drop, world.clock)
  }

  drawGrave(ctx, world.rise)

  const hugged = isHuggingPlush(world.cat)

  if (area === 'watchRoom' && !hugged) {
    drawCrabPlush(ctx, world.plush, world.save.foundPlush)
  }

  if (!world.heroScene) {
    drawCompanion(ctx, scenery, world)
  }

  if (area === 'watchRoom' && world.cat && hugged) {
    drawCrabPlush(ctx, world.plush, world.save.foundPlush)
    drawHugPaws(ctx, world.cat, catColors(world.cat, world.clock))
  }

  drawHookGlove(ctx, world, 'back')

  const look = lookOf(world.save)

  wearShoes(hasRedShoes(world.save))

  if (unplug) {
    drawUnplugSword(ctx, unplug)
  }

  if (world.heroScene) {
    drawHeroScene(ctx, world.heroScene, world.player, world.cat, scenery.warcat, world.clock, view)
  } else if (unplug && !unplug.armed) {
    drawUnplugDaniel(ctx, unplug, look)
  } else if (world.rise?.story && isRising(world)) {
    drawEntrance(ctx, world.rise, look)
  } else if (world.rise && isRising(world)) {
    drawRisingDaniel(ctx, world.rise, look)
  } else if (world.sink) {
    drawSinkingDaniel(ctx, world.sink, look, world.clock)
  } else if (world.climb?.onLadder) {
    drawClimbingDaniel(ctx, world.player, world.climb, LOOK_COLORS[look])
  } else if (world.cordPull !== null && isStandingAtCord(world)) {
    drawCordPull(ctx, world.player, world.cordPull, look)
  } else if (world.valveTime !== null) {
    drawValvePush(ctx, world.player, world.valveTime, look)
  } else if (isCrawling(world.player) || isClimbingOut(world)) {
    drawCrawlingDaniel(ctx, world.player, look)
  } else if (world.terminalFx && isLightingTerminal(world) && !world.save.hasSword) {
    drawTerminalPunch(ctx, world.player, world.terminalFx)
  } else if (!isInsideRack(world)) {
    drawPlayer(
      ctx,
      world.player,
      world.clock,
      look,
      isScanning(world),
      world.blast?.time ?? null,
      windOn(world),
    )
  }

  if (hasForcePush(world.save)) {
    drawForcePunch(ctx, world.player, world.save.hasSword)
  }

  drawHookGlove(ctx, world, 'front')
  drawStepInShade(ctx, world)

  if (world.guide) {
    drawSoulGuide(ctx, world.guide, world.clock)
  }

  drawSoulGlow(ctx, world.player, world.clock)

  if (world.disguise && isScanning(world)) {
    drawScanner(ctx, world.player, world.clock)
    drawScanBeam(ctx, world.player, world.disguise)
  }

  for (const meltdown of world.meltdowns) {
    drawMeltdown(ctx, meltdown)
  }

  for (const agent of world.subAgents) {
    drawSubAgent(ctx, agent)
  }

  for (const shot of world.shots) {
    drawShot(ctx, shot)
  }

  for (const wave of world.waves) {
    drawShockwave(ctx, wave, world.clock)
  }

  for (const enemy of visibleEnemies) {
    drawWarningGlow(ctx, enemy)
  }

  for (const smoke of world.smokes) {
    drawSmoke(ctx, smoke)
  }

  for (const particle of world.particles) {
    if (particle.floor === null) {
      fillRect(ctx, particle.color, particle.x, particle.y, 1, 1)
    }
  }

  drawCrabEnd(ctx, world, view.x)
  drawFog(ctx, scenery.fog, world, view.x, 'front')

  if (isCrawling(world.player)) {
    drawTubeFront(ctx, world, view)
  }

  if (world.recovery) {
    drawRecovery(ctx, world.recovery, world.player)
  }

  if (world.rescue !== null) {
    drawRescue(ctx, world.rescue, world.player)
  }

  for (const floater of world.floaters) {
    drawText(ctx, floater.text, floater.x - 3, floater.y - floater.time * 14, '#ffe27a')
  }

  if (world.blast) {
    drawNitroFocus(ctx, world.blast, view)
  }

  drawRoomSides(ctx, world, view)
  ctx.setTransform(1, 0, 0, 1, 0, 0)

  if (world.rise?.story) {
    drawFade(ctx, world.rise.time)
  }

  drawBlack(ctx, world.fade)
  drawPowerCut(ctx, darkness(world))
}

function drawRoomSides(ctx: Ctx, world: World, view: View): void {
  const { left, right } = zoneAt(world.player.x)

  if (right - left >= viewport.width) {
    return
  }

  fillRect(ctx, '#000', view.x, view.y, left - view.x, VIEW_HEIGHT)
  fillRect(ctx, '#000', right, view.y, view.x + viewport.width - right, VIEW_HEIGHT)
}

function drawTubeFront(ctx: Ctx, world: World, view: View): void {
  if (world.player.x < RETURN_DUCT.right * TILE) {
    drawReturnDuctFront(ctx, world, view)
  } else {
    drawDuctFront(ctx, world, view)
  }
}

function windOn(world: World): Wind | null {
  const strength = draughtStrength(world)

  return strength > 0 ? { strength, clock: world.clock } : null
}

function drawCompanion(ctx: Ctx, scenery: Scenery, world: World): void {
  if (!world.cat || world.rackExit !== null || (isBigCat(world) && isCrawling(world.player))) {
    return
  }

  const { scene } = world.tankGlass

  if (scene?.phase === 'tap') {
    if (isBigCat(world)) {
      drawTappingWarcat(ctx, scenery.warcat, world.cat, scene, world.clock)
    } else {
      drawTappingCat(ctx, world.cat, scene, world.clock)
    }
  } else if (isBigCat(world)) {
    drawWarcat(ctx, scenery.warcat, world.cat, world.clock)
  } else if (isSpinning(world)) {
    drawSpinningCat(ctx, world.cat, world.vacuum.turn, world.clock)
  } else {
    drawCat(ctx, world.cat, world.clock)
  }
}

export function renderFx(layer: FineLayer, world: World, view: View): void {
  if (!world.blast && !layer.dirty) {
    return
  }

  beginFineLayer(layer, view)
  layer.dirty = world.blast !== null

  if (world.blast) {
    drawNitroFx(layer.ctx, world.blast, world.player, view)
  }
}

function drawDisguise(ctx: Ctx, world: World): void {
  const disguise = world.disguise

  if (!disguise) {
    return
  }

  const revealing = isAmbushed(world)
  const detected = disguise.phase === 'scan' && disguise.time >= DETECT_TIME

  const scanGlitch = isScanning(world) ? 0.35 : 0

  const isRevealed = revealing || detected
  const glitch = isRevealed ? 1 : scanGlitch

  drawStudent(ctx, {
    x: disguise.x,
    y: disguise.y,
    facing: disguise.facing,
    time: world.clock,
    glitch,
    rise: revealing ? Math.min(1, disguise.time / BOOT_TIME) : 0,
  })
}

function drawPowerCut(ctx: Ctx, amount: number): void {
  if (amount <= 0) {
    return
  }

  ctx.globalAlpha = amount * 0.8
  fillRect(ctx, '#000', 0, 0, viewport.width, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}

function drawFade(ctx: Ctx, time: number): void {
  drawBlack(ctx, 1 - time / FADE_TIME)
}

function drawBlack(ctx: Ctx, amount: number): void {
  if (amount <= 0) {
    return
  }

  ctx.globalAlpha = Math.min(1, amount)
  fillRect(ctx, '#000', 0, 0, viewport.width, VIEW_HEIGHT)
  ctx.globalAlpha = 1
}

function drawBackdrop(ctx: Ctx, scenery: Scenery, view: View, world: World): void {
  let skyX: number

  if (view.x < UNDERGROUND_X) {
    skyX = view.x
  } else {
    skyX = view.x - LATE_COLS * TILE
  }

  for (let x = 0; x < viewport.width; x += VIEW_WIDTH) {
    ctx.drawImage(scenery.sky, 0, view.y, VIEW_WIDTH, VIEW_HEIGHT, x, 0, VIEW_WIDTH, VIEW_HEIGHT)
  }

  drawVolcano(ctx, scenery.volcano, skyX, view.y, world.clock, eruptionAge(world))

  const offset = Math.round(skyX * 0.25 + COAST_START) % COAST_WIDTH
  const firstWidth = Math.min(COAST_WIDTH - offset, viewport.width)

  ctx.drawImage(
    scenery.coast,
    offset,
    view.y,
    firstWidth,
    VIEW_HEIGHT,
    0,
    0,
    firstWidth,
    VIEW_HEIGHT,
  )

  if (firstWidth < viewport.width) {
    ctx.drawImage(
      scenery.coast,
      0,
      view.y,
      viewport.width - firstWidth,
      VIEW_HEIGHT,
      firstWidth,
      0,
      viewport.width - firstWidth,
      VIEW_HEIGHT,
    )
  }
}

function drawPropsAndLights(ctx: Ctx, world: World, unplug: UnplugPose | null, view: View): void {
  const clock = world.clock

  drawForgeSign(ctx, clock)
  drawCampusLife(ctx, clock, view.x)
  drawDetailLife(ctx, world, view.x)
  drawOfficeLife(ctx, clock)
  drawServerLights(ctx, clock)
  drawTorches(ctx, clock)
  drawArchiveLife(ctx, clock, view.x)
  drawQuenchTanks(ctx, clock, view.x)
  drawCatwalkLamps(ctx, view.x)
  drawBreakables(ctx, world)
  drawLift(ctx, world)
  drawGrilles(ctx, world)
  drawEngineDeckLife(ctx, clock, view.x)
  drawAtticLife(ctx, clock, view.x)
  drawRooftopLife(ctx, clock, view.x)
  drawDropLadder(ctx, world)

  if (areaAt(world.player.x) === 'loft') {
    drawLoftLife(ctx, world)
  }

  if (isCrawling(world.player)) {
    drawDuctLife(ctx, world.player, world.ductLife, clock)
  }

  drawLoosePackages(ctx, world.packages, clock)
  drawForgeLife(ctx, clock)
  drawDataCenterLights(ctx, clock, world.unplug, unplug?.plug ?? PLUGGED)
  drawGroundMessages(ctx, world.messageGlows, clock)

  terminals.forEach((box, i) => {
    const wakingFx = world.terminalFx?.index === i ? world.terminalFx : null

    drawTerminalState(ctx, box, isLit(world.save, i), clock, wakingFx)
  })
}
