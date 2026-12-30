<script setup lang="ts">
defineProps<{ title: string }>()

const touch = useTouch()
const body = ref<HTMLElement | null>(null)

function buttons(): HTMLButtonElement[] {
  return Array.from(body.value?.querySelectorAll('button') ?? [])
}

function move(step: number): void {
  const list = buttons()
  const index = list.findIndex((button) => button === document.activeElement)

  list[(index + step + list.length) % list.length]?.focus()
}

function focusHovered(event: MouseEvent): void {
  if (event.target instanceof Element) {
    event.target.closest('button')?.focus()
  }
}

onMounted(() => buttons()[0]?.focus())
</script>

<template>
  <ScreenOverlay>
    <div class="terminal" :class="{ touch }">
      <div class="bar">{{ title }}</div>
      <div
        ref="body"
        class="body"
        @keydown.up.prevent="move(-1)"
        @keydown.down.prevent="move(1)"
        @mouseover="focusHovered"
      >
        <slot />
      </div>
    </div>
  </ScreenOverlay>
</template>

<style scoped>
.terminal {
  --green: #7cf27c;
  --white: #f4ead6;
  text-align: left;
  background: #050a05;
  border: 2px solid #3a4a3a;
  border-radius: 4px;
  box-shadow: 0 0 calc(2 * var(--unit)) #7cf27c22;
  font:
    max(12px, calc(2.1 * var(--unit)))/1.25 VT323,
    monospace;
  color: var(--green);
  text-shadow: 0 0 calc(0.4 * var(--unit)) #7cf27c88;
}

.bar {
  padding: calc(0.2 * var(--unit)) calc(1.2 * var(--unit));
  background: #3a4a3a;
  color: #050a05;
  text-shadow: none;
}

.body {
  box-sizing: content-box;
  width: 52ch;
  min-height: 12.5em;
  padding: calc(1.2 * var(--unit)) calc(1.8 * var(--unit)) calc(1.4 * var(--unit));
}

.terminal.terminal :deep(p) {
  max-width: none;
  white-space: nowrap;
  color: var(--green);
  font: inherit;
}

.terminal.terminal :deep(.command) {
  color: var(--white);
  margin-bottom: calc(0.4 * var(--unit));
}

.terminal.terminal :deep(.warning) {
  color: var(--gold);
}

.terminal.terminal :deep(.choices) {
  display: grid;
  justify-items: start;
  margin-top: calc(1 * var(--unit));
}

.terminal.terminal :deep(button) {
  position: relative;
  min-height: 0;
  padding: 0 0 0 2ch;
  border: 0;
  border-radius: 0;
  background: none;
  color: var(--green);
  font: inherit;
  text-align: left;
  text-shadow: inherit;
}

.terminal.touch .bar {
  padding: 3px 18px;
}

.terminal.touch .body {
  min-height: 0;
  padding: 12px 18px;
}

.terminal.terminal.touch :deep(button) {
  min-width: 100%;
  padding-block: 0.4em;
}

.terminal.terminal.touch :deep(button:focus)::after {
  content: none;
}

.terminal.terminal :deep(button:focus) {
  outline: none;
  color: var(--white);
}

.terminal.terminal :deep(button:focus)::before {
  content: '$';
  position: absolute;
  left: 0;
}

.terminal.terminal :deep(button:focus)::after {
  content: '';
  position: absolute;
  top: 0.15em;
  left: calc(100% + 0.3em);
  width: 0.5em;
  height: 0.9em;
  background: currentColor;
  animation: blink 0.8s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
