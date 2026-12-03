<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createIceMaze } from '../game/iceMaze.js'
import './iceMaze.css'

const emit = defineEmits<{ (event: 'exit'): void }>()

const rootEl = ref<HTMLElement | null>(null)
let destroy: (() => void) | undefined

onMounted(() => {
  if (rootEl.value) destroy = createIceMaze(rootEl.value)
})

onBeforeUnmount(() => {
  destroy?.()
  destroy = undefined
})
</script>

<template>
  <main
    ref="rootEl"
    class="im im--embedded"
    data-ice-maze
    tabindex="-1"
    aria-label="Le Labyrinthe de Glace"
  >
    <header class="im__header">
      <button class="im__exit" type="button" @click="emit('exit')">
        <svg
          class="im__exit-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M19 12H5"></path>
          <path d="m11 18-6-6 6-6"></path>
        </svg>
        Retour au hall
      </button>

      <div class="im__brand">
        <span class="im__eyebrow">Musée numérique · jeu de la banquise</span>
        <h1 id="ice-maze-title" class="im__title">Le Labyrinthe de Glace</h1>
      </div>

      <ul class="im__stats" aria-label="État de la partie">
        <li class="im__stat">
          <span class="im__stat-label">Partie</span>
          <strong class="js-partie">01</strong>
        </li>
        <li class="im__stat">
          <span class="im__stat-label">Niveau</span>
          <strong class="js-niveau">1</strong>
        </li>
        <li class="im__stat im__stat--pickaxe js-pickaxe-stat">
          <svg
            class="im__stat-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 20 14 10"></path>
            <path d="M9 4c3-1.4 7 .1 9 3l-4.6 1.2L12 13c-2-2.2-3.6-5.9-3-9Z"></path>
          </svg>
          <span class="im__stat-label">Pioche</span>
          <strong class="js-pioche">Aucune</strong>
        </li>
      </ul>

      <button class="im__restart js-restart" type="button">Nouvelle partie</button>
    </header>

    <div class="im__stage">
      <canvas
        class="im__canvas js-canvas"
        tabindex="0"
        role="application"
        aria-roledescription="jeu de labyrinthe"
        aria-label="Labyrinthe de glace. Déplacez le pingouin avec les flèches ou ZQSD. Appuyez sur Espace ou Entrée pour casser un mur fissuré devant vous. La sortie est l'arche dorée."
      >
        Votre navigateur ne prend pas en charge le Canvas HTML5.
      </canvas>

      <div class="im__overlay js-overlay" aria-live="polite" aria-hidden="true">
        <div class="im__overlay-card">
          <p class="im__overlay-kicker js-overlay-kicker"></p>
          <h2 class="im__overlay-title js-overlay-title"></h2>
          <p class="im__overlay-text js-overlay-text"></p>
          <button class="im__overlay-button js-overlay-button" type="button" hidden>Rejouer</button>
        </div>
      </div>
    </div>

    <footer class="im__footer">
      <p class="im__help js-help">
        <strong>Cliquez sur le labyrinthe</strong>, puis utilisez les flèches ou ZQSD.
        <strong>Espace / Entrée</strong> casse la glace fissurée devant vous.
        Les dalles fragiles cèdent une fois sur deux quand vous les quittez.
        Atteignez l'arche dorée pour gagner.
      </p>

      <div class="im__touch js-controls" role="group" aria-label="Commandes tactiles">
        <div class="im__dpad" role="group" aria-label="Déplacement">
          <button class="im__pad im__pad--up" type="button" data-command="up" aria-label="Monter">↑</button>
          <button class="im__pad im__pad--left" type="button" data-command="left" aria-label="Aller à gauche">←</button>
          <button class="im__pad im__pad--down" type="button" data-command="down" aria-label="Descendre">↓</button>
          <button class="im__pad im__pad--right" type="button" data-command="right" aria-label="Aller à droite">→</button>
        </div>
        <button class="im__pad im__pad--break" type="button" data-command="break">Casser</button>
      </div>
    </footer>

    <p class="im__sr-only js-sr-status" role="status" aria-live="polite" aria-atomic="true"></p>
  </main>
</template>
