<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SlotSymbol from './SlotSymbol.vue'

interface GameResult {
  outcome: 'win' | 'lose'
  delta: number
}

export interface SlotsResult extends GameResult {
  detail: string
}

const props = defineProps<{ balance: number }>()
const emit = defineEmits<{
  spin: []
  result: [result: SlotsResult]
}>()

type SymbolId = 'roi' | 'dame' | 'valet' | 'banane' | 'cerise' | 'citron' | 'sept'

/* Rareté par poids (sur 20 par rouleau) et gain pour trois symboles
   identiques (remboursement total de la mise, points fictifs). */
const SYMBOLS: { id: SymbolId; label: string; weight: number; triple: number }[] = [
  { id: 'sept', label: 'Sept', weight: 1, triple: 20 },
  { id: 'roi', label: 'Roi', weight: 1, triple: 12 },
  { id: 'dame', label: 'Dame', weight: 2, triple: 8 },
  { id: 'valet', label: 'Valet', weight: 3, triple: 6 },
  { id: 'banane', label: 'Banane', weight: 4, triple: 4 },
  { id: 'citron', label: 'Citron', weight: 4, triple: 3 },
  { id: 'cerise', label: 'Cerise', weight: 5, triple: 2.5 },
]
const PAIR_MULT = 2
const STAKES = [10, 25, 50]

const CELL = 56
const BASE_FILLERS = 20

const pool: SymbolId[] = []
for (const s of SYMBOLS) for (let i = 0; i < s.weight; i++) pool.push(s.id)

const labels = Object.fromEntries(SYMBOLS.map((s) => [s.id, s.label])) as Record<SymbolId, string>
const tripleMult = Object.fromEntries(SYMBOLS.map((s) => [s.id, s.triple])) as Record<
  SymbolId,
  number
>
const payoutRows = [...SYMBOLS].sort((a, b) => b.triple - a.triple)

function weightedPick(): SymbolId {
  return pool[Math.floor(Math.random() * pool.length)]
}

function formatMult(m: number): string {
  return `×${String(m).replace('.', ',')}`
}

/* --- État --- */
const stake = ref(50)
const isSpinning = ref(false)
const strips = ref<SymbolId[][]>([[], [], []])
const offsets = ref([0, 0, 0])
const status = ref('Tirez le levier vers le bas, puis relâchez pour la puissance.')
const lastCombo = ref<SymbolId[]>([])
const lastOutcome = ref<'win' | 'lose' | null>(null)
const wins = ref(0)
const bestMult = ref<number | null>(null)

/* Levier : glisser la boule vers le bas dose la puissance du lancer. */
const leverEl = ref<HTMLElement | null>(null)
const isDragging = ref(false)
const dragProgress = ref(0)
const DRAG_MAX = 90
const PULL_RANGE = 54
let dragStartY = 0
let pointerLaunched = false

let stopped = 0
let results: SymbolId[] = []
let rafId = 0
let fallbackTimer: ReturnType<typeof setTimeout> | undefined
let reduceMotion = false

const canSpin = computed(() => !isSpinning.value && props.balance >= stake.value)

const windowAria = computed(() => {
  if (isSpinning.value) return 'Machine à sous : les rouleaux tournent.'
  if (lastCombo.value.length)
    return `Machine à sous, rouleaux arrêtés sur : ${lastCombo.value.map((s) => labels[s]).join(', ')}.`
  return 'Machine à sous en attente.'
})

const powerLabel = computed(() => `Puissance : ${Math.round(dragProgress.value * 100)} %`)

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

onBeforeUnmount(() => {
  cancelAnimationFrame(rafId)
  clearTimeout(fallbackTimer)
})

/* Initialisation : chaque rouleau affiche trois symboles identiques. */
for (let i = 0; i < 3; i++) {
  const first = weightedPick()
  strips.value[i] = [first, first, first]
}

function buildStrip(target: SymbolId, prev: SymbolId, fillers: number): SymbolId[] {
  const middle: SymbolId[] = []
  for (let i = 0; i < fillers; i++) middle.push(weightedPick())
  let above = weightedPick()
  let below = weightedPick()
  while (above === target) above = weightedPick()
  while (below === target) below = weightedPick()
  return [prev, ...middle, above, target, below]
}

