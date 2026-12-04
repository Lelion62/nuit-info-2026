<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import ExhibitObject from './scenes/ExhibitObject.vue'
import GalleryAirlock from './scenes/GalleryAirlock.vue'
import GalleryBackdrop from './scenes/GalleryBackdrop.vue'
import './hallExhibits.css'

const emit = defineEmits<{ (event: 'close'): void }>()

type Icon =
  | 'system' | 'ai' | 'quantum' | 'neural'
  | 'regeneration' | 'organ' | 'gene' | 'longevity'
  | 'sport' | 'arena' | 'vr' | 'robotref'
  | 'space' | 'habitat' | 'reactor' | 'garden'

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
  icon: Icon
  // Champs optionnels : seuls certains exposés les portent (badge, événement).
  badge?: string
  arena?: string
  championship?: string
  rules?: string[]
}

type ThemeId = 'living' | 'machines' | 'play' | 'space'

type Gallery = {
  id: ThemeId
  index: string
  theme: string
  exhibits: Exhibit[]
}

// Seize projections fictives, réparties en quatre galeries thématiques.
// Aucun visuel externe : les objets sont des SVG originaux intégrés au code.
const galleries: Gallery[] = [
  {
    id: 'living',
    index: 'I',
    theme: 'Le vivant réparé',
    exhibits: [
      {
        number: '01', year: '2031', field: 'Biologie', period: '2029 — 2033',
        title: 'Le cœur imprimé',
        subtitle: 'L’organe sorti de l’imprimante',
        teaser: 'Un muscle qui bat, imprimé couche par couche, patient après patient.',
        description: "Les premiers cœurs bio-imprimés remplacent les greffons attendus. Le chirurgien n'implante plus un organe venu d'ailleurs : il imprime le sien, à la mesure du corps qui le reçoit.",
        objectName: 'Le cœur de substitut',
        objectDescription: "Une maquette translucide aux cavités parfaitement symétriques. Les vaisseaux sont dessinés jusqu'au dernier capillaire, comme une architecture miniature.",
        icon: 'organ',
      },
      {
        number: '02', year: '2035', field: 'Génétique', period: '2032 — 2037',
        title: 'Le gène recousu',
        subtitle: 'La thérapie génique devient un geste courant',
        teaser: 'On ne corrige plus le texte de la vie qu’une lettre à la fois.',
        description: "Les outils d'édition deviennent assez précis pour réparer une seule lettre du génome. Des maladies héréditaires jusque-là condamnées se traitent en une seule intervention.",
        objectName: 'L’hélice recousue',
        objectDescription: "Deux rubans d'or s'enroulent l'un autour de l'autre. À un endroit, une couture minuscule relie les deux brins : la ligne brisée est devenue continue.",
        icon: 'gene',
      },
      {
        number: '03', year: '2039', field: 'Médecine', period: '2037 — 2041',
        title: 'Le pansement du lendemain',
        subtitle: 'Les premières régénérations rapides',
        teaser: "Réparer plus vite qu'on ne blesse : la cicatrice n'est plus une fin.",
        description: "Des membranes bio-imprimées referment les plaies en quelques heures. La cicatrice devient une étape, non une destination : la médecine apprend à réparer plus vite qu'elle ne blesse.",
        objectName: 'Le pansement vivant',
        objectDescription: "Une membrane presque transparente qui se referme sur elle-même. Sous la vitre, les cellules dessinent une spirale qui s'achève en une pâle ligne de cicatrisation.",
        icon: 'regeneration',
      },
      {
        number: '04', year: '2044', field: 'Longévité', period: '2041 — 2047',
        title: 'L’horloge ralentie',
        subtitle: 'Le temps biologique devient mesurable',
        teaser: 'On ne compte plus les années, mais les cellules qui savent encore se réparer.',
        description: "Des horloges cellulaires permettent de lire l'âge réel des tissus. La longévité cesse d'être une promesse pour devenir une mesure, puis un objet de soin ordinaire.",
        objectName: 'Le sablier cellulaire',
        objectDescription: "Un sablier dont les grains sont des cellules lumineuses. Le sable ne tombe plus : il tourne lentement sur lui-même, comme le temps qu'on a appris à ralentir.",
        icon: 'longevity',
      },
    ],
  },
  {
    id: 'machines',
    index: 'II',
    theme: 'La machine émancipée',
    exhibits: [
      {
        number: '01', year: '2029', field: 'Systèmes', period: '2026 — 2032',
        title: 'Le noyau ouvert',
        subtitle: 'La domination silencieuse de Linux',
        teaser: 'Le noyau libre devient la fondation invisible de toutes nos machines.',
        description: "Le noyau libre devient la fondation invisible des machines du quotidien : ordinateurs, véhicules, satellites. L'interface se fait oublier ; le système, lui, n'appartient plus à personne.",
        objectName: 'Le monolithe ouvert',
        objectDescription: "Un boîtier translucide où les couches du noyau restent visibles. Aucune marque, aucun couvercle : le système se donne à lire, de la première ligne de code jusqu'à l'invite de commande.",
        icon: 'system',
      },
      {
        number: '02', year: '2033', field: 'Intelligence', period: '2030 — 2035',
        title: 'La machine qui apprend',
        subtitle: 'Les réseaux neurons sortent du laboratoire',
        teaser: 'L’intelligence artificielle devient un outil de bureau, comme le stylo.',
        description: "Les modèles quittent les centres de calcul pour les machines de tous les jours. Ils écrivent, dessinent et calculent à la demande, sans qu'aucun spécialiste n'ait besoin d'être appelé.",
        objectName: 'Le réseau de points',
        objectDescription: "Des points d'or reliés par des fils fins, comme une constellation rangée en trois colonnes. Certains points brillent : ce sont ceux qui ont appris de l'essai précédent.",
        icon: 'ai',
      },
      {
        number: '03', year: '2037', field: 'Calcul', period: '2034 — 2040',
        title: 'L’intrication domestiquée',
        subtitle: 'Le calcul quantique devient fiable',
        teaser: 'Des orbites intriquées, et soudain le calcul change de nature.',
        description: "Après des décennies de fragilité, les machines quantiques tiennent leur état assez longtemps pour être utiles. La chimie, les matériaux et la cryptographie basculent en quelques années.",
        objectName: 'Les orbes intriqués',
        objectDescription: "Deux ellipses d'or s'entrecroisent autour d'un noyau clair. Deux points lumineux, opposés, semblent se répondre malgré la distance qui les sépare.",
        icon: 'quantum',
      },
      {
        number: '04', year: '2042', field: 'Interface', period: '2039 — 2045',
        title: 'L’interface sans fil',
        subtitle: 'Le casque neuronal remplace l’écran',
        teaser: 'On ne regarde plus l’écran : on entre dedans par la pensée.',
        description: "Des casques légers captent l'activité cérébrale et la traduisent en commandes. L'écran devient un souvenir ; l'interface, un geste invisible.",
        objectName: 'Le casque à électrodes',
        objectDescription: "Une calotte de pierre sombre, cerclée d'or, dont la visière ne laisse voir aucun écran. Trois pastilles brillent à l'intérieur : ce sont les seuls points de contact avec la pensée.",
        icon: 'neural',
      },
    ],
  },
  {
    id: 'play',
    index: 'III',
    theme: 'Le jeu devenu réel',
    exhibits: [
      {
        number: '01', year: '2032', field: 'Sport', period: '2029 — 2034',
        title: 'L’arène en chair',
        subtitle: 'Les terrains connectés se peuplent',
        teaser: 'Le terrain devient une surface de jeu, et le public une partie de la partie.',
        description: "Des sols sensibles transforment n'importe quelle place en terrain de jeu. Les spectateurs votent en direct l'évolution de la partie : le sport devient une conversation.",
        objectName: 'Le terrain miniature',
        objectDescription: "Une esquisse d'arène en perspective, avec ses lignes et son ballon central. Le sol semble attendre qu'on y pose la main pour s'allumer.",
        icon: 'arena',
      },
      {
        number: '02', year: '2035', field: 'Sport mécanique', period: '2033 — 2036',
        title: "Le ballon, la voiture, l'arène",
        subtitle: 'Rocket League en grandeur réelle',
        teaser: 'Le jeu vidéo descend sur le terrain : la même partie, deux fois.',
        description: "Des monoplaces télécommandées jaillissent sous les tribunes. Jeu vidéo et sport mécanique fusionnent : le public suit la même partie deux fois, sur l'écran géant et sur le terrain.",
        objectName: 'Le bolide d’arène',
        objectDescription: "Une monoplace compacte, sans pilote, dont la carrosserie garde la trace des virages serrés. Au-dessus, une sphère gonflable suspendue comme une relique du premier match.",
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
        number: '03', year: '2038', field: 'Divertissement', period: '2036 — 2040',
        title: 'Le terrain invisible',
        subtitle: 'La réalité mixte entre dans le stade',
        teaser: 'Le stade reste le même ; ce que l’on y voit change à chaque spectateur.',
        description: "Des lunettes légères superposent une seconde arène à la première. Chaque spectateur choisit son angle, ses statistiques, son commentaire : le match devient personnel sans cesser d'être collectif.",
        objectName: 'Le casque de réalité mixte',
        objectDescription: "Une visière aux lignes sobres, sans écran visible. Seul un point d'or au sommet indique l'endroit où le monde réel commence à se doubler d'un autre.",
        icon: 'vr',
      },
      {
        number: '04', year: '2043', field: 'Robotique', period: '2040 — 2045',
        title: 'L’arbitre d’acier',
        subtitle: 'La décision sportive déléguée aux machines',
        teaser: 'Une décision instantanée, identique pour tous les spectateurs.',
        description: "Des robots arbitres observent la partie sous tous les angles à la fois. La controverse disparaît au profit d'une décision immédiate, reproductible, acceptable par les deux camps.",
        objectName: 'L’arbitre d’acier',
        objectDescription: "Une petite silhouette articulée, debout sur son support, dont les deux yeux lumineux ne clignent jamais. Elle ne juge pas : elle enregistre, puis répond.",
        icon: 'robotref',
      },
    ],
  },
  {
    id: 'space',
    index: 'IV',
    theme: 'L’espace apprivoisé',
    exhibits: [
      {
        number: '01', year: '2036', field: 'Exploration', period: '2033 — 2038',
        title: 'Les mains avant les pas',
        subtitle: 'Des humanoïdes ouvrent la route de l’espace',
        teaser: 'Des robots à forme humaine préparent le terrain avant nous.',
        description: "Avant que l'humain ne pose le pied sur Mars, des robots à forme humaine préparent le terrain, montent les habitats et déplient les antennes. Ils avancent seuls, silencieusement.",
        objectName: 'La main d’éclaireur',
        objectDescription: "Un gant articulé aux doigts fins, de la poussière de régolithe incrustée dans les jointures. Il a monté un habitat avant l'arrivée du premier visiteur.",
        icon: 'space',
      },
      {
        number: '02', year: '2040', field: 'Habitat', period: '2037 — 2042',
        title: 'Le dôme des Pâles',
        subtitle: 'Les premières maisons lunaires durables',
        teaser: 'Un toit transparent, une porte, et l’horizon le plus silencieux du monde.',
        description: "Les habitats lunaires cessent d'être des modules provisoires. On y vit plusieurs saisons, on y cultive, on y reçoit : la Lune devient un lieu, pas une étape.",
        objectName: 'Le dôme transparent',
        objectDescription: "Une demi-sphère de verre posée sur une base de pierre sombre. Une porte minuscule et une lumière chaude suffisent à suggérer toute une vie intérieure.",
        icon: 'habitat',
      },
      {
        number: '03', year: '2044', field: 'Énergie', period: '2041 — 2046',
        title: 'Le cœur compact',
        subtitle: 'La fission miniature alimente les bases',
        teaser: 'Un réacteur de la taille d’une valise, et une base entière s’éclaire.',
        description: "Des réacteurs compacts fournissent une énergie constante là où le soleil manque. Les bases spatiales ne dépendent plus du cycle du jour et de la nuit.",
        objectName: 'Le réacteur compact',
        objectDescription: "Un cylindre sombre ceinturé d'un anneau d'or ponctué de traits. Au centre, un noyau lumineux pulse à peine, comme un cœur retenu.",
        icon: 'reactor',
      },
      {
        number: '04', year: '2047', field: 'Écologie', period: '2044 — 2049',
        title: 'La serre des étoiles',
        subtitle: 'Des écosystèmes clos en route vers Mars',
        teaser: 'Une serre qui se suffit à elle-même, et l’espace devient habitable.',
        description: "Des serres fermées recyclent l'air, l'eau et les déchets assez longtemps pour traverser l'espace. Le voyage ne consomme plus la réserve de départ : il la régénère.",
        objectName: 'La serre spatiale',
        objectDescription: "Une cloche de verre où trois points d'or figurent des graines. Les tiges dessinées à l'intérieur ne cherchent pas le soleil : elles suivent la lumière qu'on leur donne.",
        icon: 'garden',
      },
    ],
  },
]

