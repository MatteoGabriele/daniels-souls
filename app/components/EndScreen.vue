<script setup lang="ts">
import type { HudState } from '~/game/hud'
import type { RunKind } from '~/game/runs'

defineProps<{ hud: HudState; best: number | null; newBest: boolean }>()
const emit = defineEmits<{ run: [kind: RunKind] }>()

const { parts, done, finish } = useTypewriter([
  'Daniel pulled the plug.\nThe racks went dark, one by one.',
  'The agents fell silent.\nThe soul of open source was free.',
  'Then, deep in the dark, a fan spun up.\nA new pull request opened.',
  'Pending review.',
])

function advance(): void {
  if (!done.value) finish()
}

defineExpose({ advance })
</script>

<template>
  <ScreenOverlay class="ending" @click="advance">
    <TypedLines title="The End?" :parts="parts" />
    <div class="after" :class="{ on: done }">
      <p v-if="hud.speedrun" class="time">
        <b>{{ formatRunTime(hud.runTime) }}</b>
        <span v-if="newBest">New best time!</span>
        <span v-else-if="best !== null">Best {{ formatRunTime(best) }}</span>
      </p>
      <p class="stats">{{ hud.endStats }}</p>
      <div class="buttons">
        <ShareButton v-if="hud.speedrun" :time="hud.runTime" />
        <button type="button" :class="{ quiet: hud.speedrun }" @click.stop="emit('run', 'next')">Game+ {{ hud.cycle + 1 }}</button>
        <button type="button" class="quiet" @click.stop="emit('run', 'speedrun')">{{ hud.speedrun ? 'Run again' : 'Speedrun' }}</button>
        <button type="button" class="quiet" @click.stop="emit('run', 'new')">New game</button>
      </div>
    </div>
  </ScreenOverlay>
</template>

<style scoped>
.ending {
  gap: 2.4cqw;
  cursor: pointer;
  background: #030102;
}

.ending.ending {
  gap: min(2.4cqw, 4.3cqh);
  padding-block: min(4cqw, 4cqh);
}

.after {
  display: grid;
  justify-items: center;
  gap: min(1.6cqw, 2.9cqh);
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.8s, visibility 0.8s;
}

.after.on {
  opacity: 1;
  visibility: visible;
}

.ending .stats,
.ending .time {
  max-width: 70cqw;
  font: max(12px, 1.8cqw)/1.3 VT323, monospace;
  font-style: normal;
  color: #c9b48f;
}

.time {
  display: flex;
  align-items: baseline;
  gap: 1.4cqw;
}

.time b {
  font-size: max(20px, 4.4cqw);
  font-weight: normal;
  line-height: 1;
  color: #ffe9a8;
}

.buttons {
  display: flex;
  gap: 1.4cqw;
}

.ending .buttons :deep(button) {
  font-size: max(14px, 2.2cqw);
  min-height: min(44px, 11cqh);
}

.ending .buttons .quiet {
  background: none;
  border-color: #c9b48f66;
  color: #e9dcc4;
}

.ending .buttons .quiet:hover {
  border-color: var(--gold);
}
</style>
