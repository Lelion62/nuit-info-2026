<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Game from './Game.vue'
import HallExhibits from './HallExhibits.vue'
import IceMazeGame from './IceMazeGame.vue'
import MuseumGalleryArt from './scenes/MuseumGalleryArt.vue'
import MuseumHallArt from './scenes/MuseumHallArt.vue'

type HallPath = {
  id: string
  label: string
  position: 'ground' | 'right'
}

// Chaque chemin a désormais son bouton dédié : ce tableau ne rend plus rien.
const paths: HallPath[] = []

const message = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

const immersive = ref(false)
const overlay = ref<HTMLElement | null>(null)
const mazeTrigger = ref<HTMLButtonElement | null>(null)

const casinoOpen = ref(false)
const casinoOverlay = ref<HTMLElement | null>(null)
const casinoTrigger = ref<HTMLButtonElement | null>(null)

const exhibitsOpen = ref(false)
const exhibitsTrigger = ref<HTMLButtonElement | null>(null)

function openExhibits() {
  if (journey.value || casinoJourney.value || immersive.value || casinoOpen.value) return
  exhibitsOpen.value = true
  document.body.classList.add('is-immersive')
}

async function closeExhibits() {
  if (!exhibitsOpen.value) return
  exhibitsOpen.value = false
  if (!immersive.value && !casinoOpen.value) document.body.classList.remove('is-immersive')
  await nextTick()
  exhibitsTrigger.value?.focus({ preventScroll: true })
}

// Parcours vers le labyrinthe : 1 zoom escalier, 2 allée, 3 approche,
// 4 ralenti devant le tableau, 5 zoom final puis ouverture du jeu.
const journey = ref(0)
const journeyTimers: ReturnType<typeof setTimeout>[] = []

// Parcours vers le casino (escalier droit) : mêmes phases, en miroir.
const casinoJourney = ref(0)
const casinoTimers: ReturnType<typeof setTimeout>[] = []

// Parcours vers la galerie du rez-de-chaussée : avancée courte vers le couloir.
const galleryJourney = ref(0)
const galleryTimers: ReturnType<typeof setTimeout>[] = []

function clearJourneyTimers() {
  for (const t of journeyTimers) clearTimeout(t)
  journeyTimers.length = 0
}

function clearCasinoTimers() {
  for (const t of casinoTimers) clearTimeout(t)
  casinoTimers.length = 0
}

function clearGalleryTimers() {
  for (const t of galleryTimers) clearTimeout(t)
  galleryTimers.length = 0
}

function startJourney() {
  if (journey.value || immersive.value) return
  if (casinoJourney.value || casinoOpen.value || exhibitsOpen.value || galleryJourney.value) return

  journey.value = 1
  const phases: [number, () => void][] = [
    [1200, () => (journey.value = 2)],
    [2700, () => (journey.value = 3)],
    [4000, () => (journey.value = 4)],
    [5000, () => (journey.value = 5)],
    [5600, () => openMaze()],
    // Le zoom final reste figé sous le voile du jeu jusqu'à son opacité pleine.
    [7200, () => (journey.value = 0)],
  ]
  for (const [delay, action] of phases) {
    journeyTimers.push(setTimeout(action, delay))
  }
}

function startCasinoJourney() {
  if (casinoJourney.value || casinoOpen.value) return
  if (journey.value || immersive.value || exhibitsOpen.value) return
  if (galleryJourney.value) return

  casinoJourney.value = 1
  const phases: [number, () => void][] = [
    [1200, () => (casinoJourney.value = 2)],
    [2700, () => (casinoJourney.value = 3)],
    [4000, () => (casinoJourney.value = 4)],
    [5000, () => (casinoJourney.value = 5)],
    [5600, () => openCasino()],
    [7200, () => (casinoJourney.value = 0)],
  ]
  for (const [delay, action] of phases) {
    casinoTimers.push(setTimeout(action, delay))
  }
}

// Parcours RDC : avancée courte (2 phases) puis ouverture franche de la galerie.
function startGalleryJourney() {
  if (galleryJourney.value || exhibitsOpen.value) return
  if (journey.value || casinoJourney.value || immersive.value || casinoOpen.value) return

  galleryJourney.value = 1
  const phases: [number, () => void][] = [
    [1200, () => (galleryJourney.value = 2)],
    [2400, () => openExhibits()],
    // L'avancée reste figée sous le voile jusqu'à son opacité pleine.
    [4000, () => (galleryJourney.value = 0)],
  ]
  for (const [delay, action] of phases) {
    galleryTimers.push(setTimeout(action, delay))
  }
}

async function cancelJourney() {
  if (!journey.value) return

  clearJourneyTimers()
  journey.value = 0
  await nextTick()
  mazeTrigger.value?.focus({ preventScroll: true })
}

async function cancelCasinoJourney() {
  if (!casinoJourney.value) return

  clearCasinoTimers()
  casinoJourney.value = 0
  await nextTick()
  casinoTrigger.value?.focus({ preventScroll: true })
}

async function cancelGalleryJourney() {
  if (!galleryJourney.value) return

  clearGalleryTimers()
  galleryJourney.value = 0
  await nextTick()
  exhibitsTrigger.value?.focus({ preventScroll: true })
}

function onJourneyKeydown(event: KeyboardEvent) {
  // Quand un jeu ou la galerie est ouvert, Échap relève de son propre overlay.
  if (immersive.value || casinoOpen.value || exhibitsOpen.value) return
  if (event.key !== 'Escape') return
  if (!journey.value && !casinoJourney.value && !galleryJourney.value) return
  event.preventDefault()
  if (journey.value) cancelJourney()
  else if (casinoJourney.value) cancelCasinoJourney()
  else cancelGalleryJourney()
}

