<script setup lang="ts">
import { DEV_GIFTS, type DevGift } from '~/game/devGrant'
import { DEV_ROOMS, type DevRoom } from '~/game/devRooms'

const emit = defineEmits<{ visit: [room: DevRoom]; grant: [gift: DevGift] }>()

const open = ref(false)

function visit(room: DevRoom): void {
  open.value = false
  emit('visit', room)
}

function grant(gift: DevGift): void {
  open.value = false
  emit('grant', gift)
}
</script>

<template>
  <div class="dev">
    <button type="button" :aria-expanded="open" @pointerdown.prevent @click="open = !open">
      Dev
    </button>
    <div v-if="open" class="panel">
      <ul class="gifts">
        <li v-for="gift in DEV_GIFTS" :key="gift.id">
          <button type="button" @pointerdown.prevent @click="grant(gift.id)">
            {{ gift.name }}
          </button>
        </li>
      </ul>
      <ul>
        <li v-for="room in DEV_ROOMS" :key="room.name">
          <button type="button" @pointerdown.prevent @click="visit(room)">{{ room.name }}</button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.dev {
  position: absolute;
  top: 1.2cqw;
  left: 50%;
  z-index: 4;
  display: grid;
  justify-items: center;
  gap: 0.6cqw;
  transform: translateX(-50%);
  font:
    max(12px, 2cqw)/1 VT323,
    monospace;
}

.panel {
  display: grid;
  gap: 1cqw;
  padding: 0.8cqw;
  background: #000d;
  border: max(1px, 0.2cqw) solid #c9b48a66;
}

ul {
  display: grid;
  grid-template-columns: repeat(3, auto);
  gap: 0.4cqw;
  margin: 0;
  padding: 0;
  list-style: none;
}

.gifts button:not(:hover, :focus-visible) {
  color: var(--gold);
}

button {
  width: 100%;
  padding: 0.35em 0.8em;
  border: max(1px, 0.2cqw) solid #c9b48a66;
  background: #000a;
  color: var(--ink);
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}

.dev > button {
  width: max-content;
}

button:is(:hover, :focus-visible) {
  outline: none;
  background: #c9b48a;
  color: #14100c;
}
</style>
