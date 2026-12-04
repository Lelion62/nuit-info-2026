<script setup lang="ts">
// Allée menant au tableau : couloir sombre en perspective à un point de fuite,
// mur du fond éclairé par une lumière rasante et tableau encadré d'or dont la
// toile évoque le jeu visé — simple dessin original, sans lien de code avec le
// jeu lui-même.

withDefaults(defineProps<{ game?: 'maze' | 'roulette' }>(), { game: 'maze' })

// Mini-labyrinthe : tracé original (murs en points, entrée marquée d'or).
const mazeWalls = [
  'M760 380 H840',
  'M760 380 V420 H790 V450 H760 V480',
  'M840 380 V410 H810 V440 H840 V480',
  'M760 480 H790',
  'M840 480 H810',
  'M775 465 H825',
  'M790 405 H820',
]
</script>

<template>
  <svg
    class="gallery-art"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="gallery-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2C2720" />
        <stop offset="60%" stop-color="#1C1915" />
        <stop offset="100%" stop-color="#12100D" />
      </linearGradient>
      <linearGradient id="gallery-endwall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3A342B" />
        <stop offset="100%" stop-color="#241F19" />
      </linearGradient>
      <linearGradient id="gallery-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#2A2620" />
        <stop offset="100%" stop-color="#0E0C0A" />
      </linearGradient>
      <linearGradient id="gallery-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E6C684" />
        <stop offset="55%" stop-color="#D4AF6A" />
        <stop offset="100%" stop-color="#8A6A34" />
      </linearGradient>
      <linearGradient id="gallery-canvas" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#10161C" />
        <stop offset="100%" stop-color="#070A0D" />
      </linearGradient>
      <radialGradient id="gallery-sconce" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.8" />
        <stop offset="55%" stop-color="#D4AF6A" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="gallery-pool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.4" />
        <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="gallery-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.22" />
        <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
      </linearGradient>
      <filter id="gallery-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="12" />
      </filter>
    </defs>

    <!-- Toute la scène zoome autour du centre du tableau (origine 800×432) -->
    <g class="gallery-scene">
    <!-- Couloir : murs latéraux convergents et plafond -->
    <rect width="1600" height="900" fill="#0B0A08" />
    <polygon points="0,0 520,210 520,700 0,900" fill="url(#gallery-wall)" />
    <polygon points="1600,0 1080,210 1080,700 1600,900" fill="url(#gallery-wall)" />
    <polygon points="0,0 520,210 1080,210 1600,0" fill="#15120F" />

    <!-- Cimaises : filets dorés discrets sur les murs latéraux -->
    <g stroke="#B08D57" stroke-width="2" fill="none" opacity="0.22">
      <path d="M120 240 L520 300" />
      <path d="M120 520 L520 560" />
      <path d="M1480 240 L1080 300" />
      <path d="M1480 520 L1080 560" />
    </g>

    <!-- Mur du fond -->
    <rect x="520" y="210" width="560" height="490" fill="url(#gallery-endwall)" />

    <!-- Applique au-dessus du tableau et faisceau de lumière rasante -->
    <line x1="800" y1="268" x2="800" y2="296" stroke="#B08D57" stroke-width="2.5" />
    <circle cx="800" cy="302" r="7" fill="#F7E4B8" opacity="0.9" />
    <ellipse class="gallery-breathe" cx="800" cy="306" rx="110" ry="64" fill="url(#gallery-sconce)" />
    <polygon points="768,312 832,312 900,560 700,560" fill="url(#gallery-beam)" />

    <!-- Tableau : cadre doré, toile sombre, labyrinthe glacé en aperçu -->
    <g>
      <rect x="668" y="330" width="264" height="204" fill="#0B0906" opacity="0.55" filter="url(#gallery-blur)" />
      <rect x="680" y="342" width="240" height="180" rx="4" fill="url(#gallery-gold)" />
      <rect x="696" y="358" width="208" height="148" rx="2" fill="url(#gallery-canvas)" />
      <!-- Variante labyrinthe glacé : murs bleutés, entrée et sortie marquées -->
      <g v-if="$props.game === 'maze'">
        <g fill="none" stroke="#9FC4D8" stroke-width="5" stroke-linecap="square" opacity="0.85">
          <path v-for="(wall, i) in mazeWalls" :key="`wall-${i}`" :d="wall" />
        </g>
        <circle cx="760" cy="480" r="6" fill="#E6C684" opacity="0.95" />
        <circle cx="840" cy="380" r="4" fill="#CFE6F2" opacity="0.7" />
      </g>
      <!-- Variante guichet : comptoir, volet et panneau — on y reçoit ses points -->
      <g v-else>
        <rect x="716" y="384" width="168" height="76" fill="#0E0C0A" />
        <rect x="716" y="384" width="168" height="38" fill="#4A4337" />
        <line v-for="n in 4" :key="`shutter-${n}`" x1="716" :y1="384 + n * 8" x2="884" :y2="384 + n * 8" stroke="#2A2620" stroke-width="1.5" />
        <rect x="712" y="458" width="176" height="12" fill="#332D25" />
        <line x1="712" y1="458" x2="888" y2="458" stroke="#D4AF6A" stroke-width="1.5" opacity="0.7" />
        <circle cx="800" cy="380" r="4.5" fill="#F0D9A6" opacity="0.9" />
        <ellipse cx="800" cy="384" rx="26" ry="10" fill="url(#gallery-sconce)" opacity="0.7" />
        <rect x="752" y="416" width="96" height="24" fill="#191511" stroke="#B08D57" stroke-width="1.5" />
        <text
          x="800"
          y="432"
          text-anchor="middle"
          fill="#D4AF6A"
          font-family="Inter, system-ui, sans-serif"
          font-size="11"
          font-weight="600"
          letter-spacing="3"
        >
          GUICHET
        </text>
      </g>
      <rect x="696" y="358" width="208" height="10" fill="#F0D9A6" opacity="0.12" />
    </g>

    <!-- Sol, joints convergents et flaque de lumière sous le tableau -->
    <polygon points="0,900 520,700 1080,700 1600,900" fill="url(#gallery-floor)" />
    <g stroke="#B08D57" stroke-width="1.5" fill="none" opacity="0.16">
      <path d="M800 700 L0 900" />
      <path d="M800 700 L400 900" />
      <path d="M800 700 L1200 900" />
      <path d="M800 700 L1600 900" />
      <path d="M0 800 H1600" />
      <path d="M0 852 H1600" />
    </g>
    <ellipse cx="800" cy="740" rx="200" ry="56" fill="url(#gallery-pool)" filter="url(#gallery-blur)" />

    <!-- Reflet discret du tableau sur le sol ciré -->
    <rect x="712" y="708" width="176" height="52" fill="url(#gallery-beam)" opacity="0.35" filter="url(#gallery-blur)" />
    </g>
  </svg>
</template>