function launch(power: number) {
  if (!canSpin.value || isSpinning.value) return

  isSpinning.value = true
  stopped = 0
  lastOutcome.value = null
  emit('spin')
  status.value = 'Les rouleaux tournent…'

  /* Les tirages sont fixés ici : la puissance ne change que la course
     et la durée des rouleaux, jamais l'aléatoire des gains. */
  results = [weightedPick(), weightedPick(), weightedPick()]

  const fillers = BASE_FILLERS + Math.round(power * 12)
  const travel = 1 + fillers

  if (reduceMotion) {
    for (let i = 0; i < 3; i++) {
      strips.value[i] = buildStrip(results[i], lastCombo.value[i] ?? weightedPick(), fillers)
      offsets.value[i] = travel
    }
    lastCombo.value = [...results]
    finish()
    return
  }

  for (let i = 0; i < 3; i++) {
    strips.value[i] = buildStrip(results[i], lastCombo.value[i] ?? weightedPick(), fillers)
    offsets.value[i] = 0
  }

  /* Roulement progressif : vitesse forte au départ, décélération continue
     (ease-out cubique), léger dépassement puis rattrapage de la ligne. */
  const anims = [0, 1, 2].map((i) => ({
    start: performance.now(),
    duration: 1900 + i * 550 + power * 1500,
    travel,
    overshoot: 0.34 + Math.random() * 0.18,
    done: false,
  }))

  const frame = (now: number) => {
    const next = [...offsets.value]
    for (let i = 0; i < 3; i++) {
      const anim = anims[i]
      if (anim.done) continue
      const u = Math.min(1, (now - anim.start) / anim.duration)
      const ease = 1 - Math.pow(1 - u, 3)
      const bump = u > 0.84 ? Math.sin(((u - 0.84) / 0.16) * Math.PI) ** 2 : 0
      next[i] = anim.travel * ease + anim.overshoot * bump
      if (u >= 1) {
        next[i] = anim.travel
        anim.done = true
        stopped++
      }
    }
    offsets.value = next
    if (stopped < 3) {
      rafId = requestAnimationFrame(frame)
      return
    }
    clearTimeout(fallbackTimer)
    finish()
  }
  rafId = requestAnimationFrame(frame)

  clearTimeout(fallbackTimer)
  fallbackTimer = setTimeout(finish, 6500)
}

function finish() {
  if (!isSpinning.value) return

  const [a, b, c] = results
  lastCombo.value = [...results]

  let mult = 0
  let detail = ''

  if (a === b && b === c) {
    mult = tripleMult[a]
    detail = `${labels[a]} · ${labels[a]} · ${labels[a]}`
  } else {
    const pair = a === b ? a : a === c ? a : b === c ? b : null
    if (pair) {
      mult = PAIR_MULT
      detail = `Paire de ${labels[pair].toLowerCase()}s`
    }
  }

  const delta = Math.round(stake.value * mult) - stake.value
  const outcome: 'win' | 'lose' = delta > 0 ? 'win' : 'lose'
  lastOutcome.value = outcome
  const signed = delta >= 0 ? `+${delta}` : `−${Math.abs(delta)}`

  status.value =
    mult > 0
      ? `${detail} — ${outcome === 'win' && mult >= 12 ? 'jackpot ! ' : ''}${signed} points.`
      : `Aucune combinaison : ${signed} points.`

  if (outcome === 'win') wins.value++
  if (mult > 0 && (bestMult.value === null || mult > bestMult.value)) bestMult.value = mult

  emit('result', { outcome, delta, detail })
  isSpinning.value = false
}

/* --- Levier : glisser pour la puissance --- */
function onLeverDown(event: PointerEvent) {
  if (!canSpin.value) return
  isDragging.value = true
  pointerLaunched = false
  dragStartY = event.clientY
  leverEl.value?.setPointerCapture(event.pointerId)
}

function onLeverMove(event: PointerEvent) {
  if (!isDragging.value) return
  dragProgress.value = Math.max(0, Math.min(1, (event.clientY - dragStartY) / DRAG_MAX))
}

function onLeverUp() {
  if (!isDragging.value) return
  isDragging.value = false
  const power = dragProgress.value
  if (power >= 0.2) {
    pointerLaunched = true
    launch(power)
  }
  /* La boule remonte d'elle-même : transition « ressort » du CSS. */
  dragProgress.value = 0
}

function onLeverClick() {
  /* Clic clavier ou glissement trop court : puissance moyenne. */
  if (pointerLaunched) {
    pointerLaunched = false
    return
  }
  launch(0.55)
}
</script>

