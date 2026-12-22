<script setup lang="ts">
import type { UpgradeOption } from '~/game/hud'
import type { UpgradeId } from '~/game/state'

defineProps<{ souls: number; upgrades: UpgradeOption[] }>()
const emit = defineEmits<{ buy: [id: UpgradeId]; close: [] }>()

const closeButton = ref<HTMLButtonElement | null>(null)
onMounted(() => closeButton.value?.focus())

function levelMarks(option: UpgradeOption): string {
  return '▮'.repeat(option.level) + '▯'.repeat(option.maxLevel - option.level)
}

function costLabel(option: UpgradeOption): string {
  return option.cost === null ? `${option.effect} · maxed` : `${option.effect} · ${option.cost} Souls`
}
</script>

<template>
  <ScreenOverlay title="Reforge">
    <p>Hearts and hotfixes refilled. Feed your Souls to the Forge. The dead rise again.</p>
    <span class="wallet">Souls to spend: {{ souls }}</span>
    <div class="options">
      <button
        v-for="option in upgrades"
        :key="option.id"
        type="button"
        class="option"
        :disabled="!option.affordable"
        @click="emit('buy', option.id)"
      >
        <b>{{ option.name }} {{ levelMarks(option) }}</b>
        <span>{{ costLabel(option) }}</span>
      </button>
    </div>
    <button ref="closeButton" type="button" class="leave" @click="emit('close')">Back to it</button>
  </ScreenOverlay>
</template>

<style scoped>
.wallet {
  padding: 0.4em 0.7em;
  background: #000b;
  border: max(1px, 0.25cqw) solid #c9b48a88;
}

.options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.2cqw;
  width: min(100%, 74cqw);
}

.options .option {
  display: grid;
  gap: 0.3em;
  text-align: left;
  background: #1d0e14;
  color: var(--ink);
  border-color: #6a4a3a;
  padding: 0.6em 0.8em;
  font-size: max(13px, 2.3cqw);
}

.options .option:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.options b {
  color: #ffe27a;
  font-weight: 400;
}

.options span {
  color: var(--dim);
}

.leave.leave {
  background: transparent;
  color: var(--gold);
}
</style>
