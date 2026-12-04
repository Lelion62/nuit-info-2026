<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import ExhibitObject from './scenes/ExhibitObject.vue'
import './hallExhibits.css'

const emit = defineEmits<{ (event: 'close'): void }>()

type Exhibit = {
  number: string
  year: string
  field: string
  period: string
  title: string
  subtitle: string
  teaser: string
  description: string
  objectName: string
  objectDescription: string
  icon: 'system' | 'sport' | 'health' | 'space'
  // Champs optionnels : seuls certains exposés les portent (badge, événement).
  badge?: string
  arena?: string
  championship?: string
  rules?: string[]
}

// Projections fictives : galerie originale, sans emprunt d'ornement ni de
// typographie à une institution existante. Les objets sont des SVG créés ici.
const exhibits: Exhibit[] = [
  {
    number: '01',
    year: '2032',
    field: 'Systèmes',
    period: '2028 — 2034',
    title: 'Le siècle du noyau ouvert',
    subtitle: 'La domination silencieuse de Linux',
    teaser: 'Le noyau libre devient la fondation invisible de toutes nos machines.',
    description:
      "Le noyau libre devient la fondation invisible des machines du quotidien : ordinateurs, véhicules, satellites. L'interface se fait oublier ; le système, lui, n'appartient plus à personne.",
    objectName: 'Le monolithe ouvert',
    objectDescription:
      "Un boîtier translucide où les couches du noyau restent visibles. Aucune marque, aucun couvercle : le système se donne à lire, de la première ligne de code jusqu'à l'invite de commande.",
    icon: 'system',
  },
  {
    number: '02',
    year: '2035',
    field: 'Sport mécanique',
    period: '2033 — 2036',
    title: "Le ballon, la voiture, l'arène",
    subtitle: 'Rocket League en grandeur réelle',
    teaser: 'Le jeu vidéo descend sur le terrain : la même partie, deux fois.',
    description:
      "Des monoplaces télécommandées jaillissent sous les tribunes. Jeu vidéo et sport mécanique fusionnent : le public suit la même partie deux fois, sur l'écran géant et sur le terrain.",
    objectName: 'Le bolide d’arène',
    objectDescription:
      "Une monoplace compacte, sans pilote, dont la carrosserie garde la trace des virages serrés. Au-dessus, une sphère gonflable suspendue comme une relique du premier match.",
    icon: 'sport',
    badge: 'Coup de cœur',
    arena: 'L’Arène Ronde — Paris, 12ᵉ arrondissement',
    championship: 'Championnat européen · saison inaugurale 2035',
    rules: [
      'Trois monoplaces par équipe, aucun humain à bord.',
      'Deux mi-temps de sept minutes ; la balle mesure deux mètres de diamètre.',
      'Le boost est rationné : la même réserve pour chaque équipe, à chaque mi-temps.',
    ],
  },
  {
    number: '03',
    year: '2039',
    field: 'Médecine',
    period: '2037 — 2041',
    title: 'Le pansement du lendemain',
    subtitle: 'Les premières régénérations rapides',
    teaser: "Réparer plus vite qu'on ne blesse : la cicatrice n'est plus une fin.",
    description:
      "Des membranes bio-imprimées referment les plaies en quelques heures. La cicatrice devient une étape, non une destination : la médecine apprend à réparer plus vite qu'elle ne blesse.",
    objectName: 'Le pansement vivant',
    objectDescription:
      "Une membrane presque transparente qui se referme sur elle-même. Sous la vitre, les cellules dessinent une spirale qui s'achève en une pâle ligne de cicatrisation.",
    icon: 'health',
  },
  {
    number: '04',
    year: '2043',
    field: 'Exploration',
    period: '2040 — 2046',
    title: 'Les mains avant les pas',
    subtitle: 'Des humanoïdes ouvrent la route de l’espace',
    teaser: 'Des robots à forme humaine préparent le terrain avant nous.',
    description:
      "Avant que l'humain ne pose le pied sur Mars, des robots à forme humaine préparent le terrain, montent les habitats et déplient les antennes. Ils avancent seuls, silencieusement.",
    objectName: 'La main d’éclaireur',
    objectDescription:
      "Un gant articulé aux doigts fins, de la poussière de régolithe incrustée dans les jointures. Il a monté un habitat avant l'arrivée du premier visiteur.",
    icon: 'space',
  },
]

