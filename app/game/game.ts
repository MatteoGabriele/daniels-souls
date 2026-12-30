import { createDoubleTap } from '#engine/input'
import { createLoop } from '#engine/loop'
import { initAudio, setMuted } from '#engine/audio'
import { context2d, createFineLayer, resizeFineLayer } from '#engine/pixel'
import { setAmbiencePlace } from './audio/ambience/ambience'
import {
  MUSIC_VOLUME,
  musicBeat,
  queueHymn,
  setMusicEnabled,
  setMusicPaused,
  setMusicSection,
  setMusicVolume,
  setSoundMix,
  setVoiceLevel,
  startMusic,
  stopMusic,
} from './audio/music'
import { MUSIC_ONLY, soundMixAt } from './audio/musicPlaces'
import { sounds } from './audio/sounds'
import { BEAT } from './audio/tempo'
import { updateBeltSounds } from './beltSounds'
import { currentView, followPlayer } from './camera'
import { collectSouls, queuePunch, startPunch, updateAttack, updateShockwaveHits } from './combat'
import { MAX_FRAME_TIME, MAX_STEP_TIME, VIEW_HEIGHT } from './constants'
import { updateEffects } from './effects'
import { updateEnemies } from './enemies'
import { releaseNitro, updateBlast } from './nitro'
import type { HudState } from './hud'
import { checkHazards } from './hazards'
import { checkHeadStomp } from './headStomp'
import { isCrawling } from './crawl'
import { dropDown } from './dropDown'
import { updateDropHint } from './dropHint'
import { isPullingCord, pullCord, updateCordPull } from './cordPull'
import { askPineapple, updateApproval, updateParty } from './party'
import { updatePartySounds } from './partySounds'
import { updateRackExit } from './rackExit'
import { isStaged } from './staged'
import { STAND_STILL } from './approach'
import { isMeetingMatteo, meetingInput, updateMatteo } from './matteo'
import { isHearingWarning, updateWarning, warningInput } from './matteoWarning'
import { updateTapTrigger } from './catTap'
import { isCrabEnding, updateCrabEnd } from './crabEnd'
import { updateVeil } from './veil'
import { updateDuctLife } from './ductLife'
import { updateLiftShut } from './liftDoors'
import { updatePackages } from './loosePackages'
import { enterRackHatch, stepThroughPassage } from './passages'
import { updateShots } from './shots'
import { updateSwordDrop } from './swordDrop'
import { updateHorde } from './horde'
import { updateAftermath } from './aftermath'
import { createRun, tickRunClock, type RunKind } from './runs'
import { updateEruption } from './eruption'
import { updateForge } from './forge'
import { refreshUpgrades, syncHud, tickHudTimers } from './hudSync'
import { grantGift, type DevGift } from './devGrant'
import { visitRoom, type DevRoom } from './devRooms'
import { updateDoorSwing } from './doorSwing'
import { updateGroundMessages } from './groundMessages'
import { updateSoulGuide } from './soulGuide'
import { updateFog } from './fog'
import { gameFeatures } from './gameFeatures'
import { updateFollowers } from './followers'
import type { Action, HeldActions } from './input'
import { nearbyTerminal, nearbyPlace, updateInteractions } from './interactions'
import { areaAt, soulCaches } from './level'
import { advanceMonologue, updateMonologue } from './monologue'
import { isBossPresenting } from './bossIntro'
import { approachInput, isHoldingDaniel, updateDisguise } from './disguise'
import { updateHealHint } from './healHint'
import {
  createSaveRecorder,
  createTipsRecorder,
  loadFinished,
  loadSave,
  loadTips,
  recordFinished,
} from './memory'
import { startDash, startHeal, updatePlayer } from './player'
import { rideSlabs, updateSlabs } from './slabs'
import { openTrapdoor } from './trapdoor'
import { climbNearbyLadder, isClimbing, updateClimb } from './climb'
import { updateLooseWire } from './looseWire'
import { closePad, eraseDigit, openPad, padInput, typeDigit, updatePad } from './wallPad'
import { lookAtPlush } from './crabPlush'
import { askJames, updateJames } from './james'
import { isWatchingBooks, jamHatch, updateBookcase } from './bookcase'
import { updateDraught } from './draught'
import { updateAdminChair } from './adminChair'
import { updateChatter } from './chatter'
import { updateSubAgents } from './subAgents'
import { startValve, updateValve } from './valveWheel'
import { hookInput, openHookBox, updateHookBox } from './hookBox'
import { updateRestlessBox } from './restlessBox'
import { isBundleFight, updateBundleFight, wakeBundle } from './bundleFight'
import { updateVentilation } from './ventilation'
import { isLightingTerminal, updateTerminalFx } from './terminal'
import { enterDoorway, isCrossing, updateCrossing } from './doorways'
import { updateMeltdowns } from './meltdown'
import { collectRelics, countRelics, RELIC_COUNT } from './relics'
import { updateRecovery } from './recovery'
import { isRising, skipRise, startRise, updateRise } from './rise'
import { updateSink } from './sink'
import { updateHeroScene } from './heroScene'
import { startUnplug, updateUnplug } from './unplug'
import { restAtGrave, updateCat } from './cat'
import { updateCatWake } from './catWake'
import { bakeScenery, renderFx, renderWorld } from './render'
import { sceneMusic } from './sceneMusic'
import {
  createSaveState,
  encoreGoal,
  maxHealth,
  UPGRADES,
  upgradeCost,
  type UpgradeId,
} from './state'
import { updateVacuum } from './vacuum'
import { createWorld, resetLevel, showToast, type World } from './world'
import { viewport } from './viewport'

