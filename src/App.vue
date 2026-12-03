<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import MuseumExterior from './components/MuseumExterior.vue'
import MuseumHall from './components/MuseumHall.vue'

const hall = ref<HTMLElement | null>(null)
const entered = ref(false)
let observer: IntersectionObserver | undefined

function scrollToHall() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  hall.value?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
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
      <MuseumHall />
    </section>
  </main>
</template>
