<script setup lang="ts">
import { createGame, type Game } from '~/game/game'
import { createHudState } from '~/game/hud'
import { KEY_ACTIONS, type Action } from '~/game/input'

const hud = reactive(createHudState())
const frame = ref<HTMLElement | null>(null)
const screen = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const game = shallowRef<Game | null>(null)
const introStep = ref<'title' | 'story'>('title')

onMounted(() => {
  if (canvas.value) game.value = createGame(canvas.value, hud)
  window.addEventListener('keydown', onPageKeyDown)
  focusScreen()
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onPageKeyDown)
  game.value?.destroy()
})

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

function closeMenu(): void {
  game.value?.closeMenu()
  focusScreen()
}

function restart(): void {
  game.value?.restart()
  focusScreen()
}

function onKeyDown(event: KeyboardEvent): void {
  if (event.code === 'KeyM') {
    game.value?.toggleSound()
    return
  }
  if (hud.mode === 'menu' && (event.code === 'Escape' || event.code === 'KeyE')) {
    event.preventDefault()
    closeMenu()
    return
  }
  if (isEnter(event) && event.target === screen.value && advanceScreen()) {
    event.preventDefault()
    return
  }
  const action = KEY_ACTIONS[event.code]
  if (!action || hud.mode !== 'play') return
  event.preventDefault()
  game.value?.press(action)
}

function isEnter(event: KeyboardEvent): boolean {
  return event.code === 'Enter' || event.code === 'NumpadEnter'
}

function advanceScreen(): boolean {
  if (hud.mode === 'start' && introStep.value === 'title') showStory()
  else if (hud.mode === 'start' || hud.mode === 'pause') begin()
  else return false
  return true
}

function onPageKeyDown(event: KeyboardEvent): void {
  if (event.target !== document.body || !isEnter(event)) return
  if (advanceScreen()) event.preventDefault()
}

function onKeyUp(event: KeyboardEvent): void {
  const action = KEY_ACTIONS[event.code]
  if (action) game.value?.release(action)
}

function onBlur(): void {
  if (window.matchMedia('(pointer: coarse)').matches) return
  game.value?.pause()
}

function onPointerDown(event: PointerEvent): void {
  if (hud.mode !== 'play' || !canvas.value) return
  event.preventDefault()
  focusScreen()
  const bounds = canvas.value.getBoundingClientRect()
  game.value?.pointerPunch((event.clientX - bounds.left) / bounds.width)
}

function onTouchPress(action: Action): void {
  if (hud.mode === 'start' && introStep.value === 'title') {
    showStory()
    return
  }
  if (hud.mode === 'start' || hud.mode === 'pause') begin()
  game.value?.press(action)
}
</script>

<template>
  <div ref="frame" class="frame">
    <div
      ref="screen"
      class="screen"
      tabindex="0"
      aria-label="Dark George. Click to focus, then use the keyboard."
      @keydown="onKeyDown"
      @keyup="onKeyUp"
      @blur="onBlur"
    >
      <canvas ref="canvas" @pointerdown="onPointerDown" />
      <GameHud :hud="hud" />

      <TitleScreen v-if="hud.mode === 'start' && introStep === 'title'" @start="showStory" />

      <StoryScreen v-else-if="hud.mode === 'start'" @wake="begin" />

      <ScreenOverlay v-else-if="hud.mode === 'pause'" title="Paused">
        <button type="button" @click="begin">Keep going</button>
      </ScreenOverlay>

      <ScreenOverlay v-else-if="hud.mode === 'dead'" title="CARELESS." variant="death">
        <p>{{ hud.deathLine }}</p>
      </ScreenOverlay>

      <UpgradeMenu
        v-else-if="hud.mode === 'menu'"
        :souls="hud.souls"
        :upgrades="hud.upgrades"
        @buy="game?.buyUpgrade($event)"
        @close="closeMenu"
      />

      <ScreenOverlay v-else-if="hud.mode === 'end'" title="End of Chapter One">
        <p>
          George kicks open the staff door. The dark thins, and a grey dawn creeps over the sea. His soul is back. He tries one note.
        </p>
        <p>
          It cracks. It's terrible. It's wonderful. It's soul. The bones lie still, but some of his soul is still out there.
        </p>
        <p class="stats">{{ hud.endStats }}</p>
        <button type="button" @click="restart">Play again</button>
      </ScreenOverlay>

      <ScreenToggles
        :music-on="hud.musicOn"
        :sound-on="hud.soundOn"
        :target="frame"
        @music="game?.toggleMusic()"
        @sound="game?.toggleSound()"
      />
    </div>

    <TouchControls @press="onTouchPress" @release="game?.release($event)" />
  </div>
</template>

<style scoped>
.frame {
  --controls: 0px;
  display: grid;
  place-items: center;
  gap: 12px;
  width: 100%;
  background: #000;
}

.screen {
  position: relative;
  width: min(100vw, calc((100dvh - var(--controls)) * 16 / 9));
  aspect-ratio: 16 / 9;
  container-type: inline-size;
  background: #000;
  overflow: hidden;
  outline: none;
}

.screen:focus-visible {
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

.stats {
  font: max(13px, 2.4cqw) VT323, monospace;
  color: var(--ink);
}

@media (pointer: coarse) {
  .frame {
    --controls: 150px;
  }
}
</style>