const TOTAL_PANELS = galleries.length * 4 + 2 // intro + 16 objets + fin
const LAST_PANEL = TOTAL_PANELS - 1

const room = ref<HTMLElement | null>(null)
const scroller = ref<HTMLElement | null>(null)
const selected = ref<Exhibit | null>(null)
const selectedGallery = ref('')
const scrolled = ref(false)
const panelIndex = ref(0)
const galleryIndex = ref(0)
const activeIndex = ref(0)
const airlock = ref<Gallery | null>(null)
let airlockTimers: ReturnType<typeof setTimeout>[] = []

function close() {
  emit('close')
}

function select(exhibit: Exhibit, gallery: Gallery) {
  if (selected.value?.number === exhibit.number && selectedGallery.value === gallery.id) {
    selected.value = null
    return
  }
  selected.value = exhibit
  selectedGallery.value = gallery.id
}

let lockedGallery = -1

function onScroll() {
  const el = scroller.value
  if (!el) return
  const raw = el.scrollLeft / Math.max(1, el.clientWidth)
  scrolled.value = el.scrollLeft > 40
  panelIndex.value = Math.round(raw)

  const p = Math.min(TOTAL_PANELS - 2, Math.max(1, panelIndex.value))
  activeIndex.value = (p - 1) % 4

  // Le thème change dès qu'on quitte la dernière travée, sans attendre
  // d'être arrivé au milieu de la suivante — sauf pendant un saut par sas,
  // où le thème est imposé immédiatement par goToGallery.
  if (lockedGallery < 0) {
    const early = Math.min(TOTAL_PANELS - 2, Math.max(1, Math.ceil(raw)))
    galleryIndex.value = Math.floor((early - 1) / 4)
  }
}

