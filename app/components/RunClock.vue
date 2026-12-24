<script setup lang="ts">
import type { HudState } from '~/game/hud'

defineProps<{ hud: HudState }>()
</script>

<template>
  <div class="clock" role="timer" aria-live="off">{{ formatRunTime(hud.runTime) }}</div>
</template>

<style scoped>
.clock {
  position: absolute;
  right: 4cqw;
  top: 3cqw;
  z-index: 1;
  font: max(13px, 2.8cqw)/1 VT323, monospace;
  font-variant-numeric: tabular-nums;
  color: #ffe9a8;
}
</style>
