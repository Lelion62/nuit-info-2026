<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'

const emit = defineEmits<{ exit: [] }>()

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
interface ChatMsg {
  id: number
  text: string
}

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

const pegs = Array.from({ length: SEG }, (_, i) => polar(178, i * ANGLE))

const bets: BetDef[] = [
  { id: 'gain', label: 'Gain', hint: 'Cases +10 / +30' },
  { id: 'perte', label: 'Perte', hint: 'Cases −15 / −50' },
  { id: 'mult', label: '×2', hint: 'Case rare' },
]

/* --- État du jeu --- */
const balance = ref(500)
const betCategory = ref<BetId | null>(null)
const isSpinning = ref(false)
const rotation = ref(0)
const status = ref('Choisissez une catégorie, puis lancez la roue.')
const lastResultText = ref('')
const chat = ref<ChatMsg[]>([])
let msgId = 0
let endTimer: ReturnType<typeof setTimeout> | undefined
let pendingTarget = -1

const canBet = computed(() => !isSpinning.value && balance.value >= STAKE)
const canSpin = computed(() => canBet.value && betCategory.value !== null)

const rotorStyle = computed(() => ({
  transform: `rotate(${rotation.value}deg)`,
  transition: 'transform 4s cubic-bezier(0.22, 0.61, 0.36, 1)',
}))

const wheelAriaLabel = computed(() => {
  if (isSpinning.value) return 'Roue de roulette fictive en cours de rotation.'
  if (lastResultText.value) return `Roue de roulette fictive arrêtée sur la case ${lastResultText.value}.`
  return 'Roue de roulette fictive prête.'
})

/* --- Marius, le croupier --- */
const LINES = {
  welcome: [
    'Bonsoir, et bienvenue au salon de jeux. Ici, seuls des points fictifs changent de main — votre porte-monnaie peut souffler.',
    'Ah, un nouveau joueur. La maison vous aime déjà… d’un amour désintéressé, j’y insiste.',
    'Installez-vous. La roue est patiente, elle. Moi un peu moins.',
  ],
  bet: {
    gain: [
      'Parier sur les gains. L’optimisme, cette élégante folie.',
      'Gain, très bien. La roue adore mettre l’optimisme à l’épreuve.',
    ],
    perte: [
      'Parier sur la perte ? Voilà quelqu’un qui lit beaucoup de romans russes.',
      'La perte… audacieux. La maison approuve, la roue, elle, juge.',
    ],
    mult: [
      'Le ×2. Petit segment, grandes prétentions. J’admire.',
      'Miser sur ×2 : la rareté a du prix, et des dents.',
    ],
  },
  spin: [
    'La roue tourne. Retenez votre souffle avec décence, je vous prie.',
    'C’est parti. Le destin met ses gants blancs.',
    'Elle tourne, elle tourne… et moi, je compte déjà vos points.',
  ],
  win: [
    (n: number) => `+${n} points. La chance sourit aux audacieux, et parfois aux autres.`,
    (n: number) => `Gagné : +${n}. Je suis ravi pour vous. Vraiment. Enfin, raisonnablement.`,
    (n: number) => `+${n} points. La roue a un faible pour vous, visiblement.`,
  ],
  lose: [
    'Perdu. La roue est formelle : ce n’était pas votre case. Ni la vôtre, ni la mienne.',
    `−${STAKE} points. Le destin facture cher ses leçons.`,
    'Perdu. Respirez. La roue, elle, n’a jamais eu de remords.',
  ],
  broke: [
    'Votre solde ne permet plus de miser. Revenez quand vous aurez reconstitué votre fortune… fictive.',
    'Plus un seul point à miser. Cela s’appelle, chez nous, une soirée réussie pour la maison.',
  ],
  restart: ['Repartons de zéro : 500 points. La roue fait semblant de ne pas vous avoir reconnu.'],
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function say(text: string) {
  chat.value.push({ id: ++msgId, text })
  if (chat.value.length > 30) chat.value.splice(0, chat.value.length - 30)
}

say(pick(LINES.welcome))
say('Choisissez votre catégorie : Gain, Perte ou ×2. La mise est de 50 points par tour.')

function selectBet(id: BetId) {
  if (!canBet.value || betCategory.value === id) return
  betCategory.value = id
  say(pick(LINES.bet[id]))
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
  say(pick(LINES.spin))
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
    balance.value += gain
    status.value = `La roue s’arrête sur « ${seg.text} » — gagné ! +${gain} points.`
    say(pick(LINES.win)(gain))
  } else {
    balance.value -= STAKE
    status.value = `La roue s’arrête sur « ${seg.text} » — perdu. −${STAKE} points.`
    say(pick(LINES.lose))
  }

  if (balance.value < STAKE) say(pick(LINES.broke))
}