const DEATH_LINES = [
  'Works on my machine.',
  'Agents: 1. Daniel: 0.',
  'Merged without review.',
  'Hydration mismatch.',
  'Even the terminal winced.',
  'Back to the Forge.',
]

const DEATH_PAUSE = 2.6
const AUTOSAVE_TIME = 1

const isFirstPlay = () => loadSave() === null && loadFinished() === null

function sceneInput(world: World): HeldActions {
  if (world.monologue) {
    return STAND_STILL
  }

  if (isHearingWarning(world)) {
    return warningInput(world)
  }

  if (isWatchingBooks(world)) {
    return STAND_STILL
  }

  if (world.hookScene) {
    return hookInput(world)
  }

  if (world.pad) {
    return padInput(world)
  }

  return isMeetingMatteo(world) ? meetingInput(world) : approachInput(world)
}

export interface Game {
  press: (action: Action) => void
  skipIntro: () => void
  devVisit: (room: DevRoom) => void
  devGrant: (gift: DevGift) => void
  release: (action: Action) => void
  pointerPunch: (screenX: number) => void
  padDigit: (digit: string) => void
  padErase: () => void
  padClose: () => void
  begin: () => void
  playStoryMusic: () => void
  canContinue: () => boolean
  nextCycle: () => number | null
  resume: () => void
  pause: () => void
  rest: () => void
  cancelRest: () => void
  buyUpgrade: (id: UpgradeId) => void
  closeMenu: () => void
  startRun: (kind: RunKind) => void
  resize: (aspect: number) => void
  toggleMusic: () => void
  toggleSound: () => void
  destroy: () => void
}

