<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import MuseumExterior from './components/MuseumExterior.vue'
import MuseumHall from './components/MuseumHall.vue'
import Game from './components/Game.vue'

const hall = ref<HTMLElement | null>(null)
const entered = ref(false)
const casino = ref<HTMLElement | null>(null)
const gameOpen = ref(false)
let observer: IntersectionObserver | undefined

function scrollToHall() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  hall.value?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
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
  observer = new IntersectionObserver(
    ([entry]) => {
      entered.value = entry.isIntersecting
    },
    { threshold: 0.25 },
  )
  if (hall.value) observer.observe(hall.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <main>
    <MuseumExterior @enter="scrollToHall" />

    <section
      id="hall"
      ref="hall"
      class="hall-section"
      :class="{ 'is-entered': entered }"
      aria-labelledby="hall-title"
    >
      <MuseumHall @select="openCasino" />
    </section>

    <section v-if="gameOpen" id="casino" ref="casino">
      <Game />
    </section>
  </main>
</template>
