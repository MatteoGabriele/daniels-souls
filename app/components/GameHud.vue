<script setup lang="ts">
import { MAX_CROSSES } from '~/game/constants'
import type { HudState } from '~/game/hud'
import { drawSoulIcon } from '~/game/art/soul'

const props = defineProps<{ hud: HudState }>()

const encoreReady = computed(() => props.hud.encore >= props.hud.encoreGoal)
const soulCounter = ref<HTMLElement | null>(null)
const soulIcon = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (soulIcon.value) drawSoulIcon(soulIcon.value)
})

watch(
  () => props.hud.soulPulse,
  () => {
    const element = soulCounter.value
    if (!element) return
    element.classList.remove('pop')
    void element.offsetWidth
    element.classList.add('pop')
  },
)
</script>

<template>
  <div class="hud" :class="{ cinematic: hud.cinematic }">
    <i class="bar top" aria-hidden="true" />
    <i class="bar bottom" aria-hidden="true" />
    <small class="skip">Press S to skip</small>
    <p class="caption" :class="{ on: hud.caption }" aria-live="polite">{{ hud.caption }}</p>
    <div class="vitals">
      <div class="hearts" :aria-label="`${hud.health} of ${hud.maxHealth} hearts`">
        <span v-for="i in hud.maxHealth" :key="i" :class="{ empty: i > hud.health }">♥</span>
      </div>
      <div class="crosses" :class="{ ready: hud.canHeal }" :aria-label="`${hud.crosses} Faith crosses. Each one heals.`">
        <i v-for="i in MAX_CROSSES" :key="i" :class="{ empty: i > hud.crosses }" />
        <em><kbd>Q</kbd>Heal</em>
      </div>
    </div>
    <div class="encore" :class="{ ready: encoreReady }">
      <span>Faith</span>
      <b><i :style="{ width: `${(hud.encore / hud.encoreGoal) * 100}%` }" /></b>
      <em>Press F</em>
    </div>
    <div ref="soulCounter" class="souls"><small>Souls</small><canvas ref="soulIcon" aria-hidden="true" />{{ hud.souls }}</div>
    <div class="toast" :class="{ on: hud.toastVisible }">{{ hud.toast }}</div>
    <div v-if="hud.prompt" class="prompt">{{ hud.prompt }}</div>
    <div v-if="hud.bossVisible" class="boss">
      {{ hud.bossName }}
      <i :style="{ '--health': `${hud.bossHealth * 100}%` }" />
    </div>
    <SpeechBubble :bubble="hud.bubble" loud />
    <SpeechBubble :bubble="hud.bossBubble" speaker="The Faithless Monarch" />
  </div>
</template>

<style scoped>
.hud {
  position: absolute;
  inset: 0;
  pointer-events: none;
  font: max(11px, 2.4cqw)/1 VT323, monospace;
  color: var(--ink);
  text-shadow: 0.3cqw 0.3cqw 0 #000;
}

.vitals {
  position: absolute;
  left: 3cqw;
  top: 2.6cqw;
  display: flex;
  align-items: center;
  gap: 2cqw;
}

.hearts {
  font-size: max(14px, 3.6cqw);
  letter-spacing: 0.1em;
  color: var(--blood);
}

.hearts .empty {
  color: #4a2a30;
}

.encore {
  position: absolute;
  left: 3cqw;
  top: 7.6cqw;
  display: flex;
  align-items: center;
  gap: 1cqw;
}

.encore b {
  position: relative;
  display: block;
  width: 20cqw;
  height: 1.6cqw;
  background: #000a;
  border: max(1px, 0.3cqw) solid #0c0608;
  box-shadow: 0 0 0 max(1px, 0.2cqw) #6a5a4a;
}

