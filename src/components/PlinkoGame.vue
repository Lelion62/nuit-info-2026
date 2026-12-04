<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

interface GameResult {
  outcome: 'win' | 'lose'
  delta: number
}
export interface PlinkoResult extends GameResult {
  multiplier: number
}

const props = defineProps<{ balance: number }>()
const emit = defineEmits<{
  drop: [stake: number]
  result: [result: PlinkoResult]
}>()

/* --- Planche : 8 rangées de clous, 9 cases de réception --- */
const ROWS = 8
const GAP = 36
const TOP = 64
const CX = 200
const SETTLE_Y = 368
/* Gravité (unités SVG / s²) : la bille accélère réellement en descendant. */
const GRAVITY = 1900

/* Multiplicateurs = remboursement total de la mise (points fictifs) */
const MULTS = [10, 4, 1.5, 0.7, 0.3, 0.7, 1.5, 4, 10] as const
const BUCKET_FILLS = ['#D4AF6A', '#B08D57', '#6B6152', '#4A4337', '#33302B']
const BUCKET_TEXTS = ['#1C1A17', '#1C1A17', '#F7F4EC', '#F7F4EC', '#F7F4EC']
const STAKES = [10, 25, 50]

function formatMult(m: number): string {
  return `×${String(m).replace('.', ',')}`
}

interface Peg {
  x: number
  y: number
}

const pegs: Peg[] = []
for (let row = 0; row < ROWS; row++) {
  const count = row + 3
  for (let j = 0; j < count; j++) {
    pegs.push({
      x: CX + (j - (count - 1) / 2) * GAP,
      y: TOP + row * GAP,
    })
  }
}

const buckets = MULTS.map((m, k) => ({
  mult: m,
  label: formatMult(m),
  x: 38 + k * GAP + 2,
  cx: 56 + k * GAP,
  fill: BUCKET_FILLS[Math.min(k, MULTS.length - 1 - k)],
  textFill: BUCKET_TEXTS[Math.min(k, MULTS.length - 1 - k)],
}))

/* --- État --- */
const stake = ref(50)
const isDropping = ref(false)
const ball = ref({ x: CX, y: 46 })
const hitBucket = ref<number | null>(null)
const status = ref('Choisissez votre mise, puis lâchez la bille.')
const drops = ref(0)
const best = ref<number | null>(null)
let raf = 0
let settleTimer: ReturnType<typeof setTimeout> | undefined
let reduceMotion = false

const canDrop = computed(() => !isDropping.value && props.balance >= stake.value)

const boardAriaLabel = computed(() => {
  if (isDropping.value) return 'Planche de plinko : la bille rebondit sur les clous.'
  if (hitBucket.value !== null)
    return `Planche de plinko. Dernière bille : case ${formatMult(MULTS[hitBucket.value])}.`
  return 'Planche de plinko prête.'
})

onMounted(() => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  clearTimeout(settleTimer)
})

function selectStake(value: number) {
  if (isDropping.value || stake.value === value) return
  if (props.balance < value) return
  stake.value = value
  status.value = `Mise sélectionnée : ${value} points par bille.`
}

/* Temps de chute pour parcourir dy avec une vitesse initiale vy0 sous gravité. */
function fallTime(dy: number, vy0: number): number {
  return (-vy0 + Math.sqrt(Math.max(0, vy0 * vy0 + 2 * GRAVITY * dy))) / GRAVITY
}

function drop() {
  if (!canDrop.value) return

  isDropping.value = true
  hitBucket.value = null
  emit('drop', stake.value)
  status.value = 'La bille descend…'

  /* Les déviations gauche/droite (50/50 à chaque clou) sont tirées au sort
     à l'avance : l'aléatoire des gains reste équitable, la physique ne fait
     que l'animer. */
  const path: number[] = []
  let rights = 0
  for (let i = 1; i <= ROWS; i++) {
    if (Math.random() < 0.5) rights++
    path.push(200 + (2 * rights - i) * (GAP / 2))
  }
  const bucketIndex = rights

  if (reduceMotion) {
    ball.value = { x: buckets[bucketIndex].cx, y: SETTLE_Y }
    hitBucket.value = bucketIndex
    finish(bucketIndex)
    return
  }

  /* Physique segment par segment : chute accélérée, rebond amorti sur chaque
     clou, dérive horizontale en ease-out avec une légère oscillation.
     Les durées sont en secondes ; les horodatages rAF en ms — conversion
     explicite au calcul de u. */
  let y0 = 46
  let vy0 = 60
  let seg = 0
  let bounced = false
  let wob = 1.5 + Math.random() * 3
  let segStart = performance.now()
  let duration = fallTime(TOP - y0, vy0)
  ball.value = { x: CX, y: y0 }

  const frame = (now: number) => {
    /* La bille part de l'endroit où elle a frappé le clou précédent (X[seg-1])
       et rejoint sa nouvelle position après déviation (X[seg]). */
    const fromX = seg <= 1 ? CX : path[seg - 2]
    const toX = seg === 0 ? CX : seg < ROWS ? path[seg - 1] : path[ROWS - 1]
    const targetY = seg < ROWS ? TOP + seg * GAP : SETTLE_Y
    const u = Math.min(1, (now - segStart) / (duration * 1000))
    const ease = 1 - (1 - u) * (1 - u)
    const t = u * duration
    const wobble = Math.sin(u * Math.PI) * wob

    ball.value = {
      x: fromX + (toX - fromX) * ease + wobble,
      y: y0 + vy0 * t + 0.5 * GRAVITY * t * t,
    }

    if (u < 1) {
      raf = requestAnimationFrame(frame)
      return
    }

    /* Impact */
    const vyImpact = vy0 + GRAVITY * duration
    y0 = targetY

    if (seg < ROWS) {
      /* Rebond amorti sur le clou, d'intensité aléatoire : le rythme varie. */
      vy0 = -vyImpact * (0.08 + Math.random() * 0.18)
      seg++
      wob = 1.5 + Math.random() * 3
      duration = fallTime((seg < ROWS ? TOP + seg * GAP : SETTLE_Y) - y0, vy0)
      segStart = now
      raf = requestAnimationFrame(frame)
      return
    }

    if (!bounced && vyImpact > 90) {
      /* Petit rebond dans la case avant de se reposer. */
      bounced = true
      vy0 = -vyImpact * 0.26
      wob = 0
      duration = fallTime(0, vy0)
      segStart = now
      raf = requestAnimationFrame(frame)
      return
    }

    /* Repos. */
    ball.value = { x: buckets[bucketIndex].cx, y: SETTLE_Y }
    hitBucket.value = bucketIndex
    settleTimer = setTimeout(() => finish(bucketIndex), 300)
  }

  raf = requestAnimationFrame(frame)
}

