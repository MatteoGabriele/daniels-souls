<script setup lang="ts">
const emit = defineEmits<{ rest: []; cancel: [] }>()
</script>

<template>
  <TerminalWindow title="~/campus/bonfire — rest">
    <p class="command">$ rest --info</p>
    <p>If you rest, you get all your ♥ hearts back.</p>
    <p>Your <i class="heal" /> heals refill too.</p>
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
  display: inline-block;
  width: 0.8em;
  height: 0.7em;
  background: currentColor;
  clip-path: polygon(50% 0, 100% 100%, 0 100%);
}
</style>
