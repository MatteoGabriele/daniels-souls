<script setup lang="ts">
import type { Component } from 'vue'
import { initAudio } from '#engine/audio'
import { sounds } from '~/game/audio/sounds'
import { createGame, type Game } from '~/game/game'
import type { DevGift } from '~/game/devGrant'
import type { DevRoom } from '~/game/devRooms'
import { createHudState } from '~/game/hud'
import { KEY_ACTIONS } from '~/game/input'
import type { RunKind } from '~/game/runs'

const props = defineProps<{ touch: boolean }>()

provideTouch(toRef(props, 'touch'))

const hud = reactive(createHudState())
const frame = ref<HTMLElement | null>(null)
const screen = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const fxCanvas = ref<HTMLCanvasElement | null>(null)
const game = shallowRef<Game | null>(null)
const story = ref<{ advance: () => void } | null>(null)
const title = ref<{ handleKey: (event: KeyboardEvent) => boolean } | null>(null)
const ending = ref<{ advance: () => void } | null>(null)
const introStep = ref<'title' | 'story'>('title')
const controlsOpen = ref(false)
const controls = ref<{ handleKey: (event: KeyboardEvent) => void } | null>(null)
const { best, recordTime } = useBestTime()
const newBest = ref(false)
const canContinue = ref(false)
const nextCycle = ref<number | null>(null)
const canPause = computed(() => hud.mode === 'play' || hud.mode === 'pause')
const isPortrait = useMediaQuery('(orientation: portrait)')
const mustTurn = computed(() => props.touch && isPortrait.value === true)
const sizeObserver = new ResizeObserver(fitView)
let resumeAfterControls = false

const DevMenu = loadDevMenu()

function loadDevMenu(): Component | null {
  if (import.meta.dev) {
    return defineAsyncComponent(() => import('~/components/DevMenu.vue'))
  }

  return null
}

onMounted(() => {
  if (canvas.value && fxCanvas.value) {
    game.value = createGame(canvas.value, fxCanvas.value, hud)
  }

  canContinue.value = game.value?.canContinue() ?? false
  nextCycle.value = game.value?.nextCycle() ?? null
  window.addEventListener('keydown', onPageKeyDown)
  document.addEventListener('visibilitychange', pauseWhenHidden)

  if (screen.value) {
    sizeObserver.observe(screen.value)
  }

  focusScreen()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onPageKeyDown)
  document.removeEventListener('visibilitychange', pauseWhenHidden)
  sizeObserver.disconnect()
  game.value?.destroy()
})

watch(
  () => hud.mode,
  (mode) => {
    if (mode === 'end') {
      newBest.value = hud.speedrun && recordTime(hud.runTime)
    }
  },
)

watch(mustTurn, (turn) => {
  if (turn) {
    game.value?.pause()
  }
})

function fitView(): void {
  const element = screen.value

  if (element?.clientHeight) {
    game.value?.resize(element.clientWidth / element.clientHeight)
  }
}

function pauseWhenHidden(): void {
  if (document.hidden) {
    game.value?.pause()
  }
}

function focusScreen(): void {
  screen.value?.focus()
}

function showStory(): void {
  introStep.value = 'story'
  game.value?.playStoryMusic()
  focusScreen()
}

function begin(): void {
  game.value?.begin()
  focusScreen()
}

function resume(): void {
  game.value?.resume()
  focusScreen()
}

function closeMenu(): void {
  game.value?.closeMenu()
  focusScreen()
}

function rest(): void {
  game.value?.rest()
  focusScreen()
}

function cancelRest(): void {
  game.value?.cancelRest()
  focusScreen()
}

function startRun(kind: RunKind): void {
  game.value?.startRun(kind)
  focusScreen()
}

function togglePause(): void {
  if (hud.mode === 'pause') {
    begin()
  } else {
    game.value?.pause()
  }

  focusScreen()
}

function visitRoom(room: DevRoom): void {
  if (hud.mode === 'pause') {
    begin()
  }

  game.value?.devVisit(room)
  focusScreen()
}

function grantGift(gift: DevGift): void {
  if (hud.mode === 'pause') {
    begin()
  }

  game.value?.devGrant(gift)
  focusScreen()
}

function handlePauseKey(event: KeyboardEvent): boolean {
  if (event.code !== 'KeyP' && event.code !== 'Escape') {
    return false
  }

  if (event.metaKey || event.ctrlKey || event.altKey || !canPause.value) {
    return false
  }

  if (!event.repeat) {
    togglePause()
  }

  return true
}

function openControls(): void {
  resumeAfterControls = hud.mode === 'play'
  game.value?.pause()
  controlsOpen.value = true
}

function closeControls(): void {
  controlsOpen.value = false

  if (resumeAfterControls && hud.mode === 'pause') {
    begin()
  }

  resumeAfterControls = false
  focusScreen()
}

function toggleControls(): void {
  if (controlsOpen.value) {
    closeControls()
  } else {
    openControls()
  }
}

