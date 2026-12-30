<script setup lang="ts">
defineProps<{ hasDuck: boolean }>()

const emit = defineEmits<{ rest: []; cancel: [] }>()
</script>

<template>
  <TerminalWindow title="~/campus/bonfire — rest">
    <p class="command">$ rest --info</p>
    <p>If you rest, you get all your ♥ hearts back.</p>
    <p>
      Your <FlaskIcon class="heal" /> heals
      <template v-if="hasDuck">and your <BackupDuck /> second chance </template>refill too.
    </p>
    <p>You can also spend your Souls on upgrades.</p>
    <p class="warning">WARN: every agent you shut down comes back.</p>
    <div class="choices">
      <button type="button" @click="emit('rest')">rest</button>
      <button type="button" @click="emit('cancel')">exit</button>
    </div>
  </TerminalWindow>
</template>

<style scoped>
.heal {
  height: 1em;
  vertical-align: -0.15em;
}
</style>
