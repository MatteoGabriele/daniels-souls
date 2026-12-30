<script setup lang="ts">
import type { HudState } from '~/game/hud'
import type { Action } from '~/game/input'
import type { Deed } from '~/game/interactions'

const DEED_NAMES: Record<Deed, string> = {
  rest: 'Rest',
  open: 'Open',
  climb: 'Climb',
  look: 'Look',
  talk: 'Talk',
  plug: 'Pull the plug',
  wheel: 'Turn the valve',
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
      <button
        type="button"
        tabindex="-1"
        data-quiet
        data-slide
        data-action="left"
        aria-label="Walk left"
        :class="{ held: held.has('left') }"
      >
        <PixelIcon name="left" />
      </button>
      <button
        type="button"
        tabindex="-1"
        data-quiet
        data-slide
        data-action="right"
        aria-label="Walk right"
        :class="{ held: held.has('right') }"
      >
        <PixelIcon name="right" />
      </button>
      <button
        type="button"
        tabindex="-1"
        data-quiet
        data-action="down"
        class="down"
        aria-label="Drop down"
        :class="{ held: held.has('down') }"
      >
        <PixelIcon name="down" />
      </button>
    </div>
    <div class="act">
      <button
        type="button"
        tabindex="-1"
        data-quiet
        data-action="jump"
        class="jump"
        aria-label="Jump"
        :class="{ held: held.has('jump') }"
      >
        <PixelIcon name="up" />
      </button>
      <button
        type="button"
        tabindex="-1"
        data-quiet
        data-action="punch"
        class="punch"
        aria-label="Punch"
        :class="{ held: held.has('punch') }"
      >
        <TouchIcon name="glove" />
      </button>
      <button
        type="button"
        tabindex="-1"
        data-quiet
        data-action="heal"
        class="heal"
        :aria-label="`Heal, ${hud.hotfixes} left`"
        :class="{ held: held.has('heal'), ready: hud.canHeal, empty: hud.hotfixes === 0 }"
      >
        <FlaskIcon /><b>{{ hud.hotfixes }}</b>
      </button>
      <button
        v-if="nitroReady"
        type="button"
        tabindex="-1"
        data-quiet
        data-action="nitro"
        class="nitro"
        aria-label="Nitro"
        :class="{ held: held.has('nitro') }"
      >
        <TouchIcon name="bolt" />
      </button>
      <button
        v-if="hud.action.visible"
        type="button"
        tabindex="-1"
        data-quiet
        data-action="interact"
        class="interact"
        :aria-label="DEED_NAMES[hud.action.deed]"
        :class="{ held: held.has('interact') }"
      >
        <TouchIcon :name="hud.action.deed" />
      </button>
    </div>
  </div>
</template>

<style scoped>
.touch-controls {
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
  bottom: 8px;
  display: flex;
  align-items: flex-end;
  gap: 8px;
}

.walk {
  left: calc(14px + var(--safe-left));
}

.act {
  right: calc(14px + var(--safe-right));
  flex-direction: row-reverse;
}

button {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: var(--big);
  height: var(--big);
  padding: 0;
  border: 2px solid #c9b48a88;
  border-radius: 6px;
  background: #0a050799;
  color: #f4ead6cc;
  font:
    20px/1 VT323,
    monospace;
  pointer-events: auto;
  touch-action: none;
}

.resting button {
  pointer-events: none;
}

.walk button {
  width: calc(var(--big) * 1.1);
}

.act button {
  border-radius: 50%;
}

.walk .down,
.act :is(.heal, .nitro, .interact) {
  width: var(--small);
  height: var(--small);
}

.interact {
  border-color: #ffe27a;
}

.nitro {
  border-color: #00dc82;
  box-shadow: 0 0 14px #00dc82aa;
}

svg {
  width: 32px;
  height: 32px;
}

.punch canvas {
  width: round(down, var(--big) * 0.72, 16px);
  height: round(down, var(--big) * 0.72, 16px);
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
  right: 6px;
  bottom: 3px;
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
