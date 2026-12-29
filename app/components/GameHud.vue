<script setup lang="ts">
import type { HudState } from '~/game/hud'

const props = defineProps<{ hud: HudState }>()
defineEmits<{ skip: [] }>()

const LOW_HEALTH = 2

const touch = useTouch()
const toast = computed(() => (touch.value ? touchTip(props.hud.toast) : props.hud.toast))
</script>

<template>
  <div class="hud" :class="{ cinematic: hud.cinematic, title: hud.mode === 'start', touch }">
    <i class="bar top" aria-hidden="true" />
    <i class="bar bottom" aria-hidden="true" />
    <button v-if="touch" type="button" class="skip" :class="{ on: hud.skippable }" @click="$emit('skip')">Tap here to skip</button>
    <small v-else class="skip" :class="{ on: hud.skippable }">Press S to skip</small>
    <div class="hearts" :aria-label="`${hud.health} of ${hud.maxHealth} hearts`">
      <span v-for="i in hud.maxHealth" :key="i" :class="{ empty: i > hud.health, half: i - hud.health === 0.5 }">♥</span>
      <BackupDuck v-if="hud.duckReady" />
    </div>
    <RunClock v-if="hud.speedrun && hud.mode !== 'end'" :hud="hud" />
    <small v-if="hud.cycle > 0" class="cycle">Game+ {{ hud.cycle }}</small>
    <NitroMeter :value="hud.encore" :goal="hud.encoreGoal" />
    <HealSlot v-if="!touch" :count="hud.hotfixes" :ready="hud.canHeal" :urgent="hud.health <= LOW_HEALTH" />
    <SoulCounter :souls="hud.souls" :pulse="hud.soulPulse" />
    <div class="toast" :class="{ on: hud.toastVisible, raised: hud.bossVisible }">{{ toast }}</div>
    <div v-if="hud.prompt && !hud.dialogue.visible" class="prompt">{{ hud.prompt }}</div>
    <ActionKey :marker="hud.action" :on="hud.mode === 'play' && !hud.cinematic && !hud.dialogue.visible" />
    <div v-if="hud.bossVisible" class="boss">
      {{ hud.bossName }}
      <i :style="{ '--health': `${hud.bossHealth * 100}%` }" />
    </div>
    <SpeechBubble :bubble="hud.bubble" loud />
    <DialogueBox :dialogue="hud.dialogue" />
    <SoulKeys :marker="hud.guide" :on="hud.mode === 'play' && !hud.cinematic && !hud.dialogue.visible" />
    <SpeechBubble :bubble="hud.chatterBubble" />
    <SpeechBubble :bubble="hud.bossBubble" :speaker="hud.bossName" />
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

.hearts {
  position: absolute;
  left: calc(3cqw + var(--safe-left, 0px));
  top: 2.6cqw;
  font-size: max(14px, 3.6cqw);
  letter-spacing: 0.1em;
  color: var(--blood);
}

.hearts .empty {
  color: #4a2a30;
}

.hearts .half {
  position: relative;
}

.hearts .half::before {
  content: '♥';
  position: absolute;
  left: 0;
  color: var(--blood);
  text-shadow: none;
  clip-path: inset(0 calc(50% + 0.05em) 0 0);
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

.touch :is(.cycle, .clock) {
  top: 62px;
  right: calc(14px + var(--safe-right));
}

.touch .toast {
  max-width: calc(100cqw - 2 * (236px + var(--safe-left)));
  padding-inline: 1.5em;
  bottom: 4cqw;
}

.touch .toast.raised {
  bottom: 13cqw;
}

.touch .boss {
  left: calc(250px + var(--safe-left));
  right: calc(250px + var(--safe-right));
  bottom: 3cqw;
}

.cinematic .bar {
  height: 11%;
}

.cycle {
  position: absolute;
  right: 4cqw;
  top: 3cqw;
  font: max(11px, 2cqw)/1 VT323, monospace;
  color: #c9b48f;
}

:is(.hearts, .nitro, .heal, .souls, .cycle) {
  transition: opacity 0.6s;
}

.cinematic :is(.hearts, .nitro, .heal, .souls, .cycle, .toast, .prompt),
.title :is(.hearts, .nitro, .heal, .souls) {
  opacity: 0;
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

.cinematic .skip.on {
  opacity: 0.6;
}

button.skip {
  left: calc(3cqw + var(--safe-left));
  bottom: 0;
  height: 48px;
  padding: 0 12px;
  border: 0;
  background: none;
  visibility: hidden;
}

.cinematic button.skip.on {
  visibility: visible;
  pointer-events: auto;
}

.toast {
  position: absolute;
  left: 50%;
  bottom: 6cqw;
  width: max-content;
  max-width: 40cqw;
  padding: 0.35em 3em;
  box-sizing: border-box;
  text-align: center;
  font: max(11px, 2.2cqw)/1.2 VT323, monospace;
  color: #f4ead6;
  background:
    linear-gradient(90deg, #0000, #c9b48a99, #0000) top / 100% max(1px, 0.2cqw) no-repeat,
    linear-gradient(90deg, #0000, #c9b48a99, #0000) bottom / 100% max(1px, 0.2cqw) no-repeat,
    linear-gradient(90deg, #0000, #000d 22%, #000d 78%, #0000);
  opacity: 0;
  transform: translate(-50%, 0.6cqw);
  transition:
    opacity 0.3s,
    transform 0.3s;
}

.toast.raised {
  bottom: 12cqw;
}

.toast.on {
  opacity: 1;
  transform: translate(-50%, 0);
}

.prompt {
  position: absolute;
  left: 50%;
  top: 24%;
  width: max-content;
  max-width: 52cqw;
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
