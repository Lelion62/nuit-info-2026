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
    // Les clous des deux coins de la dernière rangée sont retirés :
    // avec la paroi, ils formaient un Coin en V où la bille se coinçait.
    if (row === ROWS - 1 && (j === 0 || j === count - 1)) continue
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
   Physique 2D — timestep fixe, sous-pas, collisions balayées
   (CCD). Les rebonds résultent de la normale d'impact et de la
   vitesse : jamais choisis par script. Le hasard ne vit que
   dans les conditions initiales du lâcher.
   ============================================================ */
const GRAVITY = 850 // u/s²
const BALL_R = 8
const PEG_R = 3.5
const REST_PEG = 0.4 // rebond adouci : la bille varie sans gicler aux extrêmes
const MU_PEG = 0.965 // inertie tangentielle réduite : moins d'éclatement latéral
const REST_WALL = 0.45
const MU_WALL = 0.9
const REST_FLOOR = 0.35
const MU_FLOOR = 0.75
const AIR_DRAG = 0.2 // traînée accrue : freine les grands travers
const DT = 1 / 240
const MAX_FRAME_DT = 0.05
const MAX_SUBSTEPS = 24
const WALL_L = 24 + BALL_R
const WALL_R = 376 - BALL_R
const BUCKET_TOP = 344
const BUCKET_REST_Y = 368
const DROP_Y = 40
const MAX_SIM = 9 // garde-fou (secondes de simulation par bille)
const STALL_SPEED2 = 64 // au repos : |v| < 8
const STALL_TIME = 0.6

/* --- Multi-billes --- */
const MAX_BALLS = 6
const multiBall = ref(false)
const ballCount = ref(0)
const pendingStakes = ref(0)

interface Ball {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  simTime: number
  bucketIndex: number | null
  settled: boolean
  stuckTime: number
  stake: number
}

let balls: Ball[] = []
let nextBallId = 1
const ballViews = ref<{ id: number; x: number; y: number }[]>([])

/* --- État --- */
const stake = ref(50)
const hitBucket = ref<number | null>(null)
const status = ref('Choisissez votre mise, puis lâchez la bille.')
const drops = ref(0)
const best = ref<number | null>(null)

let acc = 0
let last = 0
let rafId = 0
let loopRunning = false
let settleTimer: ReturnType<typeof setTimeout> | undefined
let reduceMotion = false

const canDrop = computed(
  () =>
    ballCount.value < (multiBall.value ? MAX_BALLS : 1) &&
    props.balance - pendingStakes.value >= stake.value,
)

