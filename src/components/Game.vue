<script setup lang="ts">
import { ref, watch } from 'vue'
import PlinkoGame from './PlinkoGame.vue'
import RouletteGame from './RouletteGame.vue'
import SlotsGame from './SlotsGame.vue'
import { useCasinoBalance } from '../composables/useCasinoBalance'
import './casino.css'

const emit = defineEmits<{ exit: [] }>()

// Le jeu pré-sélectionné vient de la borne choisie dans la salle des machines.
const props = defineProps<{ initialGame?: GameId }>()

type GameId = 'roulette' | 'plinko' | 'slots'
type BetId = 'gain' | 'perte' | 'mult'
interface GameResult {
  outcome: 'win' | 'lose'
  delta: number
  multiplier?: number
}
interface ChatMsg {
  id: number
  text: string
}

/* Menu temporaire de test : la navigation définitive entre les jeux viendra plus tard. */
const games: { id: GameId; label: string }[] = [
  { id: 'roulette', label: 'Roulette' },
  { id: 'plinko', label: 'Plinko' },
  { id: 'slots', label: 'Machine à sous' },
]

const selectedGame = ref<GameId>(props.initialGame ?? 'roulette')

/* Solde unique du casino (guichet + jeux) : vit dans useCasinoBalance
   (sessionStorage) et persiste d'une borne à l'autre. */
const { balance, spend, credit } = useCasinoBalance()

/* Les jeux émettent un delta net (+gain / −mise) ; le solde partagé
   l'applique quelle que soit la borne d'origine. */
function applyDelta(delta: number) {
  if (delta >= 0) credit(delta)
  else spend(-delta)
}

/* --- Marius, le croupier --- */
const LINES = {
  welcome: [
    'Bonsoir, et bienvenue au salon de jeux. Ici, seuls des points fictifs changent de main — votre porte-monnaie peut souffler.',
    'Ah, un nouveau joueur. La maison vous aime déjà… d’un amour désintéressé, j’y insiste.',
    'Installez-vous. La roulette et le plinko sont patientes, elles. Moi un peu moins.',
  ],
  intro:
    'Roulette, plinko ou machine à sous : choisissez votre poison dans le menu, le solde vous suivra partout.',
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
    (n: number) => `+${n} points. La maison a un faible pour vous, visiblement.`,
  ],
  rouletteLose: [
    'Perdu. La roue est formelle : ce n’était pas votre case. Ni la vôtre, ni la mienne.',
    'Perdu. Respirez. La roue, elle, n’a jamais eu de remords.',
    '−50 points. Le destin facture cher ses leçons.',
  ],
  plinkoDrop: [
    'Le plinko. La gravité, mais avec des opinions.',
    'Bille lâchée. Contre toute décence, je parie sur le rebond.',
    'Elle descend… chaque clou a son mot à dire.',
  ],
  plinkoLose: [
    (m: number) => `×${m} au plinko… Le centre de la planche reste le plus peuplé, hélas.`,
    (m: number) => `×${m}. La bille n’a pas voté pour vous.`,
  ],
  slotsSpin: [
    'Les rouleaux tournent. Trois Sept et je vous offre… du respect.',
    'Le levier a parlé. La machine, elle, réfléchit encore.',
    'Regardez-les tourner. Presque hypnotique, n’est-ce pas ?',
  ],
  slotsWin: [
    (detail: string, n: number) => `${detail} : +${n} points. La machine a du cœur, parfois.`,
    (detail: string, n: number) => `${detail} ! +${n} points. Ne dites rien aux autres jeux.`,
    (detail: string, n: number) => `${detail}. +${n} points. Le bandit a cligné des yeux.`,
  ],
  slotsLose: [
    'Aucune combinaison. La machine garde — c’est littéralement son métier.',
    'Les symboles n’ont pas trouvé d’accord entre eux. −50 points.',
    'Rien. La machine vous remercie de votre générosité.',
  ],
  broke: [
    'Votre solde ne permet plus de miser. Le guichet ne remet des points qu’une fois par session — la maison est formaliste.',
    'Plus un seul point à miser. Cela s’appelle, chez nous, une soirée réussie pour la maison.',
  ],
}

const chat = ref<ChatMsg[]>([])
let msgId = 0

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

function say(text: string) {
  chat.value.push({ id: ++msgId, text })
  if (chat.value.length > 30) chat.value.splice(0, chat.value.length - 30)
}

say(pick(LINES.welcome))
say(LINES.intro)

function onBetPlaced(id: BetId) {
  say(pick(LINES.bet[id]))
}

function onSpinStart() {
  say(pick(LINES.spin))
}

function onPlinkoDrop() {
  say(pick(LINES.plinkoDrop))
}

function onSlotsSpin() {
  say(pick(LINES.slotsSpin))
}

function onSlotsResult(result: { outcome: 'win' | 'lose'; delta: number; detail: string }) {
  applyDelta(result.delta)
  if (result.outcome === 'win') {
    say(pick(LINES.slotsWin)(result.detail, result.delta))
  } else {
    say(pick(LINES.slotsLose))
  }
}

function onResult(result: GameResult) {
  applyDelta(result.delta)
  if (result.outcome === 'win') {
    say(pick(LINES.win)(result.delta))
  } else if (result.multiplier !== undefined) {
    say(pick(LINES.plinkoLose)(result.multiplier))
  } else {
    say(pick(LINES.rouletteLose))
  }
}

/* Alerte « solde épuisé » : annoncée une seule fois par traversée du seuil.
   Pas de re-crédit ici : le guichet ne remet des points qu'une fois par
   session (économie de la maison). */
let brokeSaid = false
watch(balance, (value) => {
  if (value < 10 && !brokeSaid) {
    brokeSaid = true
    say(pick(LINES.broke))
  } else if (value >= 50) {
    brokeSaid = false
  }
})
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
      <h2 id="casino-title">Le Salon de Jeux</h2>
      <p class="casino__lead">
        Points fictifs uniquement, aucun argent réel. Choisissez votre jeu, misez, et laissez le
        hasard faire le reste.
      </p>
    </header>

    <div class="casino__bar">
      <div class="casino__menu" role="group" aria-label="Choix du jeu">
        <!-- TODO : menu temporaire de test — navigation définitive à venir -->
        <p class="casino__menu-note" aria-hidden="true">Menu de test</p>
        <button
          v-for="game in games"
          :key="game.id"
          class="menu-game"
          type="button"
          :aria-pressed="selectedGame === game.id"
          @click="selectedGame = game.id"
        >
          {{ game.label }}
        </button>
      </div>

      <p class="balance">
        <svg class="icon icon--gold" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 3h12l4 6-10 12L2 9z" />
          <path d="M2 9h20M12 21 8 9l4-6 4 6z" />
        </svg>
        Solde : <strong>{{ balance }}</strong> points
      </p>
    </div>

    <div class="casino__grid">
      <RouletteGame
        v-if="selectedGame === 'roulette'"
        :balance="balance"
        @bet-placed="onBetPlaced"
        @spin-start="onSpinStart"
        @result="onResult"
      />
      <PlinkoGame
        v-else-if="selectedGame === 'plinko'"
        :balance="balance"
        @drop="onPlinkoDrop"
        @result="onResult"
      />
      <SlotsGame
        v-else
        :balance="balance"
        @spin="onSlotsSpin"
        @result="onSlotsResult"
      />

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
