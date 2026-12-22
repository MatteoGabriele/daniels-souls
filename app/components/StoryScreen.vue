<script setup lang="ts">
const emit = defineEmits<{ wake: [] }>()

const { parts, done, finish } = useTypewriter([
  'Hack week at GitHub HQ. The sun set and never rose again.',
  'Then the AI agents came. They opened pull requests by the thousand.',
  'Daniel Roe kept reviewing. The queue only grew, until it buried him.',
  'The agents tore the soul of open source to pieces. They carry them still.',
  'Rise. Take it back.',
])

function advance(): void {
  if (done.value) emit('wake')
  else finish()
}

defineExpose({ advance })
</script>

<template>
  <ScreenOverlay class="story" @click="advance">
    <p class="chapter">GitHub HQ</p>
    <div class="lines">
      <p v-for="(part, i) in parts" :key="i" :class="{ last: i === parts.length - 1 }">
        {{ part.typed }}<i v-if="part.active" class="cursor" aria-hidden="true" /><span class="rest">{{ part.rest }}</span>
      </p>
    </div>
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

.story .chapter {
  font: 600 max(13px, 2.2cqw) Cinzel, serif;
  font-style: normal;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #c9b48f;
}

.lines {
  display: grid;
  gap: 0.9cqw;
  max-width: 72cqw;
}

.story .lines p {
  max-width: none;
  font: max(14px, 2.3cqw)/1.2 VT323, monospace;
  font-style: normal;
  letter-spacing: 0.04em;
  color: #e9dcc4;
}

.story .lines .last {
  margin-top: 0.8cqw;
  color: var(--gold);
  text-shadow: 0 0 1.4cqw #f2b63266;
}

.rest {
  visibility: hidden;
}

.cursor {
  display: inline-block;
  width: 0.55em;
  height: 0.9em;
  margin-right: -0.55em;
  vertical-align: -0.1em;
  background: currentcolor;
  animation: blink 0.8s steps(1) infinite;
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

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
