<script setup lang="ts">
const props = defineProps<{ time: number }>()

const MESSAGE_TIME = 2000

const { siteUrl } = useRuntimeConfig().public
const label = ref('Share time')
let timer: ReturnType<typeof setTimeout> | undefined

function shareText(): string {
  const url = siteUrl || window.location.origin

  return `I pulled the plug on the AI agents in ${formatRunTime(props.time)}. Can you beat my time?\nDaniel's Souls: Adventures in the Open Source\n${url}`
}

async function share(): Promise<void> {
  try {
    await navigator.clipboard.writeText(shareText())
    label.value = 'Copied!'
  } catch {
    label.value = 'Copy failed'
  }

  clearTimeout(timer)

  timer = setTimeout(() => {
    label.value = 'Share time'
  }, MESSAGE_TIME)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button type="button" @click.stop="share"><span aria-live="polite">{{ label }}</span></button>
</template>

<style scoped>
button {
  min-width: 8em;
}
</style>
