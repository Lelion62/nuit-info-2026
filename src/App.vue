<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import LegalNotices from './components/LegalNotices.vue'
import MuseumExterior from './components/MuseumExterior.vue'
import MuseumHall from './components/MuseumHall.vue'
import Game from './components/Game.vue'

// Progression du "voyage" : 0 = dehors, 1 = dans le hall.
const progress = ref(0)
const veil = ref(0)
const entered = ref(false)
const locked = ref(false)
let lockTimer: ReturnType<typeof setTimeout> | undefined
const casino = ref<HTMLElement | null>(null)
const gameOpen = ref(false)
let observer: IntersectionObserver | undefined

const ENTER_DURATION = 2200

let frame = 0
let enterFrame = 0
let reduceMotion = false

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
}

function cancelEnterAnimation() {
  if (enterFrame) cancelAnimationFrame(enterFrame)
  enterFrame = 0
}

function update() {
  frame = 0
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  // Verrou aux extrémités : ni ciel au-dessus de 0, ni sol en dessous du max.
  let y = Math.min(max, Math.max(0, window.scrollY))
  // Une fois le scroll verrouillé (voir plus bas), la scène reste au maximum.
  if (locked.value && y < max) {
    y = max
    window.scrollTo(0, y)
  }
  const p = y / max
  progress.value = p
  // Voile noir au seuil de la porte pour masquer le basculement des scènes.
  veil.value = Math.max(0, 1 - Math.abs(p - 0.75) * 3.5)
  entered.value = p > 0.72
  // Lock différé du scroll : dès que l'utilisateur touche le maximum, ou
  // après un court délai dans le hall — on ne ressort pas du musée.
  if (!locked.value && entered.value) {
    if (p >= 0.995) setLocked(max)
    else if (!lockTimer) lockTimer = setTimeout(() => setLocked(max), 6000)
  }
}

function setLocked(max: number) {
  locked.value = true
  if (lockTimer) {
    clearTimeout(lockTimer)
    lockTimer = undefined
  }
  window.scrollTo(0, max)
}

function onScroll() {
  if (!frame) frame = requestAnimationFrame(update)
}

function enterMuseum() {
  const start = window.scrollY
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)

  if (reduceMotion) {
    window.scrollTo({ top: max, behavior: 'auto' })
    return
  }

  // Défilement piloté : le navigateur "smooth" est trop court pour l'effet
  // d'entrée dans le musée. On anime la position sur une durée explicite.
  cancelEnterAnimation()
  const startTime = performance.now()
  const step = (now: number) => {
    const t = Math.min(1, (now - startTime) / ENTER_DURATION)
    window.scrollTo(0, start + (max - start) * easeInOutCubic(t))
    if (t < 1) enterFrame = requestAnimationFrame(step)
    else enterFrame = 0
  }
  enterFrame = requestAnimationFrame(step)
}

function openCasino(id: string) {
  if (id !== 'right') return
  gameOpen.value = true
  nextTick(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    casino.value?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
  })
}

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  // Une intervention manuelle interrompt l'animation automatique.
  window.addEventListener('wheel', cancelEnterAnimation, { passive: true })
  window.addEventListener('touchstart', cancelEnterAnimation, { passive: true })
  update()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  window.removeEventListener('wheel', cancelEnterAnimation)
  window.removeEventListener('touchstart', cancelEnterAnimation)
  if (frame) cancelAnimationFrame(frame)
  cancelEnterAnimation()
  if (lockTimer) clearTimeout(lockTimer)
})
</script>

<template>
  <main class="experience">
    <div
      class="experience__stage"
      :style="{ '--p': progress, '--veil': veil }"
    >
      <div class="scene-layer scene-layer--exterior" :inert="entered">
        <MuseumExterior @enter="enterMuseum" />
      </div>

      <div class="scene-layer scene-layer--hall" :inert="!entered">
        <MuseumHall />
      </div>

      <div class="experience__veil" aria-hidden="true"></div>
    </div>

    <LegalNotices />
  </main>
</template>
