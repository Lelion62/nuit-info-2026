<script setup lang="ts">
// Perspective à un point de fuite : les colonnes et les marches rapprochées
// sont plus grandes que celles proches du fond.
const columns = [
  { x: 30, y: 150, w: 104, h: 650 },
  { x: 235, y: 205, w: 66, h: 545 },
  { x: 432, y: 250, w: 38, h: 475 },
]

// Perspective à un point de fuite : les marches rapprochées sont plus grandes
// que celles proches du fond. Le style est soigné : giron de marche en
// dégradé, nez contrasté et arête dorée fine sur chaque contremarche.
const steps = Array.from({ length: 9 }, (_, i) => ({
  x: 70 + i * 58,
  y: 832 - i * 15,
  w: 252 - i * 17,
  h: 19 - i * 0.9,
}))

const sconces = [470, 1130]
const galleryMarkers = [1, 2, 3, 4]
</script>

<template>
  <svg
    class="hall-art"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    role="img"
    aria-labelledby="hall-art-title"
  >
    <title id="hall-art-title">
      Grand hall de musée original en perspective : couloir central au rez-de-chaussée, deux escaliers symétriques et quatre cartels d’exposition numérotés de un à quatre
    </title>

    <defs>
      <linearGradient id="hall-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6B6152" />
        <stop offset="45%" stop-color="#413A30" />
        <stop offset="100%" stop-color="#1C1915" />
      </linearGradient>
      <linearGradient id="hall-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6B6152" />
        <stop offset="55%" stop-color="#3A342B" />
        <stop offset="100%" stop-color="#15120F" />
      </linearGradient>
      <linearGradient id="hall-column" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#393329" />
        <stop offset="35%" stop-color="#A89A80" />
        <stop offset="60%" stop-color="#C4B8A0" />
        <stop offset="100%" stop-color="#4A4337" />
      </linearGradient>
      <linearGradient id="hall-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E6C684" />
        <stop offset="55%" stop-color="#D4AF6A" />
        <stop offset="100%" stop-color="#8A6A34" />
      </linearGradient>
      <radialGradient id="hall-light" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.62" />
        <stop offset="55%" stop-color="#D4AF6A" stop-opacity="0.2" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </radialGradient>
      <linearGradient id="hall-reflection" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D4AF6A" stop-opacity="0.4" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="hall-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.24" />
        <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="hall-step" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#8A7D68" />
        <stop offset="100%" stop-color="#6E6350" />
      </linearGradient>
      <radialGradient id="hall-pool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.36" />
        <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
      </radialGradient>
      <filter id="hall-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="14" />
      </filter>
      <clipPath id="hall-floor-clip">
        <polygon points="0,900 620,700 980,700 1600,900" />
      </clipPath>
      <clipPath id="hall-ceiling-clip">
        <polygon points="0,0 620,180 980,180 1600,0" />
      </clipPath>
    </defs>

    <rect width="1600" height="900" fill="#15120F" />

    <!-- Murs latéraux et plafond convergeant vers le fond -->
    <polygon points="0,0 620,180 620,700 0,900" fill="url(#hall-wall)" />
    <polygon points="1600,0 980,180 980,700 1600,900" fill="url(#hall-wall)" />
    <polygon points="0,0 620,180 980,180 1600,0" fill="#2C2720" />

    <g clip-path="url(#hall-ceiling-clip)" stroke="#B08D57" stroke-width="2" opacity="0.3" fill="none">
      <line x1="800" y1="430" x2="0" y2="0" />
      <line x1="800" y1="430" x2="1600" y2="0" />
      <line x1="800" y1="430" x2="400" y2="0" />
      <line x1="800" y1="430" x2="1200" y2="0" />
      <path d="M0 60 H1600" />
      <path d="M120 120 H1480" />
      <path d="M250 165 H1350" />
    </g>

    <!-- Panneaux muraux en perspective -->
    <g stroke="#B08D57" stroke-width="2" opacity="0.16" fill="none">
      <line x1="180" y1="0" x2="620" y2="180" />
      <line x1="420" y1="0" x2="620" y2="180" />
      <line x1="1420" y1="0" x2="980" y2="180" />
      <line x1="1180" y1="0" x2="980" y2="180" />
    </g>

    <!-- Cartels du rez-de-chaussée : repères des quatre expositions -->
    <g aria-hidden="true">
      <g v-for="(n, i) in galleryMarkers" :key="`marker-left-${n}`">
        <rect :x="520" :y="392 + i * 74" width="64" height="52" rx="1" fill="#191511" stroke="#B08D57" stroke-width="1.5" opacity="0.9" />
        <line :x1="530" :y1="404 + i * 74" :x2="574" :y2="404 + i * 74" stroke="#D4AF6A" stroke-width="1.5" opacity="0.7" />
        <text :x="552" :y="429 + i * 74" text-anchor="middle" fill="#D4AF6A" font-family="Inter, system-ui, sans-serif" font-size="15" letter-spacing="2">{{ String(n).padStart(2, '0') }}</text>
      </g>
      <g transform="translate(1600,0) scale(-1,1)">
        <g v-for="(n, i) in galleryMarkers" :key="`marker-right-${n}`">
          <rect :x="520" :y="392 + i * 74" width="64" height="52" rx="1" fill="#191511" stroke="#B08D57" stroke-width="1.5" opacity="0.9" />
          <line :x1="530" :y1="404 + i * 74" :x2="574" :y2="404 + i * 74" stroke="#D4AF6A" stroke-width="1.5" opacity="0.7" />
          <text :x="552" :y="429 + i * 74" text-anchor="middle" fill="#D4AF6A" font-family="Inter, system-ui, sans-serif" font-size="15" letter-spacing="2">{{ String(n).padStart(2, '0') }}</text>
        </g>
      </g>
    </g>

    <!-- Fond : couloir voûté, arches emboîtées et lumière chaude -->
    <rect x="620" y="180" width="360" height="520" fill="#12100D" />
    <g>
      <rect x="636" y="330" width="34" height="120" rx="17" fill="#0E0C0A" stroke="#B08D57" stroke-width="1.5" />
      <circle cx="653" cy="390" r="10" fill="#F0D9A6" opacity="0.55" />
      <rect x="930" y="330" width="34" height="120" rx="17" fill="#0E0C0A" stroke="#B08D57" stroke-width="1.5" />
      <circle cx="947" cy="390" r="10" fill="#F0D9A6" opacity="0.55" />
    </g>
    <ellipse class="hall-breathe" cx="800" cy="520" rx="230" ry="290" fill="url(#hall-light)" />

    <!-- Faisceau de lumière tombant du fond vers le sol -->
    <polygon points="762,430 838,430 980,740 620,740" fill="url(#hall-beam)" />

    <path d="M690 700 V430 Q800 330 910 430 V700 Z" fill="#191511" stroke="url(#hall-gold)" stroke-width="5" />
    <path d="M712 700 V446 Q800 358 888 446 V700 Z" fill="#28231C" stroke="#8A6A34" stroke-width="2" />
    <path d="M734 700 V462 Q800 386 866 462 V700 Z" fill="#352E25" stroke="#B08D57" stroke-width="1.5" opacity="0.85" />
    <path d="M754 700 V478 Q800 410 846 478 V700 Z" fill="#41382D" stroke="#D4AF6A" stroke-width="1" opacity="0.7" />

    <!-- Luminaire suspendu et lueur au bout du couloir -->
    <line x1="800" y1="330" x2="800" y2="382" stroke="#B08D57" stroke-width="2" />
    <ellipse cx="800" cy="386" rx="26" ry="8" fill="url(#hall-gold)" />
    <circle class="hall-breathe" cx="800" cy="398" r="20" fill="#F7E4B8" opacity="0.9" />
    <rect x="782" y="520" width="36" height="180" fill="#F0D9A6" opacity="0.22" filter="url(#hall-blur)" />

    <!-- Flotte de poussière dans la lumière -->
    <g fill="#F7E4B8" opacity="0.55">
      <circle cx="742" cy="520" r="2" />
      <circle cx="858" cy="486" r="1.5" />
      <circle cx="776" cy="602" r="2" />
      <circle cx="836" cy="640" r="1.5" />
      <circle cx="800" cy="560" r="1.5" />
    </g>

    <!-- Sol, dallage et reflets -->
    <polygon points="0,900 620,700 980,700 1600,900" fill="url(#hall-floor)" />
    <g clip-path="url(#hall-floor-clip)" stroke="#C4B8A0" stroke-width="1.5" opacity="0.26">
      <line x1="800" y1="430" x2="0" y2="900" />
      <line x1="800" y1="430" x2="320" y2="900" />
      <line x1="800" y1="430" x2="1280" y2="900" />
      <line x1="800" y1="430" x2="1600" y2="900" />
      <path d="M0 760 H1600" />
      <path d="M0 810 H1600" />
      <path d="M0 865 H1600" />
    </g>
    <ellipse cx="800" cy="755" rx="130" ry="70" fill="url(#hall-reflection)" filter="url(#hall-blur)" />
    <ellipse class="hall-breathe" cx="800" cy="772" rx="185" ry="64" fill="url(#hall-pool)" />

    <!-- Colonnes à volume (gauche + miroir) -->
    <g>
      <g v-for="(col, i) in columns" :key="i">
        <ellipse :cx="col.x + col.w / 2" :cy="col.y + col.h" :rx="col.w * 0.8" :ry="col.w * 0.18" fill="#000" opacity="0.35" />
        <rect :x="col.x" :y="col.y" :width="col.w" :height="col.h" fill="url(#hall-column)" />
        <line v-for="f in 4" :key="f" :x1="col.x + col.w * (0.18 + f * 0.18)" :y1="col.y + 8" :x2="col.x + col.w * (0.18 + f * 0.18)" :y2="col.y + col.h - 8" stroke="#1C1814" stroke-width="1.5" opacity="0.3" />
        <ellipse :cx="col.x + col.w / 2" :cy="col.y" :rx="col.w * 0.7" :ry="col.w * 0.16" fill="url(#hall-gold)" opacity="0.85" />
        <ellipse :cx="col.x + col.w / 2" :cy="col.y + col.h" :rx="col.w * 0.7" :ry="col.w * 0.16" fill="url(#hall-gold)" opacity="0.7" />
      </g>
      <g v-for="(x, i) in sconces" :key="`light-${i}`">
        <circle :cx="x" cy="370" r="95" fill="url(#hall-light)" />
        <rect :x="x - 5" y="348" width="10" height="42" fill="url(#hall-gold)" />
        <circle :cx="x" cy="364" r="10" fill="#F7E4B8" opacity="0.9" />
        <ellipse :cx="x" cy="820" rx="52" ry="86" fill="url(#hall-reflection)" filter="url(#hall-blur)" />
      </g>
    </g>
    <g transform="translate(1600,0) scale(-1,1)">
      <g v-for="(col, i) in columns" :key="`mirror-col-${i}`">
        <ellipse :cx="col.x + col.w / 2" :cy="col.y + col.h" :rx="col.w * 0.8" :ry="col.w * 0.18" fill="#000" opacity="0.35" />
        <rect :x="col.x" :y="col.y" :width="col.w" :height="col.h" fill="url(#hall-column)" />
        <line v-for="f in 4" :key="f" :x1="col.x + col.w * (0.18 + f * 0.18)" :y1="col.y + 8" :x2="col.x + col.w * (0.18 + f * 0.18)" :y2="col.y + col.h - 8" stroke="#1C1814" stroke-width="1.5" opacity="0.3" />
        <ellipse :cx="col.x + col.w / 2" :cy="col.y" :rx="col.w * 0.7" :ry="col.w * 0.16" fill="url(#hall-gold)" opacity="0.85" />
        <ellipse :cx="col.x + col.w / 2" :cy="col.y + col.h" :rx="col.w * 0.7" :ry="col.w * 0.16" fill="url(#hall-gold)" opacity="0.7" />
      </g>
      <g v-for="(x, i) in sconces" :key="`mirror-light-${i}`">
        <circle :cx="x" cy="370" r="95" fill="url(#hall-light)" />
        <rect :x="x - 5" y="348" width="10" height="42" fill="url(#hall-gold)" />
        <circle :cx="x" cy="364" r="10" fill="#F7E4B8" opacity="0.9" />
        <ellipse :cx="x" cy="820" rx="52" ry="86" fill="url(#hall-reflection)" filter="url(#hall-blur)" />
      </g>
    </g>

    <!-- Escaliers en trompe-l'œil : marches qui rétrécissent vers le fond -->
    <g>
      <g v-for="(step, i) in steps" :key="i">
        <polygon
          :points="`${step.x},${step.y} ${step.x + step.w},${step.y - 8} ${step.x + step.w - 14},${step.y - 8 - step.h} ${step.x + 14},${step.y - step.h}`"
          fill="url(#hall-step)"
        />
        <polygon
          :points="`${step.x + 14},${step.y - step.h} ${step.x + step.w - 14},${step.y - 8 - step.h} ${step.x + step.w - 14},${step.y - 4 - step.h} ${step.x + 14},${step.y + 4 - step.h}`"
          fill="#332D25"
        />
        <line :x1="step.x + 14" :y1="step.y - step.h" :x2="step.x + step.w - 14" :y2="step.y - 8 - step.h" stroke="#D4AF6A" stroke-width="2.5" opacity="0.55" />
        <line :x1="step.x + 14" :y1="step.y + 4 - step.h" :x2="step.x + step.w - 14" :y2="step.y - step.h" stroke="#1C1814" stroke-width="1" opacity="0.4" />
      </g>
      <path d="M70 770 L600 650" fill="none" stroke="url(#hall-gold)" stroke-width="6" stroke-linecap="round" opacity="0.85" />
      <rect v-for="i in 5" :key="`post-${i}`" :x="100 + i * 110" :y="740 - i * 22" width="8" height="70" fill="#B08D57" opacity="0.8" />
      <polygon points="60,840 600,700 600,900 60,900" fill="#1A1612" opacity="0.85" />
    </g>
    <g transform="translate(1600,0) scale(-1,1)">
      <g v-for="(step, i) in steps" :key="`mirror-step-${i}`">
        <polygon
          :points="`${step.x},${step.y} ${step.x + step.w},${step.y - 8} ${step.x + step.w - 14},${step.y - 8 - step.h} ${step.x + 14},${step.y - step.h}`"
          fill="url(#hall-step)"
        />
        <polygon
          :points="`${step.x + 14},${step.y - step.h} ${step.x + step.w - 14},${step.y - 8 - step.h} ${step.x + step.w - 14},${step.y - 4 - step.h} ${step.x + 14},${step.y + 4 - step.h}`"
          fill="#332D25"
        />
        <line :x1="step.x + 14" :y1="step.y - step.h" :x2="step.x + step.w - 14" :y2="step.y - 8 - step.h" stroke="#D4AF6A" stroke-width="2.5" opacity="0.55" />
        <line :x1="step.x + 14" :y1="step.y + 4 - step.h" :x2="step.x + step.w - 14" :y2="step.y - step.h" stroke="#1C1814" stroke-width="1" opacity="0.4" />
      </g>
      <path d="M70 770 L600 650" fill="none" stroke="url(#hall-gold)" stroke-width="6" stroke-linecap="round" opacity="0.85" />
      <rect v-for="i in 5" :key="`mirror-post-${i}`" :x="100 + i * 110" :y="740 - i * 22" width="8" height="70" fill="#B08D57" opacity="0.8" />
      <polygon points="60,840 600,700 600,900 60,900" fill="#1A1612" opacity="0.85" />
    </g>

    <!-- Cordons de velours et potelets -->
    <path d="M120 830 Q360 780 560 720" fill="none" stroke="#6E2A3A" stroke-width="9" stroke-linecap="round" />
    <path d="M1480 830 Q1240 780 1040 720" fill="none" stroke="#6E2A3A" stroke-width="9" stroke-linecap="round" />
    <g fill="url(#hall-gold)">
      <rect x="112" y="824" width="16" height="52" rx="4" />
      <rect x="552" y="714" width="16" height="52" rx="4" />
      <rect x="1472" y="824" width="16" height="52" rx="4" />
      <rect x="1032" y="714" width="16" height="52" rx="4" />
    </g>
  </svg>
</template>
