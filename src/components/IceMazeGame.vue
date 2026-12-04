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
  <section
    ref="rootEl"
    class="im im--embedded"
    data-ice-maze
    tabindex="-1"
    role="region"
    aria-labelledby="ice-maze-title"
  >
    <div class="im__frame-ornaments" aria-hidden="true">
      <svg class="im__ornament im__ornament--tl" viewBox="0 0 28 28" fill="none" stroke="#5E97B0" stroke-width="1.4" stroke-linecap="round" focusable="false">
        <circle cx="14" cy="14" r="12.6" fill="#D8EBF3" opacity="0.92" stroke="rgba(94, 151, 176, 0.5)" stroke-width="1"></circle>
        <line x1="14" y1="4.5" x2="14" y2="23.5"></line>
        <line x1="4.5" y1="14" x2="23.5" y2="14"></line>
        <line x1="7.3" y1="7.3" x2="20.7" y2="20.7" opacity="0.75"></line>
        <line x1="20.7" y1="7.3" x2="7.3" y2="20.7" opacity="0.75"></line>
        <circle cx="14" cy="14" r="3" fill="#C9E4EE"></circle>
        <circle cx="14" cy="14" r="1.1" fill="#FFFFFF" stroke="none"></circle>
        <circle cx="14" cy="3.4" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="14" cy="24.6" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="3.4" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="24.6" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
      </svg>
      <svg class="im__ornament im__ornament--tr" viewBox="0 0 28 28" fill="none" stroke="#5E97B0" stroke-width="1.4" stroke-linecap="round" focusable="false">
        <circle cx="14" cy="14" r="12.6" fill="#D8EBF3" opacity="0.92" stroke="rgba(94, 151, 176, 0.5)" stroke-width="1"></circle>
        <line x1="14" y1="4.5" x2="14" y2="23.5"></line>
        <line x1="4.5" y1="14" x2="23.5" y2="14"></line>
        <line x1="7.3" y1="7.3" x2="20.7" y2="20.7" opacity="0.75"></line>
        <line x1="20.7" y1="7.3" x2="7.3" y2="20.7" opacity="0.75"></line>
        <circle cx="14" cy="14" r="3" fill="#C9E4EE"></circle>
        <circle cx="14" cy="14" r="1.1" fill="#FFFFFF" stroke="none"></circle>
        <circle cx="14" cy="3.4" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="14" cy="24.6" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="3.4" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="24.6" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
      </svg>
      <svg class="im__ornament im__ornament--bl" viewBox="0 0 28 28" fill="none" stroke="#5E97B0" stroke-width="1.4" stroke-linecap="round" focusable="false">
        <circle cx="14" cy="14" r="12.6" fill="#D8EBF3" opacity="0.92" stroke="rgba(94, 151, 176, 0.5)" stroke-width="1"></circle>
        <line x1="14" y1="4.5" x2="14" y2="23.5"></line>
        <line x1="4.5" y1="14" x2="23.5" y2="14"></line>
        <line x1="7.3" y1="7.3" x2="20.7" y2="20.7" opacity="0.75"></line>
        <line x1="20.7" y1="7.3" x2="7.3" y2="20.7" opacity="0.75"></line>
        <circle cx="14" cy="14" r="3" fill="#C9E4EE"></circle>
        <circle cx="14" cy="14" r="1.1" fill="#FFFFFF" stroke="none"></circle>
        <circle cx="14" cy="3.4" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="14" cy="24.6" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="3.4" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="24.6" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
      </svg>
      <svg class="im__ornament im__ornament--br" viewBox="0 0 28 28" fill="none" stroke="#5E97B0" stroke-width="1.4" stroke-linecap="round" focusable="false">
        <circle cx="14" cy="14" r="12.6" fill="#D8EBF3" opacity="0.92" stroke="rgba(94, 151, 176, 0.5)" stroke-width="1"></circle>
        <line x1="14" y1="4.5" x2="14" y2="23.5"></line>
        <line x1="4.5" y1="14" x2="23.5" y2="14"></line>
        <line x1="7.3" y1="7.3" x2="20.7" y2="20.7" opacity="0.75"></line>
        <line x1="20.7" y1="7.3" x2="7.3" y2="20.7" opacity="0.75"></line>
        <circle cx="14" cy="14" r="3" fill="#C9E4EE"></circle>
        <circle cx="14" cy="14" r="1.1" fill="#FFFFFF" stroke="none"></circle>
        <circle cx="14" cy="3.4" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="14" cy="24.6" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="3.4" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
        <circle cx="24.6" cy="14" r="0.9" fill="#5E97B0" stroke="none"></circle>
      </svg>

      <svg class="im__ornament im__ornament--mid im__ornament--mt" viewBox="0 0 16 16" fill="none" stroke="#5E97B0" stroke-width="1.3" stroke-linejoin="round" focusable="false">
        <circle cx="8" cy="8" r="6.8" fill="#D8EBF3" opacity="0.92" stroke="none"></circle>
        <path d="M8 2.2 13.8 8 8 13.8 2.2 8Z"></path>
        <circle cx="8" cy="8" r="1.5" fill="#C9E4EE"></circle>
      </svg>
      <svg class="im__ornament im__ornament--mid im__ornament--mb" viewBox="0 0 16 16" fill="none" stroke="#5E97B0" stroke-width="1.3" stroke-linejoin="round" focusable="false">
        <circle cx="8" cy="8" r="6.8" fill="#D8EBF3" opacity="0.92" stroke="none"></circle>
        <path d="M8 2.2 13.8 8 8 13.8 2.2 8Z"></path>
        <circle cx="8" cy="8" r="1.5" fill="#C9E4EE"></circle>
      </svg>
      <svg class="im__ornament im__ornament--mid im__ornament--ml" viewBox="0 0 16 16" fill="none" stroke="#5E97B0" stroke-width="1.3" stroke-linejoin="round" focusable="false">
        <circle cx="8" cy="8" r="6.8" fill="#D8EBF3" opacity="0.92" stroke="none"></circle>
        <path d="M8 2.2 13.8 8 8 13.8 2.2 8Z"></path>
        <circle cx="8" cy="8" r="1.5" fill="#C9E4EE"></circle>
      </svg>
      <svg class="im__ornament im__ornament--mid im__ornament--mr" viewBox="0 0 16 16" fill="none" stroke="#5E97B0" stroke-width="1.3" stroke-linejoin="round" focusable="false">
        <circle cx="8" cy="8" r="6.8" fill="#D8EBF3" opacity="0.92" stroke="none"></circle>
        <path d="M8 2.2 13.8 8 8 13.8 2.2 8Z"></path>
        <circle cx="8" cy="8" r="1.5" fill="#C9E4EE"></circle>
      </svg>

      <span class="im__beading im__beading--top"></span>
      <span class="im__beading im__beading--bottom"></span>
      <span class="im__beading im__beading--left"></span>
      <span class="im__beading im__beading--right"></span>
    </div>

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
        <h2 id="ice-maze-title" class="im__title">Le Labyrinthe de Glace</h2>
      </div>

      <ul class="im__stats" aria-label="État de la partie">
        <li class="im__stat">
          <span class="im__stat-label">Partie</span>
          <strong class="js-partie">—</strong>
        </li>
        <li class="im__stat im__stat--reserve js-reserve-stat">
          <span class="im__stat-label">Coups restants</span>
          <strong class="js-coups">0</strong>
        </li>
        <li class="im__stat im__stat--boost js-boost-stat">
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
            <path d="M6.5 12c2.3-3.9 5.7-6 9.3-6 2.9 0 5.2 2.7 5.2 6s-2.3 6-5.2 6c-3.6 0-7-2.1-9.3-6Z"></path>
            <path d="M6.5 12 3.5 8.8v6.4L6.5 12Z"></path>
            <circle cx="17.6" cy="10.9" r="0.5" fill="currentColor" stroke="none"></circle>
          </svg>
          <span class="im__stat-label">Boost</span>
          <strong class="js-boost">Aucune</strong>
        </li>
      </ul>

      <div class="im__header-controls">
        <label class="im__difficulty">
          <span class="im__difficulty-label">Difficulté</span>
          <select class="im__select js-difficulty">
            <option value="easy">Facile</option>
            <option value="medium">Moyen</option>
            <option value="hard">Difficile</option>
          </select>
        </label>
        <button class="im__restart js-restart" type="button">Nouvelle partie</button>
      </div>
    </header>

    <div class="im__stage">
      <canvas
        class="im__canvas js-canvas"
        tabindex="0"
        role="application"
        aria-roledescription="jeu de labyrinthe"
        aria-label="Labyrinthe de glace. Déplacez le pingouin avec les flèches, ZQSD ou WASD. Appuyez sur Espace ou Entrée pour casser un mur fissuré devant vous. La sortie est l'arche dorée."
      >
        Votre navigateur ne prend pas en charge le Canvas HTML5.
      </canvas>

      <div class="im__overlay js-overlay" aria-hidden="true">
        <div class="im__overlay-card js-overlay-card" role="dialog" tabindex="-1">
          <p class="im__overlay-kicker js-overlay-kicker"></p>
          <h3 class="im__overlay-title js-overlay-title"></h3>
          <p class="im__overlay-text js-overlay-text"></p>

          <div class="im__choices js-intro" role="group" aria-label="Choisir une difficulté" hidden>
            <button class="im__choice" type="button" data-difficulty="easy">
              <span class="im__choice-name">Facile</span>
              <span class="im__choice-desc">Pour découvrir la banquise : quelques goulots piégés, grille réduite.</span>
              <span class="im__choice-meta">Petite grille · 1 obstacle obligatoire ou plus</span>
            </button>
            <button class="im__choice" type="button" data-difficulty="medium">
              <span class="im__choice-name">Moyen</span>
              <span class="im__choice-desc">Détours, goulots d'étranglement et glace fragile.</span>
              <span class="im__choice-meta">Grille moyenne · 2 obstacles obligatoires ou plus</span>
            </button>
            <button class="im__choice" type="button" data-difficulty="hard">
              <span class="im__choice-name">Difficile</span>
              <span class="im__choice-desc">Un dédale dense où chaque passage stratégique est piégé.</span>
              <span class="im__choice-meta">Grande grille · 4 obstacles obligatoires ou plus</span>
            </button>
          </div>

          <div class="im__result js-result" hidden>
            <dl class="im__result-list">
              <div>
                <dt>Difficulté</dt>
                <dd class="js-result-difficulty"></dd>
              </div>
              <div>
                <dt>Coups joués</dt>
                <dd class="js-result-moves"></dd>
              </div>
            </dl>

            <div class="im__rating js-rating">
              <span class="im__stars js-result-stars" role="img" aria-label="0 étoile sur 3">
                <svg
                  class="im__star"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="m12 3.6 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z"></path>
                </svg>
                <svg
                  class="im__star"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="m12 3.6 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z"></path>
                </svg>
                <svg
                  class="im__star"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  stroke-linejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="m12 3.6 2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z"></path>
                </svg>
              </span>
              <p class="im__rating-label js-result-rating"></p>
            </div>

            <div class="im__overlay-actions">
              <button class="im__overlay-button js-replay" type="button">Rejouer le même niveau</button>
              <button class="im__overlay-secondary js-choose" type="button">Choisir un niveau</button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <ul class="im__legend" aria-label="Légende du labyrinthe">
      <li class="im__legend-item">
        <span class="im__legend-swatch im__legend-swatch--break" aria-hidden="true"></span>
        <span><strong>Mur fissuré</strong> : à casser avec une charge de boost.</span>
      </li>
      <li class="im__legend-item">
        <span class="im__legend-swatch im__legend-swatch--fragile" aria-hidden="true"></span>
        <span><strong>Dalle fragile</strong> : peut s'effondrer en trou.</span>
      </li>
      <li class="im__legend-item">
        <span class="im__legend-swatch im__legend-swatch--fish" aria-hidden="true"></span>
        <span><strong>Poisson</strong> : charge de casse supplémentaire.</span>
      </li>
      <li class="im__legend-item">
        <span class="im__legend-swatch im__legend-swatch--crustacean" aria-hidden="true"></span>
        <span><strong>Crustacé</strong> : coups bonus pour la réserve.</span>
      </li>
    </ul>

    <footer class="im__footer">
      <p class="im__help js-help">
        <strong>Placez le focus sur le labyrinthe</strong>, puis utilisez les flèches, ZQSD ou WASD.
        <strong>Espace / Entrée</strong> casse la glace fissurée devant vous.
        Chaque déplacement consomme un coup de la <strong>réserve</strong> ; à zéro, la partie est perdue.
        <strong>Casser ne consomme pas de coup</strong> mais une charge de boost, fournie par les poissons.
        Les crustacés redonnent des coups.
        <strong>Tous les itinéraires vers la sortie traversent des obstacles</strong> :
        glace fissurée à briser et dalles fragiles qui cèdent une fois sur cinq.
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
  </section>
</template>
