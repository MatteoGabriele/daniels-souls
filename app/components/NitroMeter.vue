<script setup lang="ts">
const props = defineProps<{ value: number; goal: number }>()

const DRAIN_TIME = 900
const EMBERS = [
  { left: 8, delay: 0, color: '#d8ffe9' },
  { left: 27, delay: 0.4, color: '#00dc82' },
  { left: 46, delay: 0.8, color: '#fff' },
  { left: 62, delay: 0.2, color: '#00dc82' },
  { left: 81, delay: 0.6, color: '#d8ffe9' },
  { left: 94, delay: 1, color: '#fff' },
]

const touch = useTouch()
const ready = computed(() => props.value >= props.goal)
const fillPercent = computed(() => Math.min(100, Math.max(0, (props.value / props.goal) * 100)))
const draining = ref(false)
let drainTimer: ReturnType<typeof setTimeout> | undefined

watch(() => props.value, (now, before) => {
  if (now >= before) return
  draining.value = true
  clearTimeout(drainTimer)
  drainTimer = setTimeout(() => {
    draining.value = false
  }, DRAIN_TIME)
})

onBeforeUnmount(() => clearTimeout(drainTimer))
</script>

<template>
  <div class="nitro" :class="{ ready, draining }" :aria-label="ready ? 'Nitro is full. Press F.' : 'Nitro'">
    <span>Nitro</span>
    <div class="track">
      <b>
        <i :style="{ width: `${fillPercent}%` }" />
        <u v-if="ready" aria-hidden="true" />
      </b>
      <template v-if="ready">
        <s
          v-for="ember in EMBERS"
          :key="ember.left"
          aria-hidden="true"
          :style="{ left: `${ember.left}%`, background: ember.color, animationDelay: `${ember.delay}s` }"
        />
      </template>
    </div>
    <kbd v-if="!touch">F</kbd>
  </div>
</template>

<style scoped>
.nitro {
  position: absolute;
  left: calc(3cqw + var(--safe-left, 0px));
  top: 7cqw;
  display: flex;
  align-items: center;
  gap: 1cqw;
}

.track {
  position: relative;
}

b {
  position: relative;
  display: block;
  width: 20cqw;
  height: 1.6cqw;
  overflow: hidden;
  background: #000a;
  border: max(1px, 0.3cqw) solid #0c0608;
  box-shadow: 0 0 0 max(1px, 0.2cqw) #6a5a4a;
}

i {
  position: absolute;
  inset: 0 auto 0 0;
  background: linear-gradient(90deg, #b88a2a, #ffe27a);
}

u {
  position: absolute;
  inset: 0 auto 0 0;
  width: 2.4cqw;
  background: linear-gradient(90deg, #fff0, #fff 40%, #fff 60%, #fff0);
  animation: scan 1.3s ease-in-out infinite;
}

s {
  position: absolute;
  top: 0;
  width: max(1px, 0.3cqw);
  height: max(1px, 0.3cqw);
  opacity: 0;
  pointer-events: none;
  animation: rise 1.2s steps(6) infinite;
}

kbd {
  padding: 0 0.5cqw;
  font: inherit;
  line-height: 1.1;
  color: #b8ffd9;
  border: max(1px, 0.25cqw) solid #00dc82;
  border-radius: 0.4cqw;
  text-shadow: none;
  visibility: hidden;
}

.ready span {
  animation: flare 0.3s steps(2) infinite;
}

.ready b {
  animation: hum 0.5s ease-in-out infinite;
}

.ready i {
  background: linear-gradient(90deg, #00a862, #00dc82 45%, #d8ffe9);
}

.ready kbd {
  visibility: visible;
  animation: flare 0.3s steps(2) infinite;
}

.draining i {
  background: linear-gradient(90deg, #00dc82, #fff);
  transition: width 0.9s cubic-bezier(0.55, 0, 0.8, 0.4);
}

.draining b {
  animation: discharge 0.9s ease-out;
}

@keyframes scan {
  0%,
  100% {
    left: 0;
  }

  50% {
    left: calc(100% - 2.4cqw);
  }
}

@keyframes rise {
  from {
    transform: translateY(0);
    opacity: 1;
  }

  to {
    transform: translateY(-1.8cqw);
    opacity: 0;
  }
}

@keyframes hum {
  0%,
  100% {
    box-shadow: 0 0 0 max(1px, 0.2cqw) #00dc82, 0 0 0.5cqw #00dc8266;
  }

  50% {
    box-shadow: 0 0 0 max(1px, 0.2cqw) #fff, 0 0 1.5cqw #5cffb8;
  }
}

@keyframes flare {
  0% {
    color: #fff;
    border-color: #fff;
  }

  50% {
    color: #00dc82;
    border-color: #00dc82;
  }
}

@keyframes discharge {
  0% {
    box-shadow: 0 0 0 max(1px, 0.2cqw) #fff, 0 0 6cqw #fff;
  }

  100% {
    box-shadow: 0 0 0 max(1px, 0.2cqw) #6a5a4a;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ready :is(span, b, kbd),
  .draining b,
  u {
    animation: none;
  }

  s {
    display: none;
  }
}
</style>
