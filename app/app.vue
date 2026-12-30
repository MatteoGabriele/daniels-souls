<script setup lang="ts">
const hasMouse = useMediaQuery('(hover: hover) and (pointer: fine)')
const { siteUrl } = useRuntimeConfig().public
const image = `${siteUrl.replace(/\/$/, '')}/og-image.png`
const title = "Daniel's Souls: Adventures in the Open Source"

const description =
  'An 8-bit action game where Daniel Roe takes the soul of open source back from the AI agents.'

useSeoMeta({
  description,
  ogType: 'website',
  ogTitle: title,
  ogDescription: description,
  ogImage: image,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: "The Daniel's Souls logo over a pixel art red sun setting between snowy mountains.",
  ogUrl: siteUrl || undefined,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: image,
})
</script>

<template>
  <main class="page">
    <GameScreen v-if="hasMouse !== null" :touch="!hasMouse" />
  </main>
</template>

<style scoped>
.page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  background: #000;
}
</style>