const boardAriaLabel = computed(() => {
  if (ballCount.value > 0)
    return `Planche de plinko : ${ballCount.value} bille${ballCount.value > 1 ? 's' : ''} en jeu.`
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
  if (ballCount.value > 0 || stake.value === value) return
  if (props.balance - pendingStakes.value < value) return
  stake.value = value
  status.value = `Mise sélectionnée : ${value} points par bille.`
}

/* Réflexion : composante normale renvoyée amortie (restitution),
   composante tangentielle conservée (inertie). */
function bounce(b: Ball, nx: number, ny: number, e: number, mu: number) {
  const vn = b.vx * nx + b.vy * ny
  if (vn >= 0) return // la bille s'éloigne déjà de la surface
  const vtx = b.vx - vn * nx
  const vty = b.vy - vn * ny
  b.vx = vtx * mu - vn * e * nx
  b.vy = vty * mu - vn * e * ny
}

function stepPhysics(b: Ball, dt: number) {
  b.simTime += dt

  // Traînée de l'air puis gravité : accélération progressive.
  const drag = Math.max(0, 1 - AIR_DRAG * dt)
  b.vx *= drag
  b.vy = b.vy * drag + GRAVITY * dt

  // Déplacement balayé : premier impact résolu sur [P, P + V·dt].
  let remaining = dt
  let guard = 0
  while (remaining > 1e-6 && guard++ < 8) {
    let bestT = remaining
    let bestNx = 0
    let bestNy = 0
    let hit = false

    for (const peg of pegs) {
      const dy = peg.y - b.y
      if (dy < -60 || dy > 60) continue
      const dx = peg.x - b.x
      const rSum = BALL_R + PEG_R
      const c0 = dx * dx + dy * dy - rSum * rSum
      if (c0 < 0) {
        // Chevauchement résiduel : dépénétration le long de la normale.
        const d = Math.hypot(dx, dy) || 1
        const nx = -dx / d
        const ny = -dy / d
        b.x = peg.x + nx * (rSum + 0.05)
        b.y = peg.y + ny * (rSum + 0.05)
        bounce(b, nx, ny, REST_PEG, MU_PEG)
        continue
      }
      const a = b.vx * b.vx + b.vy * b.vy
      if (a < 1e-8) continue
      const bb = 2 * (dx * b.vx + dy * b.vy)
      const disc = bb * bb - 4 * a * c0
      if (disc < 0) continue
      const t = (-bb - Math.sqrt(disc)) / (2 * a)
      if (t < 0 || t > bestT) continue
      // Normale au point d'impact (géométrie exacte du contact).
      const ix = b.x + b.vx * t - peg.x
      const iy = b.y + b.vy * t - peg.y
      const il = Math.hypot(ix, iy) || 1
      bestT = t
      bestNx = ix / il
      bestNy = iy / il
      hit = true
    }

    if (hit) {
      b.x += b.vx * bestT
      b.y += b.vy * bestT
      remaining -= bestT
      bounce(b, bestNx, bestNy, REST_PEG, MU_PEG)
      // Micro-dépénétration pour éviter le collage au clou.
      b.x += bestNx * 0.05
      b.y += bestNy * 0.05
    } else {
      b.x += b.vx * remaining
      b.y += b.vy * remaining
      remaining = 0
    }

    // Parois du cadre.
    if (b.x < WALL_L) {
      b.x = WALL_L
      b.vx = Math.abs(b.vx) * REST_WALL
      bounce(b, 1, 0, REST_WALL, MU_WALL)
    } else if (b.x > WALL_R) {
      b.x = WALL_R
      b.vx = -Math.abs(b.vx) * REST_WALL
      bounce(b, -1, 0, REST_WALL, MU_WALL)
    }

    // Entrée dans une case : la plus proche du point de passage.
    if (b.bucketIndex === null && b.y >= BUCKET_TOP) {
      b.bucketIndex = Math.max(0, Math.min(8, Math.round((b.x - 56) / GAP)))
    }

    if (b.bucketIndex !== null) {
      const left = 48 + b.bucketIndex * GAP
      const right = 64 + b.bucketIndex * GAP
      if (b.x < left) {
        b.x = left
        bounce(b, 1, 0, REST_WALL, MU_WALL)
      } else if (b.x > right) {
        b.x = right
        bounce(b, -1, 0, REST_WALL, MU_WALL)
      }
      if (b.y < BUCKET_TOP - BALL_R) {
        b.y = BUCKET_TOP - BALL_R
        b.vy = Math.abs(b.vy) * 0.3
      }
      if (b.y > BUCKET_REST_Y) {
        b.y = BUCKET_REST_Y
        b.vx *= MU_FLOOR
        if (Math.abs(b.vy) < 45) {
          b.vx = 0
          b.vy = 0
          b.settled = true
        } else {
          b.vy = -b.vy * REST_FLOOR
          bounce(b, 0, -1, REST_FLOOR, MU_FLOOR)
        }
      }
    }

    // Anti-blocage : bille quasi immobile sur une pointe de clou →
    // micro-vibration de la planche vers le centre (ne choisit pas
    // de direction de jeu, ne fait que déstabiliser l'équilibre).
    const speed2 = b.vx * b.vx + b.vy * b.vy
    if (b.bucketIndex === null && speed2 < STALL_SPEED2) {
      b.stuckTime += dt
      if (b.stuckTime > STALL_TIME) {
        b.vx += b.x < CX ? 14 : -14
        b.stuckTime = 0
      }
    } else {
      b.stuckTime = 0
    }
  }
}

function resolveBall(ball: Ball) {
  if (!ball.settled) {
    // Garde-fou : simulation trop longue → résolution dans la case la plus proche.
    const k = Math.max(0, Math.min(8, Math.round((ball.x - 56) / GAP)))
    ball.x = buckets[k].cx
    ball.y = BUCKET_REST_Y
    ball.vx = 0
    ball.vy = 0
    ball.bucketIndex = k
    ball.settled = true
  }

  balls = balls.filter((b) => b.id !== ball.id)
  ballCount.value = balls.length
  pendingStakes.value = Math.max(0, pendingStakes.value - ball.stake)
  hitBucket.value = ball.bucketIndex

  const multiplier = MULTS[ball.bucketIndex ?? 0]
  const delta = Math.round(ball.stake * multiplier) - ball.stake
  const signed = delta >= 0 ? `+${delta}` : `−${Math.abs(delta)}`

  status.value = `La bille s’arrête sur ${formatMult(multiplier)} : ${signed} points.`
  drops.value++
  if (best.value === null || multiplier > best.value) best.value = multiplier

  emit('result', {
    outcome: delta > 0 ? 'win' : 'lose',
    delta,
    multiplier,
  })
}

function drop() {
  if (!canDrop.value) return

  /* Conditions initiales : seules variables du système — comme une main
     qui lâche la bille un peu différemment à chaque fois. */
  const ball: Ball = {
    id: nextBallId++,
    x: CX + (Math.random() * 2 - 1) * 9,
    y: DROP_Y,
    vx: (Math.random() * 2 - 1) * 25,
    vy: 0,
    simTime: 0,
    bucketIndex: null,
    settled: false,
    stuckTime: 0,
    stake: stake.value,
  }
  balls.push(ball)
  ballCount.value = balls.length
  pendingStakes.value += ball.stake
  emit('drop', ball.stake)
  status.value = 'La bille descend…'

  if (reduceMotion) {
    while (!ball.settled && ball.simTime < MAX_SIM) stepPhysics(ball, DT)
    resolveBall(ball)
    ballViews.value = balls.map((b) => ({ id: b.id, x: b.x, y: b.y }))
    return
  }

  ballViews.value = balls.map((b) => ({ id: b.id, x: b.x, y: b.y }))
  if (!loopRunning) {
    loopRunning = true
    last = performance.now()
    acc = 0
    rafId = requestAnimationFrame(frame)
  }
}

function frame(now: number) {
  const frameDt = Math.min(MAX_FRAME_DT, (now - last) / 1000)
  last = now
  acc += frameDt

  let substeps = 0
  while (acc >= DT && substeps < MAX_SUBSTEPS) {
    for (const ball of balls) stepPhysics(ball, DT)
    acc -= DT
    substeps++
  }
  if (substeps === MAX_SUBSTEPS) acc = 0 // évite l'emballement après un onglet figé

  for (const ball of [...balls]) {
    if (ball.settled || ball.simTime >= MAX_SIM) resolveBall(ball)
  }
  ballViews.value = balls.map((b) => ({ id: b.id, x: b.x, y: b.y }))

  if (balls.length) {
    rafId = requestAnimationFrame(frame)
  } else {
    loopRunning = false
  }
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
        :aria-busy="ballCount > 0"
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

        <g
          v-for="b in ballViews"
          :key="b.id"
          class="plinko-ball"
          :style="{ transform: `translate(${b.x}px, ${b.y}px)` }"
        >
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
      {{ ballCount > 0 ? 'Lâcher une autre bille' : 'Lâcher la bille' }}
    </button>
  </article>

  <!-- Mises -->
  <article class="panel panel--bets" aria-labelledby="plinko-bets-title">
    <h3 id="plinko-bets-title" class="panel__title">Votre mise</h3>

    <div class="bet-list" role="group" aria-label="Options de mise">
      <button
        class="bet"
        :class="{ 'bet--selected': multiBall }"
        type="button"
        :aria-pressed="multiBall"
        @click="multiBall = !multiBall"
      >
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="8" cy="9" r="4.5" />
          <circle cx="16" cy="9" r="4.5" />
          <circle cx="12" cy="16" r="4.5" />
        </svg>
        <span class="bet__text">
          <span class="bet__label">Multi-billes</span>
          <span class="bet__hint">Jusqu’à {{ MAX_BALLS }} en même temps</span>
        </span>
      </button>

      <button
        v-for="value in STAKES"
        :key="value"
        class="bet"
        :class="{ 'bet--selected': stake === value }"
        type="button"
        :aria-pressed="stake === value"
        :disabled="ballCount > 0 || balance - pendingStakes < value"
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
      <template v-if="pendingStakes > 0">
        · En jeu : {{ pendingStakes }} points ({{ ballCount }} bille{{
          ballCount > 1 ? 's' : ''
        }})
      </template>
    </p>

    <details class="rules">
      <summary>Règles du plinko</summary>
      <ul>
        <li>Chaque impact sur un clou renvoie la bille selon son angle d’arrivée.</li>
        <li>Les rebonds obéissent à la physique : rien n’est précalculé.</li>
        <li>Multi-billes : chaque bille mise sa propre mise, les gains s’additionnent.</li>
        <li>Le multiplicateur rembourse la mise : gain net = mise × multiplicateur − mise.</li>
      </ul>
    </details>
  </article>
</template>