let reduceMotion = false
let wheelLock = false
let wheelTimer: ReturnType<typeof setTimeout> | undefined

function goToPanel(index: number) {
  const el = scroller.value
  if (!el) return
  const target = Math.min(LAST_PANEL, Math.max(0, index))
  el.scrollTo({
    left: target * el.clientWidth,
    behavior: reduceMotion ? 'auto' : 'smooth',
  })
  selected.value = null
}

function clearAirlockTimers() {
  for (const timer of airlockTimers) clearTimeout(timer)
  airlockTimers = []
}

function goToGallery(index: number) {
  const target = Math.min(galleries.length - 1, Math.max(0, index))
  clearAirlockTimers()
  airlock.value = galleries[target]
  // Le fond change immédiatement, pendant que le sas est encore fermé :
  // la porte s'ouvre directement sur la nouvelle salle.
  galleryIndex.value = target
  lockedGallery = target

  // Le sas se referme sur la galerie qu'on quitte puis s'ouvre sur la suivante.
  airlockTimers.push(
    setTimeout(() => goToPanel(target * 4 + 1), reduceMotion ? 0 : 520),
  )
  airlockTimers.push(
    setTimeout(() => {
      airlock.value = null
      lockedGallery = -1
    }, reduceMotion ? 40 : 1120),
  )
}

