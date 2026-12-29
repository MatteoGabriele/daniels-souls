<script setup lang="ts">
import type { HudState } from '~/game/hud'
import type { Action } from '~/game/input'

const props = defineProps<{ hud: HudState }>()
const emit = defineEmits<{ press: [action: Action]; release: [action: Action] }>()

const { held, onDown, onMove, onUp } = useTouchActions({
  press: (action) => emit('press', action),
  release: (action) => emit('release', action),
})

const resting = computed(() => props.hud.cinematic || props.hud.dialogue.visible)
const nitroReady = computed(() => props.hud.encore >= props.hud.encoreGoal)
</script>

<template>
  <div
    class="touch-controls"
    :class="{ resting }"
    @pointerdown="onDown"
    @pointermove="onMove"
    @pointerup="onUp"
    @pointercancel="onUp"
    @lostpointercapture="onUp"
    @contextmenu.prevent
  >
    <div class="walk">
      <button type="button" tabindex="-1" data-quiet data-slide data-action="left" aria-label="Walk left" :class="{ held: held.has('left') }"><PixelIcon name="left" /></button>
      <button type="button" tabindex="-1" data-quiet data-slide data-action="right" aria-label="Walk right" :class="{ held: held.has('right') }"><PixelIcon name="right" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="down" class="down" aria-label="Drop down" :class="{ held: held.has('down') }"><PixelIcon name="down" /></button>
    </div>
    <div class="act">
      <button v-if="hud.action.visible" type="button" tabindex="-1" data-quiet data-action="interact" class="small interact" aria-label="Interact" :class="{ held: held.has('interact') }"><PixelIcon name="hand" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="heal" class="small heal" :aria-label="`Heal, ${hud.hotfixes} left`" :class="{ held: held.has('heal'), ready: hud.canHeal, empty: hud.hotfixes === 0 }">
        <FlaskIcon /><b>{{ hud.hotfixes }}</b>
      </button>
      <button v-if="nitroReady" type="button" tabindex="-1" data-quiet data-action="nitro" class="small nitro" aria-label="Nitro" :class="{ held: held.has('nitro') }"><PixelIcon name="bolt" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="punch" class="punch" aria-label="Punch" :class="{ held: held.has('punch') }"><PixelIcon name="fist" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="jump" class="jump" aria-label="Jump" :class="{ held: held.has('jump') }"><PixelIcon name="jump" /></button>
    </div>
  </div>
</template>

<style scoped>
.touch-controls {
  --big: clamp(56px, 17cqh, 84px);
  --small: clamp(46px, 13cqh, 64px);
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  transition: opacity 0.3s;
}

.resting {
  opacity: 0;
}

.walk,
.act {
  position: absolute;
  bottom: calc(10px + var(--safe-bottom));
  display: grid;
  gap: 8px;
}

.walk {
  left: calc(14px + var(--safe-left));
  grid-template-columns: repeat(2, calc(var(--big) * 1.1)) var(--small);
}

.act {
  right: calc(14px + var(--safe-right));
  grid-template-columns: var(--small) repeat(2, calc(var(--big) * 1.1));
  justify-items: center;
  align-items: end;
}

button {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: var(--big);
  padding: 0;
  border: 2px solid #c9b48a88;
  border-radius: 6px;
  background: #0a050799;
  color: #f4ead6cc;
  font: 20px/1 VT323, monospace;
  pointer-events: auto;
  touch-action: none;
}

.resting button {
  pointer-events: none;
}

.walk {
  align-items: end;
}

.down,
.small {
  width: var(--small);
  height: var(--small);
}

.interact {
  grid-area: 1 / 2;
  border-color: #ffe27a;
  color: #ffe27a;
}

.heal {
  grid-area: 2 / 1;
}

.nitro {
  grid-area: 1 / 3;
  border-color: #00dc82;
  color: #b8ffd9;
  box-shadow: 0 0 14px #00dc82aa;
}

.punch {
  grid-area: 2 / 2;
}

.jump {
  grid-area: 2 / 3;
}

svg {
  width: 32px;
  height: 32px;
}

.down svg,
.small svg {
  width: 24px;
  height: 24px;
}

.flask {
  height: 60%;
}

b {
  position: absolute;
  right: 4px;
  bottom: 1px;
  font-weight: normal;
  color: #fff;
}

.ready {
  border-color: #00dc82;
  box-shadow: 0 0 10px #00dc8288;
}

.empty .flask {
  opacity: 0.3;
  filter: grayscale(1);
}

.empty b {
  color: #e05a5a;
}

.held {
  background: #c9b48a;
  color: #14100c;
}
</style>
