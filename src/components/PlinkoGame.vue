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
const STAKES = [10, 25, 50]

/* Multiplicateurs = remboursement total de la mise (points fictifs) */
const MULTS = [10, 4, 1.5, 0.7, 0.3, 0.7, 1.5, 4, 10] as const
const BUCKET_FILLS = ['#D4AF6A', '#B08D57', '#6B6152', '#4A4337', '#33302B']
const BUCKET_TEXTS = ['#1C1A17', '#1C1A17', '#F7F4EC', '#F7F4EC', '#F7F4EC']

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

/* ============================================================
   Physique 2D de la bille — timestep fixe, sous-pas, CCD.
   La trajectoire résulte uniquement des lois du mouvement :
   gravité, collisions balayées contre les clous (réflexion
   selon la normale d'impact), restitution, frottements
   tangentiels et traînée de l'air. Le hasard n'intervient que
   dans les conditions initiales du lâcher, jamais dans les
   rebonds.
   ============================================================ */
const GRAVITY = 850 // u/s² — accélération progressive naturelle
const BALL_R = 8
const PEG_R = 3.5
const REST_PEG = 0.55 // restitution normale clou (perte d'énergie au choc)
const MU_PEG = 0.985 // conservation tangentielle (inertie du mouvement)
const REST_WALL = 0.5
const MU_WALL = 0.9
const REST_FLOOR = 0.35
const MU_FLOOR = 0.75
const AIR_DRAG = 0.12 // traînée de l'air, par seconde
const DT = 1 / 240 // pas de simulation fixe (s)
const MAX_FRAME_DT = 0.05
const MAX_SUBSTEPS = 24
const WALL_L = 24 + BALL_R
const WALL_R = 376 - BALL_R
const BUCKET_TOP = 344
const BUCKET_REST_Y = 368
const DROP_Y = 40
const MAX_SIM = 9 // garde-fou (secondes de simulation)

/* --- État --- */
const stake = ref(50)
const isDropping = ref(false)
const ball = ref({ x: CX, y: DROP_Y })
const hitBucket = ref<number | null>(null)
const status = ref('Choisissez votre mise, puis lâchez la bille.')
const drops = ref(0)
const best = ref<number | null>(null)

let px = CX
let py = DROP_Y
let pvx = 0
let pvy = 0
let simTime = 0
let bucketIndex: number | null = null
let settled = false
let acc = 0
let last = 0
let rafId = 0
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
  cancelAnimationFrame(rafId)
  clearTimeout(settleTimer)
})

function selectStake(value: number) {
  if (isDropping.value || stake.value === value) return
  if (props.balance < value) return
  stake.value = value
  status.value = `Mise sélectionnée : ${value} points par bille.`
}

/* Réflexion : la composante normale est renvoyée amortie (restitution),
   la composante tangentielle conserve l'inertie (frottement). */
function bounce(nx: number, ny: number, e: number, mu: number) {
  const vn = pvx * nx + pvy * ny
  if (vn >= 0) return // la bille s'éloigne déjà de la surface
  const vtx = pvx - vn * nx
  const vty = pvy - vn * ny
  pvx = vtx * mu - vn * e * nx
  pvy = vty * mu - vn * e * ny
}