function restart() {
  balance.value = 500
  betCategory.value = null
  say(pick(LINES.restart))
  status.value = 'Nouvelle partie : 500 points.'
}

onBeforeUnmount(() => clearTimeout(endTimer))
</script>

<template>
  <section class="casino" aria-labelledby="casino-title">
    <header class="casino__header">
      <button class="casino__exit" type="button" @click="emit('exit')">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="m11 18-6-6 6-6" />
        </svg>
        Retour au hall
      </button>
      <p class="eyebrow">Salon de jeux — The Red Corp</p>
      <h2 id="casino-title">La Roulette du Musée</h2>
      <p class="casino__lead">
        Points fictifs uniquement, aucun argent réel. Choisissez une catégorie, misez 50 points et
        laissez tourner le destin.
      </p>
    </header>

    <div class="casino__grid">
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
                v-for="(p, i) in pegs"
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

        <p class="balance">
          <svg class="icon icon--gold" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 3h12l4 6-10 12L2 9z" />
            <path d="M2 9h20M12 21 8 9l4-6 4 6z" />
          </svg>
          Solde : <strong>{{ balance }}</strong> points
        </p>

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

        <button
          v-if="balance < STAKE && !isSpinning"
          class="btn-restart"
          type="button"
          @click="restart"
        >
          Repartir avec 500 points
        </button>
      </article>

      <!-- Croupier -->
      <article class="panel panel--croupier" aria-labelledby="croupier-title">
        <h3 id="croupier-title" class="panel__title">Votre croupier</h3>

        <div class="croupier">
          <svg class="croupier__avatar" viewBox="0 0 64 64" aria-hidden="true">
            <circle cx="32" cy="22" r="11" />
            <path d="M25 14c2-4 12-4 14 0" />
            <path d="M10 56c3-13 12-19 22-19s19 6 22 19" />
            <path d="M27 38l5 5 5-5" />
            <path d="M26 47l6 3 6-3v6l-6-3-6 3z" />
          </svg>
          <div>
            <p class="croupier__name">Marius</p>
            <p class="croupier__role">Croupier de la maison</p>
          </div>
        </div>

        <div class="chat" aria-live="polite" aria-label="Discussion avec le croupier">
          <p v-for="m in chat" :key="m.id" class="chat__msg">{{ m.text }}</p>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.casino {
  min-height: 100svh;
  max-width: 1200px;
  margin: 0 auto;
  padding: 48px 16px 96px;
}

.casino__header {
  max-width: 720px;
  margin: 0 auto 48px;
  text-align: center;
}

.casino__exit {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  margin-bottom: 24px;
  padding: 8px 16px;
  border: 1px solid var(--gold-deep);
  border-radius: 2px;
  background: transparent;
  color: var(--ivory);
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.22, 0.61, 0.36, 1), color 150ms
      cubic-bezier(0.22, 0.61, 0.36, 1);
}

.casino__exit:hover,
.casino__exit:focus-visible {
  background: var(--gold);
  color: var(--ink);
}

.casino__exit:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 3px;
}

.casino__lead {
  margin: 0 auto;
  max-width: 52ch;
  color: rgba(247, 244, 236, 0.78);
  font-size: 0.9375rem;
  line-height: 1.7;
}

.casino__grid {
  display: grid;
  gap: 24px;
  grid-template-columns: 1fr;
}

@media (min-width: 1024px) {
  .casino {
    padding-inline: 24px;
  }

  .casino__grid {
    grid-template-columns: 300px minmax(0, 1fr) 300px;
    grid-template-areas:
      'croupier wheel bets'
      'croupier wheel bets';
    align-items: start;
  }

  .panel--croupier {
    grid-area: croupier;
  }

  .panel--wheel {
    grid-area: wheel;
  }

  .panel--bets {
    grid-area: bets;
  }
}

/* --- Panneaux (déclinaison sombre, §9 de la charte) --- */
.panel {
  padding: 24px;
  border: 1px solid rgba(212, 175, 106, 0.35);
  border-radius: 4px;
  background: rgba(255, 253, 248, 0.03);
}

.panel__title {
  margin: 0 0 16px;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--gold);
  letter-spacing: 0.01em;
}

.muted {
  margin: 12px 0 0;
  color: rgba(247, 244, 236, 0.72);
  font-size: 0.875rem;
}

/* --- Roue --- */
.wheel-wrap {
  position: relative;
  width: min(100%, 420px);
  margin: 0 auto;
}

.wheel {
  display: block;
  width: 100%;
  height: auto;
}

.wheel__rotor {
  transform-box: view-box;
  transform-origin: center;
  will-change: transform;
}

.wheel__outer {
  fill: #15130f;
  stroke: #8e8068;
  stroke-width: 1.5;
}

