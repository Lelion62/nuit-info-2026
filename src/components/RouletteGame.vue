<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

type CaseType = 'gain' | 'perte' | 'mult'
type BetId = CaseType

interface CaseDef {
  key: string
  text: string
  value: number
  type: CaseType
  fill: string
  textFill: string
}
interface WheelSeg extends CaseDef {
  path: string
  lx: number
  ly: number
  angle: number
}
interface BetDef {
  id: BetId
  label: string
  hint: string
}
export interface GameResult {
  outcome: 'win' | 'lose'
  delta: number
}

const props = defineProps<{ balance: number }>()
const emit = defineEmits<{
  'bet-placed': [id: BetId]
  'spin-start': []
  result: [result: GameResult]
}>()

const STAKE = 50
const CX = 200
const CY = 200
const R = 170
const SEG = 10
const ANGLE = 360 / SEG

/* --- Cases de la roue (points fictifs uniquement) --- */
const CASES = {
  gain10: { key: 'gain10', text: '+10', value: 10, type: 'gain', fill: '#D4AF6A', textFill: '#1C1A17' },
  gain30: { key: 'gain30', text: '+30', value: 30, type: 'gain', fill: '#B08D57', textFill: '#1C1A17' },
  mult: { key: 'mult', text: '×2', value: 0, type: 'mult', fill: '#FFFDF8', textFill: '#1C1A17' },
  perte15: { key: 'perte15', text: '−15', value: -15, type: 'perte', fill: '#6E2A3A', textFill: '#F7F4EC' },
  perte50: { key: 'perte50', text: '−50', value: -50, type: 'perte', fill: '#4A1B26', textFill: '#F7F4EC' },
} satisfies Record<string, CaseDef>

/* Chaque case apparaît deux fois : roue à 10 segments équilibrée */
const ORDER: Array<keyof typeof CASES> = [
  'gain10',
  'perte15',
  'gain30',
  'perte50',
  'mult',
  'perte15',
  'gain10',
  'perte50',
  'gain30',
  'mult',
]

function polar(radius: number, deg: number) {
  const a = (deg * Math.PI) / 180
  return { x: CX + radius * Math.sin(a), y: CY - radius * Math.cos(a) }
}

const segments: WheelSeg[] = ORDER.map((key, i) => {
  const c = CASES[key]
  const a1 = i * ANGLE
  const a2 = (i + 1) * ANGLE
  const p1 = polar(R, a1)
  const p2 = polar(R, a2)
  const mid = polar(126, a1 + ANGLE / 2)
  return {
    ...c,
    path: `M ${CX} ${CY} L ${p1.x.toFixed(2)} ${p1.y.toFixed(2)} A ${R} ${R} 0 0 1 ${p2.x.toFixed(2)} ${p2.y.toFixed(2)} Z`,
    lx: mid.x,
    ly: mid.y,
    angle: a1 + ANGLE / 2,
  }
})

const wheelPegs = Array.from({ length: SEG }, (_, i) => polar(178, i * ANGLE))

const bets: BetDef[] = [
  { id: 'gain', label: 'Gain', hint: 'Cases +10 / +30' },
  { id: 'perte', label: 'Perte', hint: 'Cases −15 / −50' },
  { id: 'mult', label: '×2', hint: 'Case rare' },
]

/* --- État du jeu --- */
const betCategory = ref<BetId | null>(null)
const isSpinning = ref(false)
const rotation = ref(0)
const status = ref('Choisissez une catégorie, puis lancez la roue.')
const lastResultText = ref('')
let endTimer: ReturnType<typeof setTimeout> | undefined
let pendingTarget = -1

const canBet = computed(() => !isSpinning.value && props.balance >= STAKE)
const canSpin = computed(() => canBet.value && betCategory.value !== null)

/* Rotation composée autour du centre (200, 200) : indépendante du
   transform-origin, que les navigateurs résoluent différemment sur
   les groupes SVG. */
const rotorStyle = computed(() => ({
  transform: `translate(200px, 200px) rotate(${rotation.value}deg) translate(-200px, -200px)`,
  transition: 'transform 4s cubic-bezier(0.22, 0.61, 0.36, 1)',
}))

const wheelAriaLabel = computed(() => {
  if (isSpinning.value) return 'Roue de roulette fictive en cours de rotation.'
  if (lastResultText.value) return `Roue de roulette fictive arrêtée sur la case ${lastResultText.value}.`
  return 'Roue de roulette fictive prête.'
})

function selectBet(id: BetId) {
  if (!canBet.value || betCategory.value === id) return
  betCategory.value = id
  emit('bet-placed', id)
  status.value = `Catégorie choisie : ${bets.find((b) => b.id === id)?.label}. Lancez la roue.`
}

