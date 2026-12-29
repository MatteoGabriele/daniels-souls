<script setup lang="ts">
const SHAPES = {
  left: 'M5 0h1v8H5zM4 1h1v6H4zM3 2h1v4H3zM2 3h1v2H2z',
  right: 'M2 0h1v8H2zM3 1h1v6H3zM4 2h1v4H4zM5 3h1v2H5z',
  down: 'M0 2h8v1H0zM1 3h6v1H1zM2 4h4v1H2zM3 5h2v1H3z',
  jump: 'M3 2h2v1H3zM2 3h4v1H2zM1 4h6v1H1zM0 5h8v1H0z',
  fist: 'M1 1h1v2H1zM3 0h1v3H3zM5 0h1v3H5zM7 1h1v2H7zM1 4h7v2H1zM0 3h1v3H0zM1 6h6v1H1zM2 7h4v1H2z',
  bolt: 'M4 0h2v1H4zM3 1h2v1H3zM2 2h2v1H2zM1 3h5v1H1zM3 4h3v1H3zM3 5h2v1H3zM2 6h2v1H2zM2 7h1v1H2z',
  hand: 'M2 0h1v5H2zM4 2h1v3H4zM6 3h1v2H6zM0 4h1v2H0zM1 5h6v2H1zM2 7h4v1H2z',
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