.encore b i {
  position: absolute;
  inset: 0 auto 0 0;
  background: linear-gradient(90deg, #b88a2a, #ffe27a);
}

.encore em {
  font-style: normal;
  color: #ffe27a;
  visibility: hidden;
}

.encore.ready b {
  box-shadow: 0 0 0 max(1px, 0.2cqw) #ffe27a, 0 0 2cqw #ffd04a;
}

.encore.ready em {
  visibility: visible;
}

.souls {
  position: absolute;
  right: 3cqw;
  top: 2.8cqw;
  display: flex;
  gap: 1cqw;
  align-items: center;
  font-size: max(14px, 3.6cqw);
  color: #ffe9a8;
}

.souls canvas {
  width: 2.1cqw;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 0.8cqw #f2b632);
}

.souls small {
  order: -1;
  font-size: max(10px, 2cqw);
  color: #c9b48a;
}

.souls.pop {
  animation: pop 0.25s;
}

@keyframes pop {
  50% {
    transform: scale(1.35);
  }
}

.crosses {
  display: flex;
  align-items: center;
  gap: 0.8cqw;
  padding-left: 2cqw;
  border-left: max(1px, 0.25cqw) solid #6a5a4a88;
}

.crosses i {
  width: 2cqw;
  height: 3cqw;
  background:
    linear-gradient(#fff6c8, #f2b632) 50% 0 / 30% 100% no-repeat,
    linear-gradient(90deg, #f2b632, #fff6c8, #f2b632) 0 30% / 100% 26% no-repeat;
  filter: drop-shadow(0 0 0.8cqw #f2b632aa);
}

.crosses .empty {
  opacity: 0.25;
  filter: grayscale(1);
}

.crosses em {
  display: flex;
  align-items: center;
  gap: 0.6cqw;
  margin-left: 0.4cqw;
  font-style: normal;
  color: #ffe27a;
  opacity: 0;
  transition: opacity 0.4s;
}

.crosses kbd {
  padding: 0 0.5cqw;
  font: inherit;
  line-height: 1.1;
  border: max(1px, 0.25cqw) solid #ffe27a;
  border-radius: 0.4cqw;
  text-shadow: none;
}

.crosses.ready em {
  opacity: 1;
}

.crosses.ready i:not(.empty) {
  animation: blessed 1.4s ease-in-out infinite;
}

@keyframes blessed {
  50% {
    filter: drop-shadow(0 0 1.4cqw #ffd04a) brightness(1.25);
  }
}

@media (prefers-reduced-motion: reduce) {
  .crosses.ready i:not(.empty) {
    animation: none;
  }
}

.bar {
  position: absolute;
  left: 0;
  right: 0;
  height: 0;
  background: #000;
  transition: height 0.6s ease;
}

.bar.top {
  top: 0;
}

.bar.bottom {
  bottom: 0;
}

.cinematic .bar {
  height: 11%;
}

:is(.vitals, .encore, .souls) {
  transition: opacity 0.6s;
}

.cinematic :is(.vitals, .encore, .souls, .toast, .prompt) {
  opacity: 0;
}

.caption {
  position: absolute;
  left: 50%;
  top: 2.6%;
  width: 84%;
  margin: 0;
  transform: translateX(-50%);
  text-align: center;
  font: italic max(14px, 2.8cqw)/1.3 Spectral, serif;
  letter-spacing: 0.04em;
  color: #f4ead6;
  text-shadow: 0 0 1.2cqw #000, 0 0 0.4cqw #000;
  opacity: 0;
  transition: opacity 0.8s;
}

.caption.on {
  opacity: 1;
}

.skip {
  position: absolute;
  left: 6cqw;
  bottom: 3.6%;
  font: max(10px, 1.6cqw) VT323, monospace;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #c9b48f;
  opacity: 0;
  transition: opacity 0.6s;
}

.cinematic .skip {
  opacity: 0.6;
}

.toast {
  position: absolute;
  left: 50%;
  top: 15%;
  width: 80%;
  transform: translateX(-50%);
  text-align: center;
  font: italic max(12px, 2.8cqw)/1.3 Spectral, serif;
  color: #f4ead6;
  text-shadow: 0 0 1cqw #000, 0 0 0.3cqw #000;
  opacity: 0;
  transition: opacity 0.3s;
}

.toast.on {
  opacity: 1;
}

.prompt {
  position: absolute;
  left: 50%;
  top: 24%;
  max-width: 80cqw;
  transform: translateX(-50%);
  text-align: center;
  padding: 0.4em 0.7em;
  background: #000b;
  border: max(1px, 0.25cqw) solid #c9b48a88;
}

.boss {
  position: absolute;
  left: 18cqw;
  right: 18cqw;
  bottom: 5cqw;
  font: max(12px, 2.6cqw)/1.2 Cinzel, serif;
  color: #efe4cf;
}

.boss i {
  position: relative;
  display: block;
  height: 1.2cqw;
  margin-top: 0.6cqw;
  background: #000a;
  border: max(1px, 0.25cqw) solid #5a4a3a;
}

.boss i::before {
  content: '';
  position: absolute;
  inset: 0;
  width: var(--health);
  background: linear-gradient(#c0263a, #7a0e1c);
}
</style>
