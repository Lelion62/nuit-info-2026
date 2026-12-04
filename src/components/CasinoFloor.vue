<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

// Salle des machines : une scène immersive à part entière, comme le hall.
// Les zones de clic sont des tracés dans le même repère SVG que la scène
// (pattern des portes de l'entrée) : le hit-test natif ne peut pas dévier.
const props = defineProps<{ gameOpen: boolean; focusMachine: string | null }>()
const emit = defineEmits<{ select: [id: string]; close: [] }>()

const overlay = ref<HTMLElement | null>(null)

type MachineId = 'roulette' | 'plinko' | 'slots'

type Machine = {
  id: MachineId
  label: string
  hint: string
  hit: string // zone de clic : rect aligné sur la borne dans le repère 1600×900
}

// Trois bornes jouables, alignées sur les jeux du salon (roulette au centre :
// le zoom d'entrée converge vers elle).
const machines: Machine[] = [
  {
    id: 'plinko',
    label: 'Le Plinko du Musée — jouer',
    hint: 'Lâchez la bille : la gravité fait le reste.',
    hit: 'M190 300 H500 V720 H190 Z',
  },
  {
    id: 'roulette',
    label: 'La Roulette du Musée — jouer',
    hint: 'Choisissez Gain, Perte ou ×2, puis lancez la roue.',
    hit: 'M670 300 H980 V720 H670 Z',
  },
  {
    id: 'slots',
    label: 'La Machine à sous — jouer',
    hint: 'Tirez le levier, alignez les symboles.',
    hit: 'M1150 300 H1460 V720 H1150 Z',
  },
]

const status = ref('')
let statusTimer: ReturnType<typeof setTimeout> | undefined

function announce(text: string) {
  status.value = text
  clearTimeout(statusTimer)
  statusTimer = setTimeout(() => (status.value = ''), 4000)
}

function activate(machine: Machine) {
  // On prévient immédiatement le parent : c'est lui qui pilote le zoom
  // vers la borne puis l'ouverture du jeu correspondant.
  emit('select', machine.id)
}

function onMachineKeydown(event: KeyboardEvent, machine: Machine) {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    activate(machine)
  }
}

// Quand le jeu se referme, on revient à la salle : la caméra recule et le
// focus retourne sur la borne de la roulette.
watch(
  () => props.gameOpen,
  (open, previous) => {
    if (previous && !open) {
      nextTick(() => {
        overlay.value
          ?.querySelector<SVGPathElement>('.floor-hit--roulette')
          ?.focus({ preventScroll: true })
      })
    }
  },
)

function onKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || !overlay.value) return
  event.preventDefault()
  emit('close')
}

// Piège de focus : maintient la tabulation dans la salle (SVG et HTML).
function trapFocus(event: KeyboardEvent) {
  if (event.key !== 'Tab' || !overlay.value) return

  const focusables = Array.from(
    overlay.value.querySelectorAll<HTMLElement | SVGElement>('[role="button"], button'),
  ).filter((element) => element.getClientRects().length > 0)

  if (!focusables.length) return

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement

  if (event.shiftKey && (active === first || !overlay.value.contains(active))) {
    event.preventDefault()
    ;(last as HTMLElement).focus()
  } else if (!event.shiftKey && (active === last || !overlay.value.contains(active))) {
    event.preventDefault()
    ;(first as HTMLElement).focus()
  }
}

onMounted(() => overlay.value?.focus({ preventScroll: true }))

onBeforeUnmount(() => {
  clearTimeout(statusTimer)
})
</script>

