<script setup lang="ts">
import { ARC_BOX, randomArcs } from '~/utils/nitroArcs'

const props = defineProps<{ value: number; goal: number }>()

const ARC_TICK = 60
const DRAIN_TIME = 900

const ready = computed(() => props.value >= props.goal)
const draining = ref(false)
const arcs = ref<string[]>([])
let arcTimer: ReturnType<typeof setInterval> | undefined
let drainTimer: ReturnType<typeof setTimeout> | undefined

const charged = computed(() => ready.value || draining.value)

function stopArcs(): void {
  clearInterval(arcTimer)
  arcTimer = undefined
  arcs.value = []
}

watch(charged, (on) => {
  if (!on) return stopArcs()
  if (arcTimer) return
  arcTimer = setInterval(() => {
    arcs.value = randomArcs()
  }, ARC_TICK)
}, { immediate: true })

watch(() => props.value, (now, before) => {
  if (now >= before) return
  draining.value = true
  clearTimeout(drainTimer)
  drainTimer = setTimeout(() => {
    draining.value = false
  }, DRAIN_TIME)
})

onBeforeUnmount(() => {
  stopArcs()
  clearTimeout(drainTimer)
})
</script>

<template>
  <div class="nitro" :class="{ ready, draining }" :aria-label="ready ? 'Nitro is full. Press F.' : 'Nitro'">
    <span>Nitro</span>
    <b>
      <i :style="{ width: `${(value / goal) * 100}%` }" />
      <svg v-if="arcs.length" :viewBox="`0 0 ${ARC_BOX.width} ${ARC_BOX.height}`" aria-hidden="true">
        <g v-for="(points, index) in arcs" :key="index">
          <polyline class="halo" :points="points" />
          <polyline class="core" :points="points" />
        </g>
      </svg>
    </b>
    <kbd>F</kbd>
  </div>
</template>

<style scoped>
.nitro {
  position: absolute;
  left: 3cqw;
  top: 7cqw;
  display: flex;
  align-items: center;
  gap: 1cqw;
}

b {
  position: relative;
  display: block;
  width: 20cqw;
  height: 1.6cqw;
  background: #000a;
  border: max(1px, 0.3cqw) solid #0c0608;
  box-shadow: 0 0 0 max(1px, 0.2cqw) #6a5a4a;
}

i {
  position: absolute;
  inset: 0 auto 0 0;
  background: linear-gradient(90deg, #b88a2a, #ffe27a);
}

svg {
  position: absolute;
  left: 0;
  top: -1.6cqw;
  width: 100%;
  height: 4.8cqw;
  overflow: visible;
  pointer-events: none;
}

polyline {
  fill: none;
  stroke-linejoin: miter;
  vector-effect: non-scaling-stroke;
}

.halo {
  stroke: #00dc82;
  stroke-width: max(2px, 0.55cqw);
  opacity: 0.85;
}

.core {
  stroke: #fff;
  stroke-width: max(1px, 0.2cqw);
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
  animation: strain 0.24s steps(1) infinite, glow 0.5s ease-in-out infinite;
}

.ready i {
  background:
    repeating-linear-gradient(115deg, #fff0 0 1.2cqw, #ffffffd0 1.2cqw 1.8cqw),
    linear-gradient(90deg, #00a862, #00dc82 40%, #d8ffe9 80%, #fff);
  background-size: 3.6cqw 100%, 100% 100%;
  animation: surge 0.25s linear infinite;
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

@keyframes strain {
  0% {
    transform: translate(0, 0);
  }

  25% {
    transform: translate(0.35cqw, -0.25cqw);
  }

  50% {
    transform: translate(-0.3cqw, 0.2cqw);
  }

  75% {
    transform: translate(0.2cqw, 0.3cqw);
  }
}

@keyframes glow {
  0%,
  100% {
    box-shadow: 0 0 0 max(1px, 0.2cqw) #00dc82, 0 0 1.6cqw #00dc82;
  }

  50% {
    box-shadow: 0 0 0 max(1px, 0.2cqw) #fff, 0 0 3.6cqw #5cffb8, 0 0 7cqw #00dc8288;
  }
}

@keyframes surge {
  to {
    background-position: 3.6cqw 0, 0 0;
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
  .ready :is(span, b, i, kbd),
  .draining b {
    animation: none;
  }

  svg {
    display: none;
  }
}
</style>
