<script setup lang="ts">
defineProps<{ stats: string }>()
const emit = defineEmits<{ restart: [] }>()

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
      <p class="stats">{{ stats }}</p>
      <button type="button" :disabled="!done" @click.stop="emit('restart')">Play again</button>
    </div>
  </ScreenOverlay>
</template>

<style scoped>
.ending {
  gap: 2.4cqw;
  cursor: pointer;
  background: #030102;
}

.after {
  display: grid;
  justify-items: center;
  gap: 1.6cqw;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.8s, visibility 0.8s;
}

.after.on {
  opacity: 1;
  visibility: visible;
}

.ending .stats {
  max-width: 70cqw;
  font: max(12px, 1.8cqw)/1.3 VT323, monospace;
  font-style: normal;
  color: #c9b48f;
}
</style>
