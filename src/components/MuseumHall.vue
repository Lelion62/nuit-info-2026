<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import MuseumHallArt from './scenes/MuseumHallArt.vue'

const emit = defineEmits<{ select: [id: string] }>()

const paths = [
  { id: 'ground', label: 'Rez-de-chaussée', position: 'ground' },
  { id: 'left', label: 'Escalier de gauche', position: 'left' },
  { id: 'right', label: 'Escalier de droite', position: 'right' },
] as const

const message = ref('')
let timer: ReturnType<typeof setTimeout> | undefined

function choosePath(path: { id: string; label: string }) {
  if (path.id === 'right') {
    message.value = ''
    emit('select', path.id)
    return
  }
  message.value = `${path.label} : bientôt disponible.`
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    message.value = ''
  }, 4000)
}

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})
</script>

<template>
  <div class="hall">
    <MuseumHallArt />
    <div class="scene__veil scene__veil--soft" aria-hidden="true"></div>

    <div class="scene__copy scene__copy--hall">
      <p class="eyebrow">Hall principal</p>
      <h2 id="hall-title">Choisissez votre chemin</h2>
    </div>

    <button
      v-for="path in paths"
      :key="path.id"
      class="path"
      :class="`path--${path.position}`"
      type="button"
      @click="choosePath(path)"
    >
      <span class="path__label">{{ path.label }}</span>
    </button>

    <p class="hall__message" role="status" aria-live="polite">{{ message }}</p>
  </div>
</template>