const room = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const selected = ref<Exhibit | null>(null)
const scrolled = ref(false)
const panelIndex = ref(0)
const activeIndex = ref(0)

function close() {
  emit('close')
}

function select(exhibit: Exhibit) {
  selected.value = selected.value?.number === exhibit.number ? null : exhibit
}

let reduceMotion = false

function onScroll() {
  const el = scroller.value
  if (!el) return

  scrolled.value = el.scrollLeft > 40
  panelIndex.value = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
  activeIndex.value = Math.min(exhibits.length - 1, Math.max(0, panelIndex.value - 1))
}

// Un geste de molette = un panneau entier, sinon l'accroche annule le mouvement.
let wheelLock = false
let wheelTimer: ReturnType<typeof setTimeout> | undefined

function onWheel(event: WheelEvent) {
  const el = scroller.value
  if (!el || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
  event.preventDefault()
  if (wheelLock) return

  const target = panelIndex.value + (event.deltaY > 0 ? 1 : -1)
  if (target < 0 || target > exhibits.length + 1) return

  wheelLock = true
  goTo(target)
  wheelTimer = setTimeout(() => {
    wheelLock = false
  }, reduceMotion ? 80 : 520)
}

function goTo(index: number) {
  const el = scroller.value
  if (!el) return
  const target = Math.min(exhibits.length + 1, Math.max(0, index))
  el.scrollTo({
    left: target * el.clientWidth,
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
  selected.value = null
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    if (selected.value) selected.value = null
    else close()
    return
  }

  if (event.key !== 'Tab' || !room.value) return

  const focusables = Array.from(
    room.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null)

  if (!focusables.length) {
    event.preventDefault()
    return
  }

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement

  if (event.shiftKey && (active === first || !room.value.contains(active))) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !room.value.contains(active))) {
    event.preventDefault()
    first.focus()
  }
}

function onRoomClick(event: MouseEvent) {
  const target = event.target as Element | null
  if (target?.closest('.bay__object, .cartel, .room__exit, .room__nav, .room__end button')) return
  if (selected.value) selected.value = null
}

onMounted(async () => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.value?.addEventListener('wheel', onWheel, { passive: false })
  await nextTick()
  room.value?.focus({ preventScroll: true })
})

onBeforeUnmount(() => {
  scroller.value?.removeEventListener('wheel', onWheel)
  if (wheelTimer) clearTimeout(wheelTimer)
})
</script>