function handleControlsKey(event: KeyboardEvent): boolean {
  if (event.code === 'KeyH' && !event.repeat) {
    toggleControls()
  } else if (controlsOpen.value && !event.repeat && (event.code === 'Escape' || isEnter(event))) {
    closeControls()
  } else if (controlsOpen.value && event.code !== 'KeyM') {
    controls.value?.handleKey(event)
  } else {
    return false
  }

  return true
}

const usesPad = computed(() => hud.mode === 'play' && hud.pad.visible)

function handlePadKey(event: KeyboardEvent): boolean {
  if (!usesPad.value || event.metaKey || event.ctrlKey || event.altKey) {
    return false
  }

  const digit = /^(?:Digit|Numpad)(\d)$/.exec(event.code)?.[1]

  const leaves =
    event.code === 'Escape' ||
    event.code === 'KeyE' ||
    (isEnter(event) && hud.pad.status === 'right')

  if (!digit && !leaves && event.code !== 'Backspace') {
    return false
  }

  if (event.repeat) {
    return true
  }

  if (digit) {
    game.value?.padDigit(digit)
  } else if (leaves) {
    game.value?.padClose()
  } else {
    game.value?.padErase()
  }

  return true
}

function onKeyDown(event: KeyboardEvent): void {
  if (handlePadKey(event) || handleControlsKey(event) || handlePauseKey(event)) {
    event.preventDefault()

    return
  }

  if (event.code === 'KeyM') {
    game.value?.toggleSound()

    return
  }

  if (hud.skippable && event.code === 'KeyS') {
    event.preventDefault()
    game.value?.skipIntro()

    return
  }

  if (hud.mode === 'rest' && event.code === 'Escape') {
    event.preventDefault()
    cancelRest()

    return
  }

  if (hud.mode === 'rest' && event.code === 'KeyE' && !event.repeat) {
    event.preventDefault()
    sounds.confirm()
    rest()

    return
  }

  if (hud.mode === 'menu' && (event.code === 'Escape' || event.code === 'KeyE')) {
    event.preventDefault()
    closeMenu()

    return
  }

  if (event.target === screen.value && advanceScreen(event)) {
    event.preventDefault()

    return
  }

  const action = KEY_ACTIONS[event.code]

  if (!action || hud.mode !== 'play') {
    return
  }

  event.preventDefault()
  game.value?.press(action)
}

function isEnter(event: KeyboardEvent): boolean {
  return event.code === 'Enter' || event.code === 'NumpadEnter'
}

const IGNORED_KEYS = new Set(['Tab', 'Shift', 'Control', 'Alt', 'Meta', 'CapsLock'])

function isAnyKey(event: KeyboardEvent): boolean {
  return (
    !event.repeat &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.altKey &&
    !IGNORED_KEYS.has(event.key)
  )
}

function advanceScreen(event: KeyboardEvent): boolean {
  if (hud.mode === 'start' && introStep.value === 'title') {
    return title.value?.handleKey(event) ?? false
  }

  if (hud.mode === 'start' && isAnyKey(event)) {
    story.value?.advance()
  } else if (hud.mode === 'end' && isAnyKey(event)) {
    ending.value?.advance()
  } else if (hud.mode === 'pause' && isEnter(event)) {
    begin()
  } else {
    return false
  }

  return true
}

function onPageKeyDown(event: KeyboardEvent): void {
  if (event.target !== document.body || event.code === 'KeyM') {
    return
  }

  if (handleControlsKey(event) || handlePauseKey(event) || advanceScreen(event)) {
    event.preventDefault()
  }
}

function onKeyUp(event: KeyboardEvent): void {
  const action = KEY_ACTIONS[event.code]

  if (action) {
    game.value?.release(action)
  }
}

function onBlur(): void {
  if (!props.touch) {
    game.value?.pause()
  }
}

function onButtonClick(event: MouseEvent): void {
  const button = event.target instanceof Element ? event.target.closest('button') : null

  if (!button || button.getAttribute('aria-disabled') === 'true') {
    return
  }

  initAudio()

  if (!button.hasAttribute('data-quiet')) {
    sounds.confirm()
  }
}

function tapDialogue(): void {
  if (!hud.dialogue.visible) {
    return
  }

  game.value?.press('advance')
  game.value?.release('advance')
}

function onPointerDown(event: PointerEvent): void {
  if (hud.mode !== 'play' || !canvas.value) {
    return
  }

  event.preventDefault()
  focusScreen()

  if (event.pointerType !== 'mouse') {
    tapDialogue()

    return
  }

  const bounds = canvas.value.getBoundingClientRect()

  game.value?.pointerPunch((event.clientX - bounds.left) / bounds.width)
}
</script>