export function createGame(
  canvas: HTMLCanvasElement,
  fxCanvas: HTMLCanvasElement,
  hud: HudState,
): Game {
  const ctx = context2d(canvas)
  const fx = createFineLayer(fxCanvas, viewport)

  canvas.height = VIEW_HEIGHT
  fitCanvas()

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const scenery = bakeScenery()
  const held: HeldActions = new Set()
  const isDoubleTap = createDoubleTap<Action>()
  const tips = loadTips()
  const saveRecorder = createSaveRecorder()
  const tipsRecorder = createTipsRecorder()
  let world: World = createWorld(createSaveState(), hud, tips, isFirstPlay())
  let autosaveTimer = 0
  let deathTimer = 0

  const loop = createLoop({
    update,
    render: renderFrame,
    maxFrameTime: MAX_FRAME_TIME,
    maxStepTime: MAX_STEP_TIME,
  })

  saveRecorder.restart(world.save)
  tipsRecorder.restart(tips)

  function fitCanvas(): void {
    canvas.width = viewport.width
    ctx.imageSmoothingEnabled = false
    resizeFineLayer(fx)
  }

  function resize(aspect: number): void {
    viewport.fit(aspect)

    if (viewport.width !== canvas.width) {
      fitCanvas()
    }
  }

  function autosave(dt: number): void {
    if ((autosaveTimer += dt) < AUTOSAVE_TIME) {
      return
    }

    autosaveTimer = 0
    tipsRecorder.record(tips)

    if (hud.mode === 'start' || hud.mode === 'dead' || world.save.speedrun) {
      return
    }

    saveRecorder.record(world.save)
  }

  function update(dt: number): void {
    if (hud.mode === 'pause') {
      return
    }

    world.clock += dt
    tickRunClock(world, dt)
    tickHudTimers(world, dt)
    updateVacuum(world, dt)

    if (hud.mode === 'dead') {
      updateEffects(world, dt)

      if ((deathTimer -= dt) <= 0) {
        respawn()
      }

      return
    }

    if (hud.mode !== 'play') {
      return
    }

    if (world.unplug !== null) {
      updateEffects(world, dt)

      if (updateUnplug(world, dt)) {
        finish()
      }

      return
    }

    if (world.heroScene) {
      updateEffects(world, dt)
      updateHeroScene(world, dt)

      return
    }

    updateRise(world, dt)
    updateTerminalFx(world, dt)

    if (isRising(world) || isLightingTerminal(world)) {
      updateCat(world, dt)
      updateMonologue(world, dt)
      updateSlabs(world, dt)
      updateEffects(world, dt)

      return
    }

    if (world.freeze > 0) {
      world.freeze -= dt

      return
    }

    if (world.sink) {
      updateSink(world, dt)
      updateSlabs(world, dt)
      updateEffects(world, dt)

      if (world.player.dead) {
        die()
      }

      return
    }

    if (isCrossing(world)) {
      updateCrossing(world, dt)
      updateEffects(world, dt)

      return
    }

    updateClimb(world, dt)

    if (isClimbing(world)) {
      updateSlabs(world, dt)
      updateEffects(world, dt)

      return
    }

    updateVeilScene(dt)

    if (isPullingCord(world)) {
      updateCordPull(world, dt)
      updateCat(world, dt)
      updateEffects(world, dt)

      return
    }

    if (world.rackExit !== null) {
      updateRackExit(world, dt)
      updateEnemies(world, dt)
      updateEffects(world, dt)

      return
    }

    updateParty(world, dt)
    updateDisguise(world, dt)
    updateMatteo(world, dt)
    updateWarning(world, dt)
    updateJames(world, dt)
    updateTapTrigger(world)
    updateCrabEnd(world, dt)
    updateValve(world, dt)
    updateHookBox(world, dt)
    updateRestlessBox(world, dt)
    updateBundleFight(world, dt)
    updatePad(world, dt)
    updateBookcase(world, dt)
    updateDraught(world, dt)
    updateAdminChair(world, dt)
    gameFeatures.update('scene', world, dt)
    updateHealHint(world)
    updateGroundMessages(world, dt)
    updateSoulGuide(world, dt)

    if (world.monologue || isHoldingDaniel(world) || isStaged(world)) {
      updateMonologue(world, dt)
      updateCat(world, dt)
      updatePackages(world, dt)
      updatePlayer(world, sceneInput(world), dt)

      if (isCrabEnding(world)) {
        updateBlast(world, dt)
      }

      updateEffects(world, dt)

      return
    }

    updateSlabs(world, dt)

    const previousY = world.player.y
    const input = isBossPresenting(world) ? STAND_STILL : held

    updatePlayer(world, input, dt)
    rideSlabs(world, previousY)
    checkHeadStomp(world, input, previousY)
    updateAttack(world, dt)
    checkHazards(world)
    collectSouls(world)
    collectRelics(world)
    updateRecovery(world, dt)
    updateSwordDrop(world, dt)
    updateInteractions(world)
    wakeBundle(world)
    updateDropHint(world, dt)
    stepThroughPassage(world)
    updateCatWake(world, dt)
    updateDuctLife(world, dt)
    updateLiftShut(world, dt)
    updateLooseWire(world, dt)
    updateSubAgents(world, dt)
    updateChatter(world, dt)
    updateVentilation(world, dt)
    updateBeltSounds(world, dt)
    updatePartySounds(world, dt)
    updateEruption(world)
    updateForge(world, dt)
    updateAftermath(world, dt)
    updateHorde(world, dt)
    updateFog(world, dt)
    updateFollowers(world, dt)
    updateDoorSwing(world, dt)
    gameFeatures.update('play', world, dt)
    updateEnemies(world, dt)
    updateCat(world, dt)
    updateBlast(world, dt)
    updateShockwaveHits(world)
    updateMeltdowns(world, dt)
    updateShots(world, dt)
    updatePackages(world, dt)
    updateEffects(world, dt)

    if (world.player.dead) {
      die()
    }
  }

  function updateVeilScene(dt: number): void {
    const before = world.veilTime

    updateVeil(world, dt)
    updateApproval(world, before)
  }

  function renderFrame(dt: number): void {
    autosave(dt)
    world.beat = musicBeat() ?? world.clock / BEAT
    followPlayer(world)

    const area = areaAt(world.player.x)

    const soundMix = isBundleFight(world) ? MUSIC_ONLY : soundMixAt(world.player.x)

    setSoundMix(soundMix)
    setAmbiencePlace(area, world.cameraX)

    const view = currentView(world, reduceMotion.matches)

    renderWorld(ctx, scenery, world, view)
    renderFx(fx, world, view)
    syncHud(world, view)
    setVoiceLevel(world.save.encore / encoreGoal(world.save))
  }

  function die(): void {
    hud.mode = 'dead'
    hud.deathLine = DEATH_LINES[Math.floor(Math.random() * DEATH_LINES.length)] ?? ''
    deathTimer = DEATH_PAUSE
    held.clear()
    sounds.death()
    setMusicVolume(MUSIC_VOLUME * 0.25)
  }

  function respawn(): void {
    const save = world.save
    const messages: string[] = []

    if (save.stash) {
      save.lostForever += save.stash.amount
      messages.push(`${save.stash.amount} Souls lost forever.`)
    }

    save.stash =
      save.souls > 0 ? { x: world.player.x, y: world.player.y, amount: save.souls } : null

    if (save.stash && !tips.stash) {
      tips.stash = true
      messages.push('Your Souls wait where you fell.')
    }

    save.souls = 0
    save.encore = 0

    const inFight =
      world.horde !== null || world.enemies.some((enemy) => enemy.kind === 'boss' && !enemy.dead)

    resetLevel(world)

    if (inFight) {
      setMusicSection('main')
    }

    setMusicVolume(MUSIC_VOLUME)
    hud.mode = 'play'
    startRise(world, false)
    restAtGrave(world)

    if (messages.length) {
      showToast(world, messages.join(' '))
    }
  }

  function askRest(): void {
    if (nearbyTerminal(world) < 0) {
      return
    }

    held.clear()
    hud.mode = 'rest'
  }

  function cancelRest(): void {
    if (hud.mode === 'rest') {
      hud.mode = 'play'
    }
  }

  function rest(): void {
    if (hud.mode !== 'rest') {
      return
    }

    const index = nearbyTerminal(world)

    if (index < 0) {
      hud.mode = 'play'

      return
    }

    const { x, y } = world.player

    world.save.checkpoint = index
    resetLevel(world)
    world.player.x = x
    world.player.y = y
    held.clear()
    hud.mode = 'menu'
    refreshUpgrades(world)
    setMusicSection('organ')
  }

  function finish(): void {
    const save = world.save
    const hidden = soulCaches.reduce((total, cache) => total + cache.count, 0)

    hud.endStats = `Agents stopped: ${save.kills} · Souls: ${save.souls} · Hidden Souls found: ${save.foundSouls.length}/${hidden} · Relics: ${countRelics(save)}/${RELIC_COUNT} · Lost forever: ${save.lostForever}`
    hud.mode = 'end'
    recordFinished(save)
    setMusicSection('organ')
  }

  function press(action: Action): void {
    if (held.has(action)) {
      return
    }

    if (world.monologue && hud.mode === 'play') {
      held.add(action)

      if (action === 'advance' || action === 'interact') {
        advanceMonologue(world)
      }

      return
    }

    if (hud.cinematic) {
      return
    }

    held.add(action)

    if (
      hud.mode !== 'play' ||
      world.player.dead ||
      world.sink ||
      world.unplug !== null ||
      isRising(world) ||
      isLightingTerminal(world) ||
      isClimbing(world) ||
      isCrossing(world)
    ) {
      return
    }

    const player = world.player

    if (
      isStaged(world) ||
      isHoldingDaniel(world) ||
      isBossPresenting(world) ||
      isCrawling(player)
    ) {
      return
    }

    if (action === 'down') {
      dropDown(world)
    }

    if (action === 'jump') {
      jumpOrDrop()
    }

    if (action === 'punch') {
      if (player.attack) {
        queuePunch(world)
      } else {
        startPunch(world)
      }
    }

    if (
      (action === 'left' || action === 'right') &&
      isDoubleTap(action, performance.now() / 1000)
    ) {
      startDash(world, held)
    }

    if (action === 'nitro') {
      releaseNitro(world)
    }

    if (action === 'heal') {
      startHeal(world)
    }

    if (action === 'interact') {
      interact()
    }
  }

  function jumpOrDrop(): void {
    const player = world.player

    if (held.has('down') && (dropDown(world) || !player.onGround)) {
      return
    }

    player.jumpBuffer = 0.12
  }

  function interact(): void {
    const place = nearbyPlace(world)

    if (place === 'terminal') {
      askRest()
    }

    if (place === 'plug') {
      startUnplug(world)
    }

    if (place === 'trapdoor') {
      openTrapdoor(world)
    }

    if (place === 'ladder') {
      climbNearbyLadder(world)
    }

    if (place === 'cord') {
      pullCord(world)
    }

    if (place === 'valve') {
      startValve(world)
    }

    if (place === 'hook') {
      openHookBox(world)
    }

    if (place === 'pineapple') {
      askPineapple(world)
    }

    if (place === 'rack') {
      enterRackHatch(world)
    }

    if (place === 'door' && !jamHatch(world)) {
      enterDoorway(world)
    }

    if (place === 'pad') {
      openPad(world)
    }

    if (place === 'plush') {
      lookAtPlush(world)
    }

    if (place === 'james') {
      askJames(world)
    }
  }

  function devVisit(room: DevRoom): void {
    if (!import.meta.dev || hud.mode !== 'play') {
      return
    }

    if (
      hud.cinematic ||
      world.player.dead ||
      world.heroScene ||
      world.unplug !== null ||
      isRising(world) ||
      isCrabEnding(world) ||
      isWatchingBooks(world)
    ) {
      showToast(world, 'Dev: not during a scene.', 1.2)

      return
    }

    held.clear()
    visitRoom(world, room)
  }

  function devGrant(gift: DevGift): void {
    if (!import.meta.dev || hud.mode !== 'play') {
      return
    }

    if (
      hud.cinematic ||
      world.player.dead ||
      world.sink ||
      world.monologue ||
      world.heroScene ||
      world.unplug !== null ||
      isRising(world) ||
      isLightingTerminal(world) ||
      isClimbing(world) ||
      isCrossing(world) ||
      isStaged(world) ||
      isHoldingDaniel(world)
    ) {
      showToast(world, 'Dev: not during a scene.', 1.2)

      return
    }

    grantGift(world, gift)
  }

  function pointerPunch(screenX: number): void {
    if (hud.mode !== 'play') {
      return
    }

    if (
      hud.cinematic ||
      world.sink ||
      world.unplug !== null ||
      isRising(world) ||
      isClimbing(world) ||
      isCrossing(world)
    ) {
      return
    }

    if (
      world.monologue ||
      isStaged(world) ||
      isHoldingDaniel(world) ||
      isBossPresenting(world) ||
      isCrawling(world.player)
    ) {
      return
    }

    const player = world.player

    if (player.attack) {
      queuePunch(world)

      return
    }

    const worldX = screenX * viewport.width + world.cameraX

    player.facing = worldX < player.x ? -1 : 1
    startPunch(world)
  }

  function buyUpgrade(id: UpgradeId): void {
    const save = world.save
    const upgrade = UPGRADES.find((option) => option.id === id)
    const cost = upgrade ? upgradeCost(save, upgrade) : undefined

    if (cost === undefined || save.souls < cost) {
      return
    }

    save.souls -= cost
    save.upgrades[id]++
    world.player.health = maxHealth(save)
    refreshUpgrades(world)
  }

  function closeMenu(): void {
    hud.mode = 'play'

    if (sceneMusic(world.save) === 'main') {
      queueHymn()
    }
  }

  function playStoryMusic(): void {
    initAudio()
    startMusic()
    setMusicSection('organ')
    setMusicPaused(false)
  }

  function begin(): void {
    const firstTime = hud.mode === 'start'

    initAudio()
    startMusic()
    setMusicPaused(false)
    hud.mode = 'play'
    loop.skipTime()

    if (firstTime) {
      startRise(world, true)
    }
  }

  function resume(): void {
    const saved = loadSave()

    if (!saved) {
      return
    }

    world = createWorld(saved, hud, tips)
    saveRecorder.restart(saved)
    initAudio()
    startMusic()
    setMusicSection(sceneMusic(saved))
    setMusicPaused(false)
    hud.mode = 'play'
    loop.skipTime()
  }

  function nextCycle(): number | null {
    const finished = loadFinished()

    return finished && finished.cycle + 1
  }

  function pause(): void {
    held.clear()

    if (hud.mode !== 'play') {
      return
    }

    hud.mode = 'pause'
    setMusicPaused(true)
  }

  function startRun(kind: RunKind): void {
    const finished = hud.mode === 'end' ? world.save : (loadFinished() ?? world.save)

    world = createWorld(createRun(kind, finished), hud, tips)
    saveRecorder.restart(world.save)
    playStoryMusic()
    hud.mode = 'play'
    loop.skipTime()
    startRise(world, true)

    if (world.save.speedrun) {
      skipRise(world)
    }
  }

  function toggleMusic(): void {
    hud.musicOn = !hud.musicOn
    setMusicEnabled(hud.musicOn)
  }

  function toggleSound(): void {
    hud.soundOn = !hud.soundOn
    setMuted(!hud.soundOn)
  }

  loop.start()

  function skipIntro(): void {
    skipRise(world)
  }

  function release(action: Action): void {
    held.delete(action)
  }

  function padDigit(digit: string): void {
    typeDigit(world, digit)
  }

  function padErase(): void {
    eraseDigit(world)
  }

  function padClose(): void {
    closePad(world)
  }

  function canContinue(): boolean {
    return loadSave() !== null
  }

  function destroy(): void {
    loop.stop()
    stopMusic()
  }

  return {
    press,
    skipIntro,
    devVisit,
    devGrant,
    release,
    pointerPunch,
    padDigit,
    padErase,
    padClose,
    begin,
    playStoryMusic,
    canContinue,
    nextCycle,
    resume,
    pause,
    rest,
    cancelRest,
    buyUpgrade,
    closeMenu,
    startRun,
    resize,
    toggleMusic,
    toggleSound,
    destroy,
  }
}
