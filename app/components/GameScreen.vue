<script setup lang="ts">
import { createGame, type Game } from '~/game/game'
import { createHudState } from '~/game/hud'
import { KEY_ACTIONS, type Action } from '~/game/input'

const hud = reactive(createHudState())
const frame = ref<HTMLElement | null>(null)
const screen = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const game = shallowRef<Game | null>(null)

onMounted(() => {
  if (canvas.value) game.value = createGame(canvas.value, hud)
})

onBeforeUnmount(() => game.value?.destroy())

function focusScreen(): void {
  screen.value?.focus()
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
  if ((hud.mode === 'start' || hud.mode === 'pause') && event.code === 'Enter' && event.target === screen.value) {
    event.preventDefault()
    begin()
    return
  }
  const action = KEY_ACTIONS[event.code]
  if (!action || hud.mode !== 'play') return
  event.preventDefault()
  game.value?.press(action)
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

      <ScreenOverlay v-if="hud.mode === 'start'">
        <GameLogo />
        <p class="chapter">Chapter One: Club Tropicana</p>
        <p>George has lost his voice. It broke into gold pieces, and the club took every one. Take it back.</p>
        <KeyGuide />
        <button type="button" @click="begin">Wake up</button>
      </ScreenOverlay>

      <ScreenOverlay v-else-if="hud.mode === 'pause'" title="Paused">
        <button type="button" @click="begin">Keep going</button>
      </ScreenOverlay>

      <ScreenOverlay v-else-if="hud.mode === 'dead'" title="CARELESS." variant="death">
        <p>{{ hud.deathLine }}</p>
      </ScreenOverlay>

      <UpgradeMenu
        v-else-if="hud.mode === 'menu'"
        :voice="hud.voice"
        :upgrades="hud.upgrades"
        @buy="game?.buyUpgrade($event)"
        @close="closeMenu"
      />

      <ScreenOverlay v-else-if="hud.mode === 'end'" title="End of Chapter One">
        <p>
          George walks out of the staff door into the cold. Piece by piece, his voice is back, and he tries one note.
          It cracks. It's terrible. It's wonderful. The Edge of Heaven rests on his shoulder, and nothing rattles behind him. The rest of his voice is out there somewhere.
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

.chapter.chapter {
  font: 600 max(13px, 2.4cqw) Cinzel, serif;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: var(--gold);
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
