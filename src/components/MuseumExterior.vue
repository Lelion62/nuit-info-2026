<script setup lang="ts">
import MuseumFacadeArt from './scenes/MuseumFacadeArt.vue'

const emit = defineEmits<{ enter: [] }>()
</script>

<template>
  <section class="scene scene--exterior" aria-labelledby="exterior-title">
    <MuseumFacadeArt />

    <div class="scene__veil" aria-hidden="true"></div>

    <div class="scene__copy">
      <p class="eyebrow">The Red Corp</p>
      <h1 id="exterior-title">Le Musée</h1>
      <p class="scene__lead">Franchissez les portes pour découvrir nos collections.</p>
    </div>

    <button
      class="door door--left"
      type="button"
      aria-label="Entrer dans le musée par la porte de gauche"
      @click="emit('enter')"
    >
      <span class="door__hint" aria-hidden="true">Entrer</span>
    </button>
    <button
      class="door door--right"
      type="button"
      aria-label="Entrer dans le musée par la porte de droite"
      @click="emit('enter')"
    >
      <span class="door__hint" aria-hidden="true">Entrer</span>
    </button>

    <p class="scroll-cue" aria-hidden="true">
      <span>Faites défiler pour entrer</span>
      <span class="scroll-cue__arrow">↓</span>
    </p>
  </section>
</template>