function spin() {
  if (!canSpin.value) return

  const target = Math.floor(Math.random() * SEG)
  const jitter = Math.random() * (ANGLE - 16) - (ANGLE / 2 - 8)
  const targetMod = ((360 - (target * ANGLE + ANGLE / 2 + jitter)) % 360 + 360) % 360
  const currentMod = ((rotation.value % 360) + 360) % 360
  let delta = targetMod - currentMod
  if (delta <= 0) delta += 360
  rotation.value += (4 + Math.floor(Math.random() * 2)) * 360 + delta

  pendingTarget = target
  isSpinning.value = true
  emit('spin-start')
  status.value = 'La roue tourne…'

  clearTimeout(endTimer)
  endTimer = setTimeout(finishSpin, 4600)
}

function onSpinEnd() {
  if (!isSpinning.value) return
  clearTimeout(endTimer)
  finishSpin()
}

function finishSpin() {
  if (!isSpinning.value || pendingTarget < 0) return
  isSpinning.value = false

  const seg = segments[pendingTarget]
  pendingTarget = -1
  lastResultText.value = seg.text

  if (seg.type === betCategory.value) {
    const gain = seg.type === 'mult' ? 150 : Math.abs(seg.value) * 2
    status.value = `La roue s’arrête sur « ${seg.text} » — gagné ! +${gain} points.`
    emit('result', { outcome: 'win', delta: gain })
  } else {
    status.value = `La roue s’arrête sur « ${seg.text} » — perdu. −${STAKE} points.`
    emit('result', { outcome: 'lose', delta: -STAKE })
  }
}

onBeforeUnmount(() => clearTimeout(endTimer))
</script>

<template>
  <!-- Roue -->
  <article class="panel panel--wheel" aria-labelledby="wheel-title">
    <h3 id="wheel-title" class="panel__title">Table de jeu</h3>

    <div class="wheel-wrap">
      <span class="wheel-pointer" aria-hidden="true"></span>
      <svg
        class="wheel"
        viewBox="0 0 400 400"
        role="img"
        :aria-label="wheelAriaLabel"
        :aria-busy="isSpinning"
        @transitionend="onSpinEnd"
      >
        <g class="wheel__rotor" :style="rotorStyle">
          <circle cx="200" cy="200" r="186" class="wheel__outer" />
          <circle cx="200" cy="200" r="178" class="wheel__inner-ring" />
          <path
            v-for="(s, i) in segments"
            :key="s.key + '-' + i"
            class="wheel__seg"
            :d="s.path"
            :fill="s.fill"
          />
          <circle
            v-for="(p, i) in wheelPegs"
            :key="'peg-' + i"
            :cx="p.x"
            :cy="p.y"
            r="3"
            class="wheel__peg"
          />
          <text
            v-for="(s, i) in segments"
            :key="'lbl-' + i"
            class="wheel__label"
            :x="s.lx"
            :y="s.ly"
            :fill="s.textFill"
            :transform="`rotate(${s.angle} ${s.lx} ${s.ly})`"
            text-anchor="middle"
            dominant-baseline="middle"
          >
            {{ s.text }}
          </text>
          <circle cx="200" cy="200" r="36" class="wheel__hub" />
          <circle cx="200" cy="200" r="5" class="wheel__hub-dot" />
        </g>
      </svg>
    </div>

    <p class="casino__status" role="status">{{ status }}</p>

    <button class="btn-spin" type="button" :disabled="!canSpin" @click="spin">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 12a9 9 0 1 1-3-6.7" />
        <path d="M21 3v6h-6" />
      </svg>
      {{ isSpinning ? 'La roue tourne…' : 'Lancer la roue' }}
    </button>
  </article>

  <!-- Mises -->
  <article class="panel panel--bets" aria-labelledby="bets-title">
    <h3 id="bets-title" class="panel__title">Votre mise</h3>

    <div class="bet-list" role="group" aria-label="Catégories de pari">
      <button
        v-for="b in bets"
        :key="b.id"
        class="bet"
        :class="{ 'bet--selected': betCategory === b.id }"
        type="button"
        :aria-pressed="betCategory === b.id"
        :disabled="!canBet"
        @click="selectBet(b.id)"
      >
        <svg v-if="b.id === 'gain'" class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M14 7h7v7" />
        </svg>
        <svg v-else-if="b.id === 'perte'" class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 7l6 6 4-4 8 8" />
          <path d="M14 17h7v-7" />
        </svg>
        <svg v-else class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M9 9l6 6M15 9l-6 6" />
        </svg>
        <span class="bet__text">
          <span class="bet__label">{{ b.label }}</span>
          <span class="bet__hint">{{ b.hint }}</span>
        </span>
      </button>
    </div>

    <p class="muted">Mise fixe : {{ STAKE }} points par tour.</p>

    <details class="rules">
      <summary>Règles du salon</summary>
      <ul>
        <li>Gagnez si la roue s’arrête sur la catégorie pariée.</li>
        <li>Gain ou Perte : gain de |valeur| × 2.</li>
        <li>×2 : gain fixe de 150 points.</li>
        <li>Perdu : la mise de {{ STAKE }} points est encaissée par la maison.</li>
      </ul>
    </details>
  </article>
</template>