<template>
  <div ref="frame" class="frame" :class="{ touch }">
    <div
      ref="screen"
      class="screen"
      tabindex="0"
      :aria-label="
        touch ? `Daniel's Souls` : `Daniel's Souls. Click to focus, then use the keyboard.`
      "
      @keydown="onKeyDown"
      @keyup="onKeyUp"
      @click.capture="onButtonClick"
      @blur="onBlur"
    >
      <canvas ref="canvas" @pointerdown="onPointerDown" />
      <canvas ref="fxCanvas" class="fx" aria-hidden="true" />
      <GameHud :hud="hud" @skip="game?.skipIntro()" />
      <TouchControls
        v-if="touch && hud.mode === 'play' && !usesPad"
        :hud="hud"
        @press="game?.press($event)"
        @release="game?.release($event)"
      />

      <KeyPad
        v-if="usesPad"
        :pad="hud.pad"
        @digit="game?.padDigit($event)"
        @erase="game?.padErase()"
        @close="game?.padClose()"
      />

      <TitleScreen
        v-if="hud.mode === 'start' && introStep === 'title'"
        ref="title"
        :best="best"
        :can-continue="canContinue"
        :next-cycle="nextCycle"
        @start="showStory"
        @resume="resume"
        @next="startRun('next')"
        @speedrun="startRun('speedrun')"
        @controls="openControls"
      />

      <StoryScreen v-else-if="hud.mode === 'start'" ref="story" @wake="begin" />

      <ScreenOverlay v-else-if="hud.mode === 'pause'" title="Paused">
        <button type="button" @click="begin">Keep going</button>
      </ScreenOverlay>

      <ScreenOverlay v-else-if="hud.mode === 'dead'" title="BUILD FAILED." variant="death">
        <p>{{ hud.deathLine }}</p>
      </ScreenOverlay>

      <RestPrompt
        v-else-if="hud.mode === 'rest'"
        :has-duck="hud.hasDuck"
        @rest="rest"
        @cancel="cancelRest"
      />

      <UpgradeMenu
        v-else-if="hud.mode === 'menu'"
        :souls="hud.souls"
        :upgrades="hud.upgrades"
        @buy="game?.buyUpgrade($event)"
        @close="closeMenu"
      />

      <EndScreen
        v-else-if="hud.mode === 'end'"
        ref="ending"
        :hud="hud"
        :best="best"
        :new-best="newBest"
        @run="startRun"
      />

      <div v-if="!touch" class="edge-fade" aria-hidden="true" />

      <ControlsPanel v-if="controlsOpen" ref="controls" @close="closeControls" />

      <component :is="DevMenu" v-if="DevMenu && canPause" @visit="visitRoom" @grant="grantGift" />

      <ScreenToggles
        :can-pause="canPause"
        :paused="hud.mode === 'pause'"
        :music-on="hud.musicOn"
        :sound-on="hud.soundOn"
        :target="frame"
        :compact="touch && hud.mode === 'play'"
        @pause="togglePause"
        @music="game?.toggleMusic()"
        @sound="game?.toggleSound()"
        @controls="toggleControls"
      />
    </div>
    <RotatePrompt v-if="mustTurn" />
  </div>
</template>

<style scoped>
.frame {
  --unit: min(1cqw, 1.7778cqh);
  display: grid;
  place-items: center;
  width: 100%;
  height: 100vh;
}

.frame:fullscreen {
  --widest: 100vw;
}

.frame.touch {
  --band: max(0px, (100vw - 100dvh * 480 / 180) / 2);
  --safe-left: max(0px, env(safe-area-inset-left) - var(--band));
  --safe-right: max(0px, env(safe-area-inset-right) - var(--band));
  --safe-bottom: env(safe-area-inset-bottom);
  --big: clamp(46px, 17.7778cqh - 16px, 84px);
  --small: max(44px, var(--big) * 0.76);
  --left-row: calc(46px + var(--big) * 2.2 + var(--small) + var(--safe-left));
  --right-row: calc(46px + var(--big) * 2 + var(--small) * 2 + var(--safe-right));
  position: fixed;
  inset: 0;
  height: 100dvh;
  overflow: hidden;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
}

.screen {
  position: relative;
  width: min(100vw, calc(100vh * 16 / 9), var(--widest, 1480px));
  aspect-ratio: 16 / 9;
  container-type: size;
  background: #000;
  overflow: hidden;
  outline: none;
}

.touch .screen {
  width: min(100vw, 100dvh * 480 / 180);
  height: min(100dvh, 100vw * 9 / 16);
  aspect-ratio: auto;
}

.edge-fade {
  position: absolute;
  inset: 0;
  z-index: 3;
  background:
    linear-gradient(to right, #000, #0000 4%, #0000 96%, #000),
    linear-gradient(to bottom, #000, #0000 7%, #0000 93%, #000);
  pointer-events: none;
}

.frame:not(.touch) .screen:focus-visible {
  box-shadow: inset 0 0 0 3px var(--gold);
}

.screen::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at center, #0000 55%, #000a 100%),
    linear-gradient(#0000 65%, #00000030 65%) 0 0 / 100% calc(100% / 180);
  pointer-events: none;
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
}

canvas.fx {
  image-rendering: auto;
  pointer-events: none;
}
</style>
