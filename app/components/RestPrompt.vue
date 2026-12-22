<script setup lang="ts">
const emit = defineEmits<{ rest: []; cancel: [] }>()

const restButton = ref<HTMLButtonElement | null>(null)
onMounted(() => restButton.value?.focus())
</script>

<template>
  <ScreenOverlay title="Rest here?">
    <p>Resting refills your hearts and Faith crosses, and lets you spend Souls.</p>
    <p class="warning">But every skeleton you put down rises again, all over the club.</p>
    <div class="choices">
      <button ref="restButton" type="button" @click="emit('rest')">Rest</button>
      <button type="button" class="leave" @click="emit('cancel')">Not now</button>
    </div>
  </ScreenOverlay>
</template>

<style scoped>
.overlay .warning {
  color: #e8a08a;
}

.choices {
  display: flex;
  gap: 1.6cqw;
}

.leave.leave {
  background: transparent;
  color: var(--gold);
}
</style>