<template>
  <div
    ref="room"
    class="room"
    role="dialog"
    aria-modal="true"
    aria-labelledby="room-title"
    aria-describedby="room-hint"
    tabindex="-1"
    @keydown="onKeydown"
    @click="onRoomClick"
  >
    <svg
      class="room__art"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="gallery-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#4A4337" />
          <stop offset="60%" stop-color="#28231C" />
          <stop offset="100%" stop-color="#16130F" />
        </linearGradient>
        <linearGradient id="gallery-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#5B5344" />
          <stop offset="100%" stop-color="#191611" />
        </linearGradient>
        <radialGradient id="gallery-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.45" />
          <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
        </radialGradient>
        <linearGradient id="gallery-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
        </linearGradient>
      </defs>

      <rect width="1600" height="900" fill="#100E0B" />
      <polygon points="0,0 420,180 420,660 0,900" fill="url(#gallery-wall)" />
      <polygon points="1600,0 1180,180 1180,660 1600,900" fill="url(#gallery-wall)" />
      <polygon points="0,0 420,180 1180,180 1600,0" fill="#221E18" />
      <polygon points="0,900 420,660 1180,660 1600,900" fill="url(#gallery-floor)" />

      <g stroke="#B08D57" stroke-width="1.5" fill="none" opacity="0.2">
        <line x1="800" y1="430" x2="0" y2="900" />
        <line x1="800" y1="430" x2="400" y2="900" />
        <line x1="800" y1="430" x2="1200" y2="900" />
        <line x1="800" y1="430" x2="1600" y2="900" />
        <path d="M0 740H1600M0 820H1600" />
      </g>

      <rect x="420" y="180" width="760" height="480" fill="#17140F" />

      <!-- Frise et corniche : la pierre est soulignée d'un filet d'or -->
      <g stroke="#B08D57" stroke-width="2" opacity="0.3" fill="none">
        <path d="M0 110 420 210M1600 110 1180 210" />
        <path d="M0 128 420 224M1600 128 1180 224" />
        <path d="M0 56H1600" opacity="0.35" />
      </g>

      <!-- Rosaces du plafond -->
      <g stroke="#B08D57" stroke-width="1.5" opacity="0.18" fill="none">
        <circle cx="540" cy="118" r="24" />
        <circle cx="800" cy="86" r="24" />
        <circle cx="1060" cy="118" r="24" />
        <path d="M516 118h48M540 94v48M776 86h48M800 62v48M1036 118h48M1060 94v48" />
      </g>

      <!-- Cimaise du mur de droite : double filet à hauteur d'accrochage -->
      <g stroke="#D4AF6A" stroke-width="1.6" opacity="0.3" fill="none">
        <path d="M1180 452 1600 372" />
        <path d="M1180 462 1600 384" />
      </g>

      <!-- Colonnes engagées qui rythment la cimaise -->
      <g fill="#3A342B" stroke="#B08D57" stroke-width="1.5" opacity="0.5">
        <polygon points="1258,214 1276,208 1276,520 1258,527" />
        <polygon points="1400,148 1422,140 1422,520 1400,530" />
        <polygon points="1580,72 1600,66 1600,500 1580,512" />
      </g>

      <!-- Niches creusées dans le mur de droite, vues en perspective -->
      <g stroke="#B08D57" stroke-width="1.6" opacity="0.16" fill="none">
        <polygon points="1195,230 1260,205 1260,500 1195,525" />
        <polygon points="1290,190 1400,145 1400,520 1290,570" />
        <polygon points="1440,120 1580,70 1580,500 1440,560" />
      </g>
      <g fill="#F0D9A6" opacity="0.1">
        <polygon points="1195,230 1260,205 1260,216 1195,241" />
        <polygon points="1290,190 1400,145 1400,157 1290,202" />
        <polygon points="1440,120 1580,70 1580,83 1440,133" />
      </g>

      <!-- Appliques en laiton au-dessus des niches -->
      <g v-for="(lamp, i) in [{ x: 1228, y: 222 }, { x: 1345, y: 158 }, { x: 1510, y: 88 }]" :key="`lamp-${i}`">
        <circle :cx="lamp.x" :cy="lamp.y" r="58" fill="url(#gallery-glow)" opacity="0.55" />
        <line :x1="lamp.x" :y1="lamp.y - 22" :x2="lamp.x" :y2="lamp.y - 8" stroke="#B08D57" stroke-width="2" />
        <ellipse :cx="lamp.x" :cy="lamp.y - 4" rx="12" ry="4" fill="#D4AF6A" />
        <circle :cx="lamp.x" :cy="lamp.y" r="6" fill="#F7E4B8" opacity="0.9" />
      </g>

      <g v-for="x in [540, 800, 1060]" :key="x">
        <ellipse :cx="x" cy="300" rx="130" ry="120" fill="url(#gallery-glow)" />
        <polygon :points="`${x - 55},180 ${x + 55},180 ${x + 190},760 ${x - 190},760`" fill="url(#gallery-beam)" />
        <ellipse :cx="x" cy="190" rx="22" ry="7" fill="#D4AF6A" opacity="0.75" />
      </g>
    </svg>

    <button class="room__exit" type="button" @click="close">
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
      Retour au hall
    </button>

    <div ref="scroller" class="room__scroll" @scroll.passive="onScroll">
      <header class="room__intro">
        <div>
          <p class="eyebrow">Rez-de-chaussée · Galerie prospective</p>
          <h2 id="room-title" class="room__title">La galerie des vingt prochaines années</h2>
          <p id="room-hint" class="room__hint">
            Quatre objets accrochés le long du mur. Faites défiler vers la droite pour poursuivre
            la visite.
          </p>
        </div>
        <p class="room__scroll-cue" :class="{ 'is-hidden': scrolled }" aria-hidden="true">
          Défiler <span>→</span>
        </p>
      </header>

      <section v-for="exhibit in exhibits" :key="exhibit.number" class="bay">
        <div class="bay__text">
          <p class="bay__meta">
            <span>{{ exhibit.number }}</span>
            <span class="bay__sep" aria-hidden="true">·</span>
            <span>{{ exhibit.year }}</span>
            <span class="bay__sep" aria-hidden="true">·</span>
            <span>{{ exhibit.field }}</span>
            <span v-if="exhibit.badge" class="bay__badge">{{ exhibit.badge }}</span>
          </p>
          <h3 class="bay__title">{{ exhibit.title }}</h3>
          <p class="bay__subtitle">{{ exhibit.subtitle }}</p>
          <p class="bay__teaser">{{ exhibit.teaser }}</p>
          <p class="bay__cue" aria-hidden="true">Cliquez sur l’objet pour lire son cartel →</p>
        </div>

        <button
          class="bay__object"
          type="button"
          :aria-label="`Examiner l'objet ${exhibit.number} : ${exhibit.objectName}`"
          :aria-pressed="selected?.number === exhibit.number"
          @click="select(exhibit)"
        >
          <span class="bay__niche" aria-hidden="true"></span>
          <ExhibitObject :type="exhibit.icon" :number="exhibit.number" />
          <span class="bay__object-label">
            <span class="bay__object-number">{{ exhibit.number }}</span>
            {{ exhibit.objectName }}
          </span>
          <span class="bay__inventory" aria-hidden="true">
            Inv. {{ exhibit.year }}–{{ exhibit.number }}
          </span>
        </button>
      </section>

      <footer class="room__end">
        <p class="eyebrow">Fin de la galerie</p>
        <h3 class="room__end-title">La suite reste à écrire.</h3>
        <p class="room__end-text">
          Ces quatre événements sont des projections fictives, présentées comme une exposition.
        </p>
        <button type="button" @click="close">Retour au hall</button>
      </footer>
    </div>

    <nav class="room__nav" aria-label="Navigation dans la galerie">
      <button
        type="button"
        aria-label="Panneau précédent"
        :disabled="panelIndex === 0"
        @click="goTo(panelIndex - 1)"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M19 12H5m6-6-6 6 6 6" />
        </svg>
      </button>
      <span class="room__counter" aria-live="polite">
        {{ String(activeIndex + 1).padStart(2, '0') }} / {{ String(exhibits.length).padStart(2, '0') }}
      </span>
      <button
        type="button"
        aria-label="Panneau suivant"
        :disabled="panelIndex === exhibits.length + 1"
        @click="goTo(panelIndex + 1)"
      >
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <path d="M5 12h14m-6-6 6 6-6 6" />
        </svg>
      </button>
    </nav>

    <Transition name="cartel">
      <article v-if="selected" :key="selected.number" class="cartel" aria-live="polite">
        <button
          class="cartel__close"
          type="button"
          aria-label="Fermer le cartel"
          @click="selected = null"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        <p class="cartel__institution">Musée numérique · Collection prospective</p>
        <p v-if="selected.badge" class="cartel__badge">{{ selected.badge }}</p>
        <p class="cartel__meta">Cartel {{ selected.number }} · {{ selected.year }} · {{ selected.field }}</p>
        <h3 class="cartel__title">{{ selected.title }}</h3>
        <p class="cartel__subtitle">{{ selected.subtitle }}</p>
        <p class="cartel__text">{{ selected.description }}</p>

        <div class="cartel__object">
          <p class="cartel__label">L’objet exposé</p>
          <h4 class="cartel__object-name">{{ selected.objectName }}</h4>
          <p class="cartel__text">{{ selected.objectDescription }}</p>
        </div>

        <div v-if="selected.arena" class="cartel__object">
          <p class="cartel__label">L’événement</p>
          <h4 class="cartel__object-name">{{ selected.arena }}</h4>
          <p class="cartel__text">{{ selected.championship }}</p>
          <ul v-if="selected.rules?.length" class="cartel__rules">
            <li v-for="rule in selected.rules" :key="rule">{{ rule }}</li>
          </ul>
        </div>

        <dl class="cartel__facts">
          <div>
            <dt>Période</dt>
            <dd>{{ selected.period }}</dd>
          </div>
          <div>
            <dt>Domaine</dt>
            <dd>{{ selected.field }}</dd>
          </div>
        </dl>
      </article>
    </Transition>
  </div>
</template>