<template>
  <Teleport to="body">
    <div
      ref="overlay"
      class="floor"
      :class="{ 'is-entering': props.focusMachine === 'roulette' }"
      role="dialog"
      aria-modal="true"
      aria-labelledby="floor-title"
      tabindex="-1"
      @keydown.escape.prevent="emit('close')"
      @keydown="trapFocus"
    >
      <header class="floor__header">
        <p class="eyebrow">Salle des machines — The Red Corp</p>
        <h2 id="floor-title">Choisissez votre machine</h2>
      </header>

      <svg
        class="floor-art"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-labelledby="floor-art-title"
      >
        <title id="floor-art-title">
          Salle des machines du casino : trois bornes de jeu sous des lustres dorés
        </title>

        <defs>
          <linearGradient id="floor-wall" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2A251E" />
            <stop offset="100%" stop-color="#14110D" />
          </linearGradient>
          <linearGradient id="floor-machine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3A342B" />
            <stop offset="55%" stop-color="#241F19" />
            <stop offset="100%" stop-color="#17140F" />
          </linearGradient>
          <linearGradient id="floor-carpet" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4A1B26" />
            <stop offset="100%" stop-color="#2A1017" />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#floor-wall)" />

        <!-- Moulures et néons discrets -->
        <rect x="0" y="90" width="1600" height="6" fill="#B08D57" opacity="0.35" />
        <rect x="0" y="96" width="1600" height="22" fill="#1C1A17" />
        <ellipse cx="800" cy="120" rx="520" ry="60" fill="#D4AF6A" opacity="0.06" />

        <!-- Tapis bordeaux et damier -->
        <rect x="0" y="640" width="1600" height="260" fill="url(#floor-carpet)" />
        <g fill="#D4AF6A" opacity="0.08">
          <rect v-for="n in 10" :key="`tile-${n}`" :x="(n - 1) * 160" y="640" width="80" height="260" />
        </g>
        <line x1="0" y1="640" x2="1600" y2="640" stroke="#B08D57" stroke-width="2" opacity="0.5" />

        <!-- Bornes de jeu -->
        <g v-for="(machine, index) in machines" :key="machine.id" class="floor__machine">
          <rect :x="220 + index * 480" y="330" width="240" height="380" rx="12" fill="url(#floor-machine)" stroke="#B08D57" stroke-width="2" />
          <rect :x="244 + index * 480" y="360" width="192" height="150" rx="6" fill="#0E0C0A" stroke="#B08D57" stroke-width="1.5" />
          <!-- Écran de la roulette : roue segmentée -->
          <g v-if="machine.id === 'roulette'">
            <ellipse :cx="340 + index * 480" cy="435" rx="70" ry="44" fill="#1C1A17" stroke="#D4AF6A" stroke-width="2" />
            <circle :cx="340 + index * 480" cy="435" r="30" fill="#1C1A17" stroke="#D4AF6A" stroke-width="2" />
            <circle :cx="340 + index * 480" cy="435" r="5" fill="#D4AF6A" />
            <path
              v-for="n in 8"
              :key="`spoke-${n}`"
              :d="`M ${340 + index * 480} 435 L ${340 + index * 480 + 62 * Math.cos((n * 45 * Math.PI) / 180)} ${435 + 62 * Math.sin((n * 45 * Math.PI) / 180)}`"
              stroke="#B08D57"
              stroke-width="1.5"
              opacity="0.7"
            />
          </g>
          <!-- Écran du plinko : rangées de clous et bille -->
          <g v-else-if="machine.id === 'plinko'">
            <template v-for="row in 3" :key="`peg-row-${row}`">
              <circle
                v-for="peg in row + 2"
                :key="peg"
                :cx="340 + index * 480 - (row + 1) * 24 + peg * 24"
                :cy="386 + row * 24"
                r="3"
                fill="#B08D57"
              />
            </template>
            <circle :cx="340 + index * 480" cy="376" r="6" fill="#D4AF6A" />
          </g>
          <!-- Écran de la machine à sous : trois rouleaux -->
          <g v-else>
            <rect v-for="reel in 3" :key="`reel-${reel}`" :x="252 + index * 480 + reel * 56 - 48" y="390" width="40" height="90" rx="4" fill="#1C1A17" stroke="#B08D57" stroke-width="1.5" />
            <circle :cx="252 + index * 480 + 56 - 28" cy="420" r="5" fill="#D4AF6A" />
            <circle :cx="252 + index * 480 + 56" cy="435" r="5" fill="#6E2A3A" />
            <circle :cx="252 + index * 480 + 84" cy="450" r="5" fill="#D4AF6A" />
          </g>
          <rect :x="260 + index * 480" y="530" width="160" height="26" rx="4" fill="#191511" stroke="#B08D57" stroke-width="1" />
          <circle :cx="300 + index * 480" cy="596" r="10" fill="#6E2A3A" stroke="#D4AF6A" stroke-width="1.5" />
          <circle :cx="340 + index * 480" cy="596" r="10" fill="#B08D57" stroke="#D4AF6A" stroke-width="1.5" />
          <circle :cx="380 + index * 480" cy="596" r="10" fill="#D4AF6A" stroke="#B08D57" stroke-width="1.5" />
          <ellipse :cx="340 + index * 480" cy="740" rx="150" ry="18" fill="#000" opacity="0.4" />
        </g>

        <!-- Paillettes de lumière ambiantes -->
        <g fill="#F0D9A6" opacity="0.35">
          <circle cx="240" cy="150" r="2" />
          <circle cx="820" cy="105" r="1.5" />
          <circle cx="1380" cy="160" r="2" />
        </g>
      </svg>

      <!-- Zones de clic dans le même repère SVG que la scène : le clic natif
           ne peut pas dévier, quelles que soient les transformations. -->
      <svg
        class="floor-hits"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        aria-label="Bornes de la salle des machines"
      >
        <path
          v-for="machine in machines"
          :key="machine.id"
          class="floor-hit"
          :class="'floor-hit--' + machine.id"
          :d="machine.hit"
          role="button"
          tabindex="0"
          :aria-label="machine.label"
          @click="activate(machine)"
          @keydown="onMachineKeydown($event, machine)"
        />
      </svg>

      <button class="floor__exit" type="button" @click="emit('close')">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="m11 18-6-6 6-6" />
        </svg>
        Retour au hall
      </button>

      <p class="floor__status" role="status" aria-live="polite">{{ status }}</p>
    </div>
  </Teleport>
