<script setup lang="ts">
import { initAudio } from '#engine/audio'
import { sounds } from '~/game/audio/sounds'

type Choice = 'start' | 'resume' | 'next' | 'speedrun' | 'controls'

const touch = useTouch()
const props = defineProps<{ best: number | null; canContinue: boolean; nextCycle: number | null }>()
const emit = defineEmits<{ start: []; resume: []; next: []; speedrun: []; controls: [] }>()

const picked = ref<Choice | null>(null)
const confirming = ref(false)

const selected = computed<Choice>(() => {
  const firstChoice = props.canContinue ? 'resume' : 'start'

  return picked.value ?? firstChoice
})

const hasPlayed = computed(
  () => props.canContinue || props.nextCycle !== null || props.best !== null,
)

const items = computed(() => {
  const choices: { id: Choice; label: string; shown: boolean }[] = [
    { id: 'start', label: 'New game', shown: true },
    { id: 'resume', label: 'Continue', shown: props.canContinue },
    { id: 'next', label: `Game+ ${props.nextCycle}`, shown: props.nextCycle !== null },
    { id: 'speedrun', label: 'Speedrun', shown: hasPlayed.value },
    { id: 'controls', label: 'Controls', shown: true },
  ]

  return choices.filter((item) => item.shown)
})

function select(id: Choice): void {
  if (id === selected.value) {
    return
  }

  confirming.value = false
  picked.value = id
  sounds.menuMove()
}

function move(step: number): void {
  const choices = items.value
  const index = choices.findIndex((item) => item.id === selected.value)
  const next = choices[(index + step + choices.length) % choices.length]

  if (next) {
    select(next.id)
  }
}

function run(id: Choice): void {
  select(id)

  if (id === 'resume') {
    emit('resume')
  } else if (id === 'speedrun') {
    emit('speedrun')
  } else if (id === 'controls') {
    emit('controls')
  } else if (props.canContinue && !confirming.value) {
    confirming.value = true
  } else if (id === 'next') {
    emit('next')
  } else {
    emit('start')
  }
}

function choose(): void {
  sounds.confirm()
  run(selected.value)
}

function handleKey(event: KeyboardEvent): boolean {
  if (event.metaKey || event.ctrlKey || event.altKey) {
    return false
  }

  initAudio()

  if (event.code === 'ArrowUp' || event.code === 'KeyW') {
    move(-1)
  } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
    move(1)
  } else if (event.code === 'Escape' && confirming.value) {
    confirming.value = false
  } else if (event.code !== 'Enter' && event.code !== 'NumpadEnter' && event.code !== 'Space') {
    return false
  } else if (!event.repeat) {
    choose()
  }

  return true
}

defineExpose({ handleKey })
</script>

<template>
  <nav class="choices" :class="{ touch }" aria-label="Main menu">
    <button
      v-for="item in items"
      :key="item.id"
      type="button"
      :class="{ selected: item.id === selected }"
      @mousedown.prevent
      @pointerenter="select(item.id)"
      @focus="select(item.id)"
      @click="run(item.id)"
    >
      {{ confirming && item.id === selected ? 'Erase your save?' : item.label }}
      <small v-if="item.id === 'speedrun' && best !== null">Best {{ formatRunTime(best) }}</small>
    </button>
  </nav>
</template>

<style scoped>
.choices {
  display: grid;
  justify-items: center;
  gap: calc(0.6 * var(--unit));
}

.overlay .choices button {
  position: relative;
  min-height: 0;
  padding: 0.25em 1.6em;
  border: 0;
  background: none;
  font:
    max(14px, calc(2.6 * var(--unit)))/1 VT323,
    monospace;
  letter-spacing: 0.2em;
  text-indent: 0.2em;
  text-transform: uppercase;
  color: #c9b48f;
  cursor: pointer;
}

.overlay .choices.touch button {
  padding-block: 0.45em;
}

.overlay .choices .selected {
  color: #ffe27a;
}

.choices .selected::before {
  content: '►';
  position: absolute;
  left: 0;
  animation: blink 1s steps(2, jump-none) infinite;
}

small {
  display: block;
  margin-top: 0.4em;
  font-size: 0.55em;
  letter-spacing: 0.1em;
  text-indent: 0.1em;
  color: #ffe9a8;
}

@keyframes blink {
  to {
    opacity: 0.2;
  }
}

@media (prefers-reduced-motion: reduce) {
  .choices .selected::before {
    animation: none;
  }
}
</style>
