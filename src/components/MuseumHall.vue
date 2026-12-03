<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import HallExhibits from './HallExhibits.vue'
import IceMazeGame from './IceMazeGame.vue'
import MuseumHallArt from './scenes/MuseumHallArt.vue'

type HallPath = {
  id: string
  label: string
  position: 'ground' | 'right'
}

const paths: HallPath[] = [{ id: 'right', label: 'Escalier de droite', position: 'right' }]

const message = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

const immersive = ref(false)
const overlay = ref<HTMLElement | null>(null)
const mazeTrigger = ref<HTMLButtonElement | null>(null)

const exhibitsOpen = ref(false)
const exhibitsTrigger = ref<HTMLButtonElement | null>(null)

function openExhibits() {
  exhibitsOpen.value = true
  document.body.classList.add('is-immersive')
}

async function closeExhibits() {
  if (!exhibitsOpen.value) return
  exhibitsOpen.value = false
  document.body.classList.remove('is-immersive')
  await nextTick()
  exhibitsTrigger.value?.focus({ preventScroll: true })
}

function choosePath(label: string) {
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
  document.body.classList.remove('is-immersive')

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
  ).filter((element) => element.offsetParent !== null)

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
})
</script>

<template>
  <div class="hall" :class="{ 'is-entering': immersive }" :inert="immersive || exhibitsOpen">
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
      ref="exhibitsTrigger"
      class="path path--ground"
      type="button"
      aria-haspopup="dialog"
      @click="openExhibits"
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
      @keydown="onOverlayKeydown"
    >
      <div class="hall-immersive__veil" aria-hidden="true"></div>
      <div class="hall-immersive__game">
        <IceMazeGame @exit="closeMaze" />
      </div>
    </div>
  </Teleport>
</template>
