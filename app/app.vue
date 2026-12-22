<script setup lang="ts">
const isDesktop = useDesktop()
const { siteUrl } = useRuntimeConfig().public
const image = `${siteUrl.replace(/\/$/, '')}/og-image.png`
const title = "Daniel's Souls: Adventures in the Open Source"
const description = 'A soulslike parody in 8-bit. Daniel Roe rises from his grave at GitHub HQ to take the soul of open source back from the AI agents.'

useSeoMeta({
  description,
  ogType: 'website',
  ogTitle: title,
  ogDescription: description,
  ogImage: image,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: "The Daniel's Souls logo over a pixel art sunset villa by the sea.",
  ogUrl: siteUrl || undefined,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: image,
})
</script>

<template>
  <main class="page">
    <GameScreen v-if="isDesktop" />
    <DesktopOnly v-else-if="isDesktop === false" />
  </main>
</template>

<style scoped>
.page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  background: radial-gradient(ellipse at center, #1a0a10 0%, #000 75%);
}
</style>