function stepPhysics(dt: number) {
  simTime += dt

  // Traînée de l'air puis gravité : accélération progressive.
  const drag = Math.max(0, 1 - AIR_DRAG * dt)
  pvx *= drag
  pvy = pvy * drag + GRAVITY * dt

  // Déplacement balayé : on résout le premier impact sur [P, P + V·dt].
  let remaining = dt
  let guard = 0
  while (remaining > 1e-6 && guard++ < 8) {
    let bestT = remaining
    let bestNx = 0
    let bestNy = 0
    let hit = false

    for (const peg of pegs) {
      const dy = peg.y - py
      if (dy < -60 || dy > 60) continue
      const dx = peg.x - px
      const rSum = BALL_R + PEG_R
      const c0 = dx * dx + dy * dy - rSum * rSum
      if (c0 < 0) {
        // Chevauchement résiduel : dépénétration le long de la normale.
        const d = Math.hypot(dx, dy) || 1
        const nx = -dx / d
        const ny = -dy / d
        px = peg.x + nx * (rSum + 0.05)
        py = peg.y + ny * (rSum + 0.05)
        bounce(nx, ny, REST_PEG, MU_PEG)
        continue
      }
      const a = pvx * pvx + pvy * pvy
      if (a < 1e-8) continue
      const b = 2 * (dx * pvx + dy * pvy)
      const disc = b * b - 4 * a * c0
      if (disc < 0) continue
      const t = (-b - Math.sqrt(disc)) / (2 * a)
      if (t < 0 || t > bestT) continue
      // Normale au point d'impact (géométrie exacte du contact).
      const ix = px + pvx * t - peg.x
      const iy = py + pvy * t - peg.y
      const il = Math.hypot(ix, iy) || 1
      bestT = t
      bestNx = ix / il
      bestNy = iy / il
      hit = true
    }

    if (hit) {
      // Avancer exactement jusqu'au contact, puis répondre.
      px += pvx * bestT
      py += pvy * bestT
      remaining -= bestT
      bounce(bestNx, bestNy, REST_PEG, MU_PEG)
      // Micro-dépénétration pour éviter le collage au clou.
      px += bestNx * 0.05
      py += bestNy * 0.05
    } else {
      px += pvx * remaining
      py += pvy * remaining
      remaining = 0
    }

    // Parois du cadre.
    if (px < WALL_L) {
      px = WALL_L
      pvx = Math.abs(pvx) * REST_WALL
      bounce(1, 0, REST_WALL, MU_WALL)
    } else if (px > WALL_R) {
      px = WALL_R
      pvx = -Math.abs(pvx) * REST_WALL
      bounce(-1, 0, REST_WALL, MU_WALL)
    }

    // Entrée dans une case : la plus proche du point de passage.
    if (bucketIndex === null && py >= BUCKET_TOP) {
      bucketIndex = Math.max(0, Math.min(8, Math.round((px - 56) / GAP)))
    }

    if (bucketIndex !== null) {
      const left = 41 + bucketIndex * GAP
      const right = 63 + bucketIndex * GAP
      if (px < left) {
        px = left
        bounce(1, 0, REST_WALL, MU_WALL)
      } else if (px > right) {
        px = right
        bounce(-1, 0, REST_WALL, MU_WALL)
      }
      if (py < BUCKET_TOP - BALL_R) {
        py = BUCKET_TOP - BALL_R
        pvy = Math.abs(pvy) * 0.3
      }
      if (py > BUCKET_REST_Y) {
        py = BUCKET_REST_Y
        pvx *= MU_FLOOR
        if (Math.abs(pvy) < 45) {
          pvx = 0
          pvy = 0
          settled = true
        } else {
          pvy = -pvy * REST_FLOOR
          bounce(0, -1, REST_FLOOR, MU_FLOOR)
        }
      }
    }
  }
}

function resolveIntoNearestBucket() {
  const k = Math.max(0, Math.min(8, Math.round((px - 56) / GAP)))
  px = buckets[k].cx
  py = BUCKET_REST_Y
  pvx = 0
  pvy = 0
  bucketIndex = k
  settled = true
}

function drop() {
  if (!canDrop.value) return

  isDropping.value = true
  hitBucket.value = null
  emit('drop', stake.value)
  status.value = 'La bille descend…'

  /* Conditions initiales : seules variables du système — comme une main
     qui lâche la bille un peu différemment à chaque fois. Tout le reste
     de la trajectoire est déterminé par la physique. */
  px = CX + (Math.random() * 2 - 1) * 9
  py = DROP_Y
  pvx = (Math.random() * 2 - 1) * 35
  pvy = 0
  simTime = 0
  bucketIndex = null
  settled = false
  acc = 0
  ball.value = { x: px, y: py }

  if (reduceMotion) {
    while (!settled && simTime < MAX_SIM) stepPhysics(DT)
    if (!settled) resolveIntoNearestBucket()
    ball.value = { x: px, y: py }
    hitBucket.value = bucketIndex
    settleTimer = setTimeout(() => finish(bucketIndex ?? 0), 200)
    return
  }

  last = performance.now()
  rafId = requestAnimationFrame(frame)
}

function frame(now: number) {
  const frameDt = Math.min(MAX_FRAME_DT, (now - last) / 1000)
  last = now
  acc += frameDt

  let substeps = 0
  while (acc >= DT && substeps < MAX_SUBSTEPS && !settled) {
    stepPhysics(DT)
    acc -= DT
    substeps++
  }
  if (substeps === MAX_SUBSTEPS) acc = 0 // évite l'emballement après un onglet figé

  ball.value = { x: px, y: py }

  if (settled) {
    hitBucket.value = bucketIndex
    settleTimer = setTimeout(() => finish(bucketIndex ?? 0), 250)
    return
  }

  if (simTime >= MAX_SIM) {
    resolveIntoNearestBucket()
    ball.value = { x: px, y: py }
    hitBucket.value = bucketIndex
    settleTimer = setTimeout(() => finish(bucketIndex ?? 0), 250)
    return
  }

  rafId = requestAnimationFrame(frame)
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
        <li>Chaque impact sur un clou renvoie la bille selon son angle d’arrivée.</li>
        <li>Les rebonds obéissent à la physique : rien n’est précalculé.</li>
        <li>Les cases des bords paient plus que celles du centre.</li>
        <li>Le multiplicateur rembourse la mise : gain net = mise × multiplicateur − mise.</li>
      </ul>
    </details>
  </article>
</template>