<template>
  <!-- Machine -->
  <article class="panel panel--wheel slots-panel" aria-labelledby="slots-title">
    <h3 id="slots-title" class="panel__title">Machine à sous</h3>

    <div class="slots-machine">
      <div class="slots-marquee" aria-hidden="true">
        <span v-for="n in 6" :key="'ma-' + n" class="slots-dot"></span>
        <p class="slots-marquee__title">Le Bandit Manchot</p>
        <span v-for="n in 6" :key="'mb-' + n" class="slots-dot"></span>
      </div>

      <div class="slots-window" role="img" :aria-label="windowAria">
        <div v-for="(strip, i) in strips" :key="'reel-' + i" class="reel">
          <div
            class="reel__strip"
            :style="{ transform: `translateY(-${offsets[i] * CELL}px)` }"
          >
            <div v-for="(sym, j) in strip" :key="j" class="reel__cell">
              <SlotSymbol :symbol="sym" />
            </div>
          </div>
          <span class="reel__glass" aria-hidden="true"></span>
        </div>
        <span
          class="slots-payline"
          :class="{ 'slots-payline--hit': lastOutcome === 'win' }"
          aria-hidden="true"
        ></span>
      </div>

      <p class="slots-lcd" role="status">{{ status }}</p>

      <p
        class="slots-power"
        :class="{ 'slots-power--visible': isDragging && dragProgress > 0 }"
        aria-hidden="true"
      >
        {{ powerLabel }}
      </p>

      <button
        ref="leverEl"
        class="slots-lever"
        type="button"
        :disabled="!canSpin"
        aria-label="Tirez la boule vers le bas et relâchez : plus vous glissez loin, plus les rouleaux tournent longtemps"
        @pointerdown="onLeverDown"
        @pointermove="onLeverMove"
        @pointerup="onLeverUp"
        @pointercancel="onLeverUp"
        @click="onLeverClick"
      >
        <span class="slots-lever__stick" aria-hidden="true"></span>
        <span
          class="slots-lever__ball"
          :class="{ 'slots-lever__ball--spring': !isDragging }"
          :style="{ transform: `translateY(${dragProgress * PULL_RANGE}px)` }"
          aria-hidden="true"
        ></span>
      </button>

      <div class="slots-tray" aria-hidden="true"></div>
    </div>

    <button class="btn-spin" type="button" :disabled="!canSpin" @click="launch(0.55)">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 12a9 9 0 1 1-3-6.7" />
        <path d="M21 3v6h-6" />
      </svg>
      {{ isSpinning ? 'Les rouleaux tournent…' : 'Lancer les rouleaux' }}
    </button>
  </article>

  <!-- Mises -->
  <article class="panel panel--bets" aria-labelledby="slots-bets-title">
    <h3 id="slots-bets-title" class="panel__title">Votre mise</h3>

    <div class="bet-list" role="group" aria-label="Valeur de la mise">
      <button
        v-for="value in STAKES"
        :key="value"
        class="bet"
        :class="{ 'bet--selected': stake === value }"
        type="button"
        :aria-pressed="stake === value"
        :disabled="isSpinning || balance < value"
        @click="stake = value"
      >
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
        <span class="bet__text">
          <span class="bet__label">{{ value }} points</span>
          <span class="bet__hint">par lancer</span>
        </span>
      </button>
    </div>

    <p class="muted">
      Parties gagnées : {{ wins }} · Meilleur gain :
      {{ bestMult === null ? '—' : formatMult(bestMult) }}
    </p>

    <div class="payout" role="table" aria-label="Table des gains">
      <p class="payout__label">Table des gains</p>
      <ul class="payout__list">
        <li v-for="s in payoutRows" :key="s.id" class="payout__row">
          <span class="payout__icons">
            <SlotSymbol :symbol="s.id" />
            <span>× 3</span>
          </span>
          <strong>{{ formatMult(s.triple) }}</strong>
        </li>
        <li class="payout__row">
          <span class="payout__icons"><span class="payout__pair">Deux identiques</span></span>
          <strong>{{ formatMult(PAIR_MULT) }}</strong>
        </li>
      </ul>
    </div>

    <details class="rules">
      <summary>Règles de la machine</summary>
      <ul>
        <li>Trois rouleaux, une ligne de paiement centrale.</li>
        <li>Deux symboles identiques : mise remboursée deux fois.</li>
        <li>Trois Sept : le jackpot de vingt fois la mise.</li>
        <li>Gain net = mise × gain − mise.</li>
      </ul>
    </details>
  </article>
</template>
