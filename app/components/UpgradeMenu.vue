<script setup lang="ts">
import type { UpgradeOption } from '~/game/hud'
import type { UpgradeId } from '~/game/state'

defineProps<{ souls: number; upgrades: UpgradeOption[] }>()

const emit = defineEmits<{ buy: [id: UpgradeId]; close: [] }>()

function levelMarks(option: UpgradeOption): string {
  return '▮'.repeat(option.level) + '▯'.repeat(option.maxLevel - option.level)
}

function costLabel(option: UpgradeOption): string {
  return option.cost === null ? 'maxed' : `${option.cost} Souls`
}

function buy(option: UpgradeOption): void {
  if (option.affordable) {
    emit('buy', option.id)
  }
}
</script>

<template>
  <TerminalWindow title="~/campus/bonfire — reforge">
    <p class="command">$ reforge</p>
    <p class="wallet">Souls available: {{ souls }}</p>
    <p>Hearts and heals refilled. The dead rise again.</p>
    <p>Feed your Souls to the Forge.</p>
    <div class="choices">
      <button
        v-for="option in upgrades"
        :key="option.id"
        type="button"
        :class="{ locked: !option.affordable }"
        :aria-disabled="!option.affordable"
        @click="buy(option)"
      >
        <span class="name">{{ option.name }}</span>
        <span class="marks">{{ levelMarks(option) }}</span>
        <span class="effect">{{ option.effect }}</span>
        <span class="cost">{{ costLabel(option) }}</span>
      </button>
      <button type="button" @click="emit('close')">exit</button>
    </div>
  </TerminalWindow>
</template>

<style scoped>
.choices button {
  white-space: nowrap;
}

.choices span {
  display: inline-block;
  white-space: pre;
}

.name {
  width: 16ch;
}

.marks {
  width: 5ch;
}

.effect {
  width: 20ch;
}

.choices .locked {
  opacity: 0.45;
}

.terminal.terminal .wallet {
  margin-bottom: calc(0.4 * var(--unit));
  color: var(--gold);
}

.cost {
  width: 8ch;
  color: var(--gold);
}
</style>
