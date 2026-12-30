<template>
  <section class="rotate" role="alert">
    <GameLogo />
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 0h8v1H4zM4 15h8v1H4zM3 1h1v14H3zM12 1h1v14h-1zM5 2h6v10H5zM7 13h2v1H7z" />
    </svg>
    <p>Turn your phone to play</p>
  </section>
</template>

<style scoped>
.rotate {
  --unit: 1cqw;
  position: fixed;
  inset: 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 48px;
  container-type: inline-size;
  background: #000;
  text-align: center;
}

svg {
  width: 96px;
  height: 96px;
  fill: #c9b48f;
  shape-rendering: crispEdges;
  animation: turn 2.8s steps(6) infinite;
}

p {
  margin: 0;
  font:
    max(24px, 6cqw)/1.2 VT323,
    monospace;
  color: var(--gold);
}

@keyframes turn {
  0%,
  20% {
    transform: rotate(0);
  }

  60%,
  100% {
    transform: rotate(-90deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  svg {
    transform: rotate(-90deg);
  }
}
</style>
