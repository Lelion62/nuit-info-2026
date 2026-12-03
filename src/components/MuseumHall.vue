<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import IceMazeGame from './IceMazeGame.vue'
import MuseumHallArt from './scenes/MuseumHallArt.vue'

type HallPath = {
  id: string
  label: string
  position: 'ground' | 'right'
}

const paths: HallPath[] = [
  { id: 'ground', label: 'Rez-de-chaussée', position: 'ground' },
  { id: 'right', label: 'Escalier de droite', position: 'right' },
]

const message = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

const immersive = ref(false)
const overlay = ref<HTMLElement | null>(null)
const mazeTrigger = ref<HTMLButtonElement | null>(null)
const hallEl = ref<HTMLElement | null>(null)

// Géométrie de la scène : le SVG du hall est recadré avec preserveAspectRatio
// "xMidYMid slice". On calcule donc la cible du zoom à partir de sa taille
// réelle pour que l'escalier gauche reste cadré quel que soit le format.
const HALL_VIEW_BOX = { width: 1600, height: 900 }
const HALL_ZOOM = { scale: 3.4, x: 354, y: 800 }

function prepareHallZoom() {
  const svg = hallEl.value?.querySelector('svg')
  if (!svg) return

  const rect = svg.getBoundingClientRect()
  if (!rect.width || !rect.height) return

  const scale = Math.max(rect.width / HALL_VIEW_BOX.width, rect.height / HALL_VIEW_BOX.height)
  const offsetX = (rect.width - HALL_VIEW_BOX.width * scale) / 2
  const offsetY = (rect.height - HALL_VIEW_BOX.height * scale) / 2

  // Demi-fenêtre visible après agrandissement, exprimée en unités du viewBox :
  // évite de viser une zone vide quand le SVG est rogné sur petit écran.
  const halfWidth = rect.width / (2 * HALL_ZOOM.scale * scale)
  const halfHeight = rect.height / (2 * HALL_ZOOM.scale * scale)
  const clamp = (value: number, min: number, max: number) =>
    max > min ? Math.min(max, Math.max(min, value)) : (min + max) / 2

  const vx = clamp(HALL_ZOOM.x, -offsetX / scale + halfWidth, (rect.width - offsetX) / scale - halfWidth)
  const vy = clamp(HALL_ZOOM.y, -offsetY / scale + halfHeight, (rect.height - offsetY) / scale - halfHeight)

  const px = offsetX + vx * scale
  const py = offsetY + vy * scale
  const tx = HALL_ZOOM.scale * (rect.width / 2 - px)
  const ty = HALL_ZOOM.scale * (rect.height / 2 - py)

  svg.style.setProperty('--hall-zoom-tx', `${tx.toFixed(1)}px`)
  svg.style.setProperty('--hall-zoom-ty', `${ty.toFixed(1)}px`)
  svg.style.setProperty('--hall-zoom-scale', String(HALL_ZOOM.scale))
}

function choosePath(label: string) {
  message.value = `${label} : bientôt disponible.`
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    message.value = ''
  }, 4000)
}

function setBackgroundInert(inert: boolean) {
  // L'overlay est téléporté dans <body> : rendre toute l'application
  // inerte garantit que l'arrière-plan reste hors de l'arbre d'accessibilité.
  const app = document.getElementById('app')
  if (!app) return
  if (inert) app.setAttribute('inert', '')
  else app.removeAttribute('inert')
}

async function openMaze() {
  prepareHallZoom()
  immersive.value = true
  document.body.classList.add('is-immersive')
  setBackgroundInert(true)

  await nextTick()
  const canvas = overlay.value?.querySelector<HTMLCanvasElement>('.js-canvas')
  if (canvas) canvas.focus({ preventScroll: true })
  else overlay.value?.focus({ preventScroll: true })
}

async function closeMaze() {
  if (!immersive.value) return

  immersive.value = false
  document.body.classList.remove('is-immersive')
  setBackgroundInert(false)

  await nextTick()
  mazeTrigger.value?.focus({ preventScroll: true })
}

function onOverlayKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeMaze()
    return
  }

  if (event.key !== 'Tab' || !overlay.value) return

  const focusables = Array.from(
    overlay.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], canvas[tabindex], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null && !element.closest('[inert]'))

  if (!focusables.length) {
    event.preventDefault()
    return
  }

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement

  if (event.shiftKey && (active === first || !overlay.value.contains(active))) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !overlay.value.contains(active))) {
    event.preventDefault()
    first.focus()
  }
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
  document.body.classList.remove('is-immersive')
  setBackgroundInert(false)
})
</script>

<template>
  <div ref="hallEl" class="hall" :class="{ 'is-entering': immersive }" :inert="immersive">
    <MuseumHallArt />
    <div class="scene__veil scene__veil--soft" aria-hidden="true"></div>

    <div class="scene__copy scene__copy--hall">
      <p class="eyebrow">Hall principal</p>
      <h2 id="hall-title">Choisissez votre chemin</h2>
    </div>

    <button
      ref="mazeTrigger"
      class="path path--left"
      type="button"
      aria-haspopup="dialog"
      @click="openMaze"
    >
      <span class="path__label">Escalier de gauche</span>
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
    <div
      v-if="immersive"
      ref="overlay"
      class="hall-immersive"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ice-maze-title"
      tabindex="-1"
      @keydown="onOverlayKeydown"
    >
      <div class="hall-immersive__veil" aria-hidden="true"></div>
      <div class="hall-immersive__game">
        <IceMazeGame @exit="closeMaze" />
      </div>
    </div>
  </Teleport>
</template>
