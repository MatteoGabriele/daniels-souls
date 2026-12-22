<script setup lang="ts">
const emit = defineEmits<{ wake: [] }>()

const { parts, done, finish } = useTypewriter([
  'AI agents spawned in The Forge by the thousand.\nThe pull requests never stopped.',
  'Daniel Roe reviewed them all night.\nAt PR nine thousand, he had enough.',
  'The agents drained the souls of open source devs.\nSo he set out to stop them at the source.',
  'Take it back.',
])

function advance(): void {
  if (done.value) emit('wake')
  else finish()
}

defineExpose({ advance })
</script>

<template>
  <ScreenOverlay class="story" @click="advance">
    <TypedLines title="The Forge" :parts="parts" />
    <div class="prompt" :class="{ on: done }">
      <PressPrompt />
    </div>
    <footer class="rules" :class="{ on: done }">
      <KeyGuide />
    </footer>
  </ScreenOverlay>
</template>

<style scoped>
.story {
  gap: 2.4cqw;
  padding-bottom: 11cqw;
  cursor: pointer;
  background: #030102;
}

.prompt,
.rules {
  opacity: 0;
  transition: opacity 0.8s;
}

.prompt.on {
  opacity: 1;
}

.rules.on {
  opacity: 0.8;
}

.rules {
  position: absolute;
  bottom: 3cqw;
  left: 50%;
  translate: -50% 0;
  width: 76cqw;
  padding-top: 1.6cqw;
  border-top: 1px solid #c9b48f33;
  font: max(11px, 1.7cqw)/1.3 VT323, monospace;
}
</style>