.wheel__inner-ring {
  fill: none;
  stroke: var(--gold-deep);
  stroke-width: 2;
}

.wheel__seg {
  stroke: #1c1a17;
  stroke-width: 2;
}

.wheel__peg {
  fill: var(--gold);
}

.wheel__label {
  font-family: var(--font-body);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.wheel__hub {
  fill: #1c1a17;
  stroke: var(--gold);
  stroke-width: 2;
}

.wheel__hub-dot {
  fill: var(--gold);
}

.wheel-pointer {
  position: absolute;
  top: -6px;
  left: 50%;
  z-index: 1;
  width: 0;
  height: 0;
  transform: translateX(-50%);
  border-top: 18px solid var(--gold);
  border-right: 11px solid transparent;
  border-left: 11px solid transparent;
  filter: drop-shadow(0 2px 2px rgba(28, 26, 23, 0.45));
}

.casino__status {
  min-height: 1.6em;
  margin: 16px 0 0;
  color: var(--ivory);
  font-size: 0.9375rem;
  text-align: center;
}

/* --- Boutons --- */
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

.icon--gold {
  color: var(--gold);
}

.btn-spin {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  min-width: min(100%, 280px);
  min-height: 44px;
  margin: 16px auto 0;
  padding: 10px 24px;
  border: 1px solid var(--gold-deep);
  border-radius: 2px;
  background: var(--gold);
  color: var(--ink);
  font-weight: 600;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.22, 0.61, 0.36, 1), color 150ms
      cubic-bezier(0.22, 0.61, 0.36, 1);
}

.btn-spin:hover:not(:disabled),
.btn-spin:focus-visible {
  background: #d8b878;
}

.btn-spin:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-spin:focus-visible,
.bet:focus-visible,
.btn-restart:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 3px;
}

/* --- Mises --- */
.balance {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 16px;
  color: var(--ivory);
  font-size: 1rem;
}

.bet-list {
  display: grid;
  gap: 12px;
}

.bet {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 10px 16px;
  border: 1px solid var(--gold-deep);
  border-radius: 2px;
  background: transparent;
  color: var(--ivory);
  text-align: left;
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.22, 0.61, 0.36, 1), color 150ms
      cubic-bezier(0.22, 0.61, 0.36, 1);
}

.bet:hover:not(:disabled),
.bet--selected {
  background: var(--gold);
  color: var(--ink);
}

.bet:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.bet__text {
  display: flex;
  flex-direction: column;
  line-height: 1.3;
}

.bet__label {
  font-weight: 600;
}

.bet__hint {
  font-size: 0.75rem;
  opacity: 0.8;
}

.btn-restart {
  min-height: 44px;
  width: 100%;
  margin-top: 16px;
  padding: 10px 24px;
  border: 1px solid var(--gold-deep);
  border-radius: 2px;
  background: transparent;
  color: var(--ivory);
  cursor: pointer;
  transition: background-color 150ms cubic-bezier(0.22, 0.61, 0.36, 1), color 150ms
      cubic-bezier(0.22, 0.61, 0.36, 1);
}

.btn-restart:hover,
.btn-restart:focus-visible {
  background: var(--gold);
  color: var(--ink);
}

.rules {
  margin-top: 16px;
  color: rgba(247, 244, 236, 0.85);
  font-size: 0.875rem;
}

.rules summary {
  color: var(--gold);
  cursor: pointer;
}

.rules ul {
  margin: 8px 0 0;
  padding-left: 20px;
  line-height: 1.7;
}

/* --- Croupier & discussion --- */
.croupier {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 16px;
}

.croupier__avatar {
  width: 56px;
  height: 56px;
  flex: none;
  padding: 8px;
  border: 1px solid var(--gold-deep);
  border-radius: 999px;
  fill: none;
  stroke: var(--gold);
  stroke-width: 1.75;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.croupier__name {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.125rem;
  color: var(--ivory);
}

.croupier__role {
  margin: 0;
  color: rgba(247, 244, 236, 0.72);
  font-size: 0.75rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.chat {
  display: flex;
  flex-direction: column;
  gap: 12px;
  height: 320px;
  padding: 12px;
  border: 1px solid rgba(212, 175, 106, 0.25);
  border-radius: 2px;
  overflow-y: auto;
  background: rgba(28, 26, 23, 0.55);
}

.chat__msg {
  margin: 0;
  padding: 8px 12px;
  border-left: 2px solid var(--gold-deep);
  background: rgba(255, 253, 248, 0.05);
  color: var(--ivory);
  font-size: 0.875rem;
  line-height: 1.6;
}

@media (max-width: 1023px) {
  .chat {
    height: 240px;
  }
}
</style>