// Un geste de molette = un panneau entier, malgré l'accroche horizontale.
function onWheel(event: WheelEvent) {
  const el = scroller.value
  if (!el || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
  event.preventDefault()
  if (wheelLock) return
  const target = panelIndex.value + (event.deltaY > 0 ? 1 : -1)
  if (target < 0 || target > LAST_PANEL) return
  wheelLock = true
  goToPanel(target)
  wheelTimer = setTimeout(() => {
    wheelLock = false
  }, reduceMotion ? 80 : 520)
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

let bayObserver: IntersectionObserver | undefined

onMounted(async () => {
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  scroller.value?.addEventListener('wheel', onWheel, { passive: false })
  await nextTick()

  if (!reduceMotion && 'IntersectionObserver' in window && scroller.value) {
    bayObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle('is-visible', entry.isIntersecting)
        }
      },
      { root: scroller.value, threshold: 0.35 },
    )
    scroller.value.querySelectorAll('.bay').forEach((bay) => bayObserver?.observe(bay))
  } else {
    scroller.value?.querySelectorAll('.bay').forEach((bay) => bay.classList.add('is-visible'))
  }

  room.value?.focus({ preventScroll: true })
})

onBeforeUnmount(() => {
  scroller.value?.removeEventListener('wheel', onWheel)
  bayObserver?.disconnect()
  if (wheelTimer) clearTimeout(wheelTimer)
  clearAirlockTimers()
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
    <Transition name="backdrop">
      <GalleryBackdrop
        :key="galleries[galleryIndex].id"
        class="room__art"
        :theme="galleries[galleryIndex].id"
        :id="galleries[galleryIndex].id"
      />
    </Transition>

    <button class="room__exit" type="button" @click="close">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        <path d="M19 12H5m6-6-6 6 6 6" />
      </svg>
      Retour au hall
    </button>

    <Transition name="airlock">
      <GalleryAirlock
        v-if="airlock"
        :index="airlock.index"
        :theme="airlock.theme"
        :icon="airlock.id"
      />
    </Transition>

    <p v-if="scrolled" class="room__gallery-name" aria-hidden="true">
      Galerie {{ galleries[galleryIndex].index }} · {{ galleries[galleryIndex].theme }}
    </p>

    <div ref="scroller" class="room__scroll" @scroll.passive="onScroll">
      <header class="room__intro">
        <div>
          <p class="eyebrow">Rez-de-chaussée · Galerie prospective</p>
          <h2 id="room-title" class="room__title">Quatre galeries, seize futurs possibles</h2>
          <p id="room-hint" class="room__hint">
            Faites défiler vers la droite pour parcourir les salles. Choisissez un objet pour lire son cartel.
          </p>
        </div>
        <p class="room__scroll-cue" :class="{ 'is-hidden': scrolled }" aria-hidden="true">
          Défiler <span>→</span>
        </p>
      </header>

      <template v-for="gallery in galleries" :key="gallery.id">
        <section v-for="exhibit in gallery.exhibits" :key="`${gallery.id}-${exhibit.number}`" class="bay">
          <div class="bay__text">
            <p class="bay__meta">
              <span>Galerie {{ gallery.index }}</span>
              <span class="bay__sep" aria-hidden="true">·</span>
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
            :aria-label="`Galerie ${gallery.index}, objet ${exhibit.number} : ${exhibit.objectName}`"
            :aria-pressed="selected?.number === exhibit.number && selectedGallery === gallery.id"
            @click="select(exhibit, gallery)"
          >
            <span class="bay__niche" aria-hidden="true"></span>
            <ExhibitObject :type="exhibit.icon" :number="exhibit.number" />
            <span class="bay__dome" aria-hidden="true">
              <span class="bay__dome-shine"></span>
            </span>
            <span class="bay__object-label">
              <span class="bay__object-number">{{ exhibit.number }}</span>
              {{ exhibit.objectName }}
            </span>
            <span class="bay__inventory" aria-hidden="true">Inv. {{ exhibit.year }}–{{ exhibit.number }}</span>
          </button>
        </section>
      </template>

      <footer class="room__end">
        <p class="eyebrow">Fin de la galerie</p>
        <h3 class="room__end-title">La suite reste à écrire.</h3>
        <p class="room__end-text">
          Ces seize événements sont des projections fictives, présentées comme une exposition.
        </p>
        <button type="button" @click="close">Retour au hall</button>
      </footer>
    </div>

    <nav class="room__nav" aria-label="Navigation dans la galerie">
      <div class="room__gallery-nav" role="group" aria-label="Choisir une galerie">
        <button
          v-for="(gallery, i) in galleries"
          :key="gallery.id"
          type="button"
          :class="{ 'is-active': galleryIndex === i }"
          :aria-label="`Galerie ${gallery.index} : ${gallery.theme}`"
          :aria-current="galleryIndex === i ? 'true' : undefined"
          @click="goToGallery(i)"
        >
          {{ gallery.index }}
        </button>
      </div>
      <div class="room__pager">
        <button type="button" aria-label="Panneau précédent" :disabled="panelIndex === 0" @click="goToPanel(panelIndex - 1)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19 12H5m6-6-6 6 6 6" /></svg>
        </button>
        <span class="room__counter" aria-live="polite">
          {{ String(activeIndex + 1).padStart(2, '0') }} / 04
        </span>
        <button type="button" aria-label="Panneau suivant" :disabled="panelIndex === LAST_PANEL" @click="goToPanel(panelIndex + 1)">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>
        </button>
      </div>
    </nav>

    <Transition name="cartel">
      <article v-if="selected" :key="`${selectedGallery}-${selected.number}`" class="cartel" aria-live="polite">
        <button class="cartel__close" type="button" aria-label="Fermer le cartel" @click="selected = null">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true" focusable="false">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
        <p class="cartel__institution">Musée numérique · Collection prospective</p>
        <p v-if="selected.badge" class="cartel__badge">{{ selected.badge }}</p>
        <p class="cartel__meta">
          Galerie {{ galleries[galleryIndex].index }} · Cartel {{ selected.number }} · {{ selected.year }} · {{ selected.field }}
        </p>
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
          <div><dt>Période</dt><dd>{{ selected.period }}</dd></div>
          <div><dt>Domaine</dt><dd>{{ selected.field }}</dd></div>
        </dl>
      </article>
    </Transition>
  </div>
</template>