</template>

<style scoped>
.floor {
  position: fixed;
  inset: 0;
  z-index: 80;
  overflow: hidden;
  background: #14120f;
}

.floor-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transition: transform 900ms cubic-bezier(0.22, 0.61, 0.36, 1);
  will-change: transform;
}

.floor__veil {
  display: none;
}

.floor__header {
  position: absolute;
  top: 12%;
  left: 50%;
  z-index: 4;
  width: min(90%, 720px);
  transform: translateX(-50%);
  text-align: center;
  pointer-events: none;
}

.floor__header .eyebrow {
  margin: 0;
  color: var(--gold);
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.floor__header h2 {
  margin: 0.18em 0 0.3em;
  font-family: var(--font-display);
  font-size: clamp(2rem, 5vw, 3.25rem);
  font-weight: 500;
  color: var(--ivory);
  letter-spacing: -0.02em;
  line-height: 1.05;
}

/* Zones de clic : mêmes règles que les portes de l'entrée. */
.floor-hits {
  position: absolute;
  inset: 0;
  z-index: 5;
  width: 100%;
  height: 100%;
}

.floor-hit {
  fill: transparent;
  stroke: transparent;
  cursor: pointer;
  transition: fill 200ms ease, stroke 200ms ease;
  outline: none;
}

.floor-hit:hover,
.floor-hit:focus-visible {
  fill: rgba(212, 175, 106, 0.16);
  stroke: var(--gold);
}

.floor-hit:focus-visible {
  stroke-width: 3;
}

.floor-hit--soon {
  cursor: not-allowed;
}

/* Zoom vers la borne choisie (la roulette, au centre) quand on la lance. */
.floor.is-entering > .floor-art {
  transform: translate(0, -24%) scale(2.6);
}

.floor.is-entering .floor-hits {
  pointer-events: none;
}

.floor__exit {
  position: absolute;
  top: 24px;
  left: 24px;
  z-index: 6;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 8px 16px;
  border: 1px solid var(--gold-deep);
  border-radius: 2px;
  background: rgba(28, 26, 23, 0.82);
  color: var(--ivory);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 200ms ease, color 200ms ease;
}

.floor__exit:hover,
.floor__exit:focus-visible {
  background: var(--gold);
  color: var(--ink);
}

.floor__exit:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 3px;
}

.icon {
  width: 24px;
  height: 24px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.floor__status {
  position: absolute;
  bottom: 5%;
  left: 50%;
  z-index: 6;
  min-height: 1.5em;
  margin: 0;
  padding: 10px 20px;
  transform: translateX(-50%);
  border: 1px solid var(--gold-deep);
  background: rgba(28, 26, 23, 0.92);
  color: var(--ivory);
  font-size: 0.9375rem;
  white-space: nowrap;
  transition: opacity 200ms ease;
}

.floor__status:empty {
  opacity: 0;
}
</style>