function finish(bucket: number) {
  const multiplier = MULTS[bucket]
  const delta = Math.round(stake.value * multiplier) - stake.value
  const signed = delta >= 0 ? `+${delta}` : `−${Math.abs(delta)}`

  status.value = `La bille s’arrête sur ${formatMult(multiplier)} : ${signed} points.`
  drops.value++
  if (best.value === null || multiplier > best.value) best.value = multiplier

  emit('result', {
    outcome: delta > 0 ? 'win' : 'lose',
    delta,
    multiplier,
  })

  isDropping.value = false
}
</script>

<template>
  <!-- Planche -->
  <article class="panel panel--wheel" aria-labelledby="plinko-title">
    <h3 id="plinko-title" class="panel__title">Planche de plinko</h3>

    <div class="plinko-wrap">
      <svg
        class="plinko"
        viewBox="0 0 400 430"
        role="img"
        :aria-label="boardAriaLabel"
        :aria-busy="isDropping"
      >
        <rect x="8" y="8" width="384" height="414" rx="4" class="plinko__frame" />
        <circle v-for="(p, i) in pegs" :key="'peg-' + i" :cx="p.x" :cy="p.y" r="3.5" class="plinko__peg" />

        <g v-for="(b, i) in buckets" :key="'bucket-' + i">
          <rect
            :x="b.x"
            y="356"
            width="32"
            height="44"
            rx="3"
            :fill="b.fill"
            :class="{ 'plinko__bucket--hit': hitBucket === i }"
          />
          <text
            :x="b.cx"
            y="382"
            :fill="b.textFill"
            text-anchor="middle"
            class="plinko__bucket-label"
          >
            {{ b.label }}
          </text>
        </g>

        <g class="plinko-ball" :style="{ transform: `translate(${ball.x}px, ${ball.y}px)` }">
          <circle r="8" fill="#D4AF6A" stroke="#1C1A17" stroke-width="1.5" />
        </g>
      </svg>
    </div>

    <p class="casino__status" role="status">{{ status }}</p>

    <button class="btn-spin" type="button" :disabled="!canDrop" @click="drop">
      <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 3v14" />
        <path d="M6 11l6 6 6-6" />
      </svg>
      {{ isDropping ? 'La bille descend…' : 'Lâcher la bille' }}
    </button>
  </article>

  <!-- Mises -->
  <article class="panel panel--bets" aria-labelledby="plinko-bets-title">
    <h3 id="plinko-bets-title" class="panel__title">Votre mise</h3>

    <div class="bet-list" role="group" aria-label="Valeur de la mise">
      <button
        v-for="value in STAKES"
        :key="value"
        class="bet"
        :class="{ 'bet--selected': stake === value }"
        type="button"
        :aria-pressed="stake === value"
        :disabled="isDropping || balance < value"
        @click="selectStake(value)"
      >
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="3.5" />
        </svg>
        <span class="bet__text">
          <span class="bet__label">{{ value }} points</span>
          <span class="bet__hint">par bille</span>
        </span>
      </button>
    </div>

    <p class="muted">
      Lancers : {{ drops }} · Meilleur multiplicateur :
      {{ best === null ? '—' : formatMult(best) }}
    </p>

    <details class="rules">
      <summary>Règles du plinko</summary>
      <ul>
        <li>La bille dévie à gauche ou à droite à chaque rangée de clous.</li>
        <li>Les cases des bords paient plus que celles du centre.</li>
        <li>Le multiplicateur rembourse la mise : gain net = mise × multiplicateur − mise.</li>
      </ul>
    </details>
  </article>
</template>
