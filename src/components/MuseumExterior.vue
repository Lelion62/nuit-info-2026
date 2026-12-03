<script setup lang="ts">
import MuseumFacadeArt from './scenes/MuseumFacadeArt.vue'
import MuseumStreetArt from './scenes/MuseumStreetArt.vue'

const emit = defineEmits<{ enter: [] }>()
</script>

<template>
  <section class="scene scene--exterior" aria-labelledby="exterior-title">
    <MuseumFacadeArt />
    <MuseumStreetArt />

    <div class="scene__veil" aria-hidden="true"></div>

    <div class="scene__copy">
      <p class="eyebrow">The Red Corp</p>
      <h1 id="exterior-title">Le Musée</h1>
      <p class="scene__lead">Franchissez les portes pour découvrir nos collections.</p>
    </div>

    <!-- Zones de clic dans le même repère SVG que la façade : elles restent
         alignées sur les vantaux et leur cadre, quelles que soient les dimensions. -->
    <svg
      class="door-hits"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-label="Entrée du musée"
    >
      <path
        class="door-hit"
        d="M690 556 H800 V726 H690 Z"
        role="button"
        tabindex="0"
        aria-label="Entrer dans le musée par la porte de gauche"
        @click="emit('enter')"
        @keydown.enter.prevent="emit('enter')"
        @keydown.space.prevent="emit('enter')"
      />
      <path
        class="door-hit"
        d="M800 556 H910 V726 H800 Z"
        role="button"
        tabindex="0"
        aria-label="Entrer dans le musée par la porte de droite"
        @click="emit('enter')"
        @keydown.enter.prevent="emit('enter')"
        @keydown.space.prevent="emit('enter')"
      />
      <text class="door-hint" x="800" y="762" text-anchor="middle">ENTRER</text>
    </svg>

    <p class="scroll-cue" aria-hidden="true">
      <span>Faites défiler pour entrer</span>
      <span class="scroll-cue__arrow">↓</span>
    </p>
  </section>
</template>
