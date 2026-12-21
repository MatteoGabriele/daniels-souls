<script setup lang="ts">
import type { Action } from '~/game/input'

const emit = defineEmits<{ press: [action: Action]; release: [action: Action] }>()

const MOVE_BUTTONS: [Action, string][] = [['left', '◀'], ['right', '▶']]
const ACTION_BUTTONS: [Action, string][] = [['jump', 'Jump'], ['punch', 'Punch'], ['dash', 'Dash'], ['faith', 'Faith'], ['heal', 'Heal'], ['interact', 'E']]

function press(event: PointerEvent, action: Action): void {
  event.preventDefault()
  emit('press', action)
}
</script>

<template>
  <div class="touch">
    <div v-for="group in [MOVE_BUTTONS, ACTION_BUTTONS]" :key="group[0]?.[0]">
      <button
        v-for="[action, label] in group"
        :key="action"
        type="button"
        :aria-label="action"
        @pointerdown="press($event, action)"
        @pointerup="emit('release', action)"
        @pointerleave="emit('release', action)"
        @pointercancel="emit('release', action)"
      >
        {{ label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.touch {
  display: none;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 14px;
}

.touch div {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

button {
  min-width: 56px;
  min-height: 56px;
  font: 20px/1 VT323, monospace;
  border-radius: 8px;
  border: 2px solid var(--gold);
  background: var(--gold);
  color: #1a0a10;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

@media (pointer: coarse) {
  .touch {
    display: flex;
  }
}
</style>
