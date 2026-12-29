<script setup lang="ts">
import type { HudState } from '~/game/hud'
import type { Action } from '~/game/input'
import type { Deed } from '~/game/interactions'

const DEED_NAMES: Record<Deed, string> = {
  rest: 'Rest', open: 'Open', climb: 'Climb', look: 'Look', talk: 'Talk', plug: 'Pull the plug', wheel: 'Turn the valve',
}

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
      <button v-if="hud.action.visible" type="button" tabindex="-1" data-quiet data-action="interact" class="interact" :aria-label="DEED_NAMES[hud.action.deed]" :class="{ held: held.has('interact') }"><TouchIcon :name="hud.action.deed" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="heal" class="heal" :aria-label="`Heal, ${hud.hotfixes} left`" :class="{ held: held.has('heal'), ready: hud.canHeal, empty: hud.hotfixes === 0 }">
        <FlaskIcon /><b>{{ hud.hotfixes }}</b>
      </button>
      <button v-if="nitroReady" type="button" tabindex="-1" data-quiet data-action="nitro" class="nitro" aria-label="Nitro" :class="{ held: held.has('nitro') }"><TouchIcon name="bolt" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="punch" class="punch" aria-label="Punch" :class="{ held: held.has('punch') }"><TouchIcon name="fist" /></button>
      <button type="button" tabindex="-1" data-quiet data-action="jump" class="jump" aria-label="Jump" :class="{ held: held.has('jump') }"><TouchIcon name="jump" /></button>
    </div>
  </div>
</template>

<style scoped>
.touch-controls {
  --big: clamp(56px, 17cqh, 84px);
  --small: clamp(46px, 13cqh, 64px);
  --step: clamp(0.86px, 0.2564cqh, 1.2px);
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  transition: opacity 0.3s;
}

.resting {
  opacity: 0;
}

.walk {
  position: absolute;
  bottom: calc(10px + var(--safe-bottom));
  display: grid;
  align-items: end;
  gap: 8px;
  left: calc(14px + var(--safe-left));
  grid-template-columns: repeat(2, calc(var(--big) * 1.1)) var(--small);
}

.act button {
  position: absolute;
  right: calc(var(--right) * var(--step) + var(--safe-right));
  bottom: calc(var(--bottom) * var(--step) + var(--safe-bottom));
  width: calc(var(--size) * var(--step));
  height: calc(var(--size) * var(--step));
  border-radius: 50%;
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

.down {
  width: var(--small);
  height: var(--small);
}

.interact {
  --size: 56;
  --right: 200;
  --bottom: 14;
  border-color: #ffe27a;
}

.heal {
  --size: 56;
  --right: 106;
  --bottom: 96;
}

.nitro {
  --size: 60;
  --right: 30;
  --bottom: 120;
  border-color: #00dc82;
  box-shadow: 0 0 14px #00dc82aa;
}

.punch {
  --size: 92;
  --right: 18;
  --bottom: 16;
}

.jump {
  --size: 70;
  --right: 122;
  --bottom: 14;
}

svg {
  width: 32px;
  height: 32px;
}

.punch canvas {
  width: 48px;
  height: 48px;
}

.down svg {
  width: 24px;
  height: 24px;
}

.flask {
  height: 55%;
}

b {
  position: absolute;
  right: 8px;
  bottom: 4px;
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
