<script setup lang="ts">
const emit = defineEmits<{ wake: [] }>()

const { parts, done, finish } = useTypewriter([
  'AI agents spawned in The Forge by the thousand.\nThe pull requests never stopped.',
  'Daniel reviewed them all night.\nAt PR nine thousand, he had enough.',
  'The agents drained the souls of open source devs.\nSo he set out to stop them at the source.',
  'Take it back.',
])

function advance(): void {
  if (done.value) {
    emit('wake')
  } else {
    finish()
  }
}

defineExpose({ advance })
</script>

<template>
  <ScreenOverlay class="story" @click="advance">
    <TypedLines title="The Forge" :parts="parts" />
    <div class="prompt" :class="{ on: done }">
      <PressPrompt />
    </div>
  </ScreenOverlay>
</template>

<style scoped>
.story {
  gap: calc(2.4 * var(--unit));
  cursor: pointer;
  background: #030102;
}

.prompt {
  opacity: 0;
  transition: opacity 0.8s;
}

.prompt.on {
  opacity: 1;
}
</style>