// Si le jeu se ferme pendant que le parcours est encore affiché
// (Échap dans la fenêtre d'ouverture), on l'interrompt proprement.
watch(immersive, (open) => {
  if (!open && journey.value) {
    clearJourneyTimers()
    journey.value = 0
  }
})

watch(casinoOpen, (open) => {
  if (!open && casinoJourney.value) {
    clearCasinoTimers()
    casinoJourney.value = 0
  }
})

watch(exhibitsOpen, (open) => {
  if (!open && galleryJourney.value) {
    clearGalleryTimers()
    galleryJourney.value = 0
  }
})

onMounted(() => window.addEventListener('keydown', onJourneyKeydown))

function choosePath(label: string) {
  if (journey.value || casinoJourney.value) return
  message.value = `${label} : bientôt disponible.`
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    message.value = ''
  }, 4000)
}

async function openMaze() {
  immersive.value = true
  document.body.classList.add('is-immersive')

  await nextTick()
  const canvas = overlay.value?.querySelector<HTMLCanvasElement>('.js-canvas')
  if (canvas) canvas.focus({ preventScroll: true })
  else overlay.value?.focus({ preventScroll: true })
}

async function closeMaze() {
  if (!immersive.value) return

  immersive.value = false
  if (!casinoOpen.value && !exhibitsOpen.value) document.body.classList.remove('is-immersive')

  await nextTick()
  mazeTrigger.value?.focus({ preventScroll: true })
}

async function openCasino() {
  casinoOpen.value = true
  document.body.classList.add('is-immersive')

  await nextTick()
  const exit = casinoOverlay.value?.querySelector<HTMLButtonElement>('.casino__exit')
  if (exit) exit.focus({ preventScroll: true })
  else casinoOverlay.value?.focus({ preventScroll: true })
}

async function closeCasino() {
  if (!casinoOpen.value) return

  casinoOpen.value = false
  if (!immersive.value && !exhibitsOpen.value) document.body.classList.remove('is-immersive')

  await nextTick()
  casinoTrigger.value?.focus({ preventScroll: true })
}

function onOverlayKeydown(event: KeyboardEvent, which: 'maze' | 'casino') {
  const container = which === 'maze' ? overlay.value : casinoOverlay.value

  if (event.key === 'Escape') {
    event.preventDefault()
    if (which === 'maze') closeMaze()
    else closeCasino()
    return
  }

  if (event.key !== 'Tab' || !container) return

  const focusables = Array.from(
    container.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], canvas[tabindex], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null)

  if (!focusables.length) {
    event.preventDefault()
    return
  }

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement

  if (event.shiftKey && (active === first || !container.contains(active))) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !container.contains(active))) {
    event.preventDefault()
    first.focus()
  }
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
  clearJourneyTimers()
  clearCasinoTimers()
  clearGalleryTimers()
  window.removeEventListener('keydown', onJourneyKeydown)
  document.body.classList.remove('is-immersive')
})
</script>

<template>
  <div
    class="hall"
    :class="[
      journey ? `journey-${journey}` : '',
      casinoJourney ? `journey-right-${casinoJourney}` : '',
      galleryJourney ? `journey-ground-${galleryJourney}` : '',
      { 'is-entering': immersive },
    ]"
    :inert="immersive || casinoOpen || exhibitsOpen"
  >
    <MuseumHallArt />
    <div class="scene__veil scene__veil--soft" aria-hidden="true"></div>
    <Transition name="gallery-fade">
      <MuseumGalleryArt
        v-if="journey >= 2 || casinoJourney >= 2"
        :game="casinoJourney >= 2 ? 'roulette' : 'maze'"
      />
    </Transition>

    <div class="scene__copy scene__copy--hall">
      <p class="eyebrow">Hall principal</p>
      <h2 id="hall-title">Choisissez votre chemin</h2>
    </div>

    <button
      ref="mazeTrigger"
      class="path path--left"
      type="button"
      aria-haspopup="dialog"
      @click="startJourney"
    >
      <span class="path__label">Escalier de gauche</span>
    </button>

    <button
      ref="casinoTrigger"
      class="path path--right"
      type="button"
      aria-haspopup="dialog"
      @click="startCasinoJourney"
    >
      <span class="path__label">Escalier de droite</span>
    </button>

    <button
      ref="exhibitsTrigger"
      class="path path--ground"
      type="button"
      aria-haspopup="dialog"
      @click="startGalleryJourney"
    >
      <span class="path__label">Rez-de-chaussée</span>
    </button>

    <button
      v-for="path in paths"
      :key="path.id"
      class="path"
      :class="`path--${path.position}`"
      type="button"
      @click="choosePath(path.label)"
    >
      <span class="path__label">{{ path.label }}</span>
    </button>

    <p class="hall__message" role="status" aria-live="polite">{{ message }}</p>
  </div>

  <Teleport to="body">
    <HallExhibits v-if="exhibitsOpen" @close="closeExhibits" />

    <div
      v-if="immersive"
      ref="overlay"
      class="hall-immersive"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ice-maze-title"
      tabindex="-1"
      @keydown="onOverlayKeydown($event, 'maze')"
    >
      <div class="hall-immersive__veil" aria-hidden="true"></div>
      <div class="hall-immersive__game">
        <IceMazeGame @exit="closeMaze" />
      </div>
    </div>

    <div
      v-if="casinoOpen"
      ref="casinoOverlay"
      class="hall-immersive"
      role="dialog"
      aria-modal="true"
      aria-labelledby="casino-title"
      tabindex="-1"
      @keydown="onOverlayKeydown($event, 'casino')"
    >
      <div class="hall-immersive__veil" aria-hidden="true"></div>
      <div class="hall-immersive__game">
        <Game @exit="closeCasino" />
      </div>
    </div>
  </Teleport>
</template>
