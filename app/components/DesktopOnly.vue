<template>
  <section class="desktop-only">
    <GameLogo />
    <p class="subtitle">Chapter One: Club Tropicana</p>
    <p class="message">George needs a keyboard to rise.</p>
    <p class="hint">Play it on a laptop or a desktop computer.</p>
  </section>
</template>

<style scoped>
.desktop-only {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4cqw;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
  padding: 6vw;
  container-type: inline-size;
  text-align: center;
}

p {
  margin: 0;
}

.subtitle {
  font: 600 max(11px, 3cqw) Cinzel, serif;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #c9b48f;
}

.message {
  margin-top: 6cqw;
  font: max(22px, 6cqw) VT323, monospace;
  color: var(--gold);
}

.hint {
  font: italic max(15px, 4cqw) Spectral, Georgia, serif;
  color: var(--dim);
}
</style>
