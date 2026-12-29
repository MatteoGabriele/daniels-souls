<script setup lang="ts">
const SHAPES = {
  left: 'M5 0h1v8H5zM4 1h1v6H4zM3 2h1v4H3zM2 3h1v2H2z',
  right: 'M2 0h1v8H2zM3 1h1v6H3zM4 2h1v4H4zM5 3h1v2H5z',
  up: 'M3 2h2v1H3zM2 3h4v1H2zM1 4h6v1H1zM0 5h8v1H0z',
  down: 'M0 2h8v1H0zM1 3h6v1H1zM2 4h4v1H2zM3 5h2v1H3z',
}

defineProps<{ name: keyof typeof SHAPES }>()
</script>

<template>
  <svg viewBox="0 0 8 8" aria-hidden="true"><path :d="SHAPES[name]" /></svg>
</template>

<style scoped>
svg {
  fill: currentcolor;
  shape-rendering: crispEdges;
}
</style>
