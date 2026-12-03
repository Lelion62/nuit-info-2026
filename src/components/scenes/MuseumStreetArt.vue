<script setup lang="ts">
// Avant-plan urbain nocturne : trottoir, bordure pierre, parking vide,
// arbres d'alignement et lampadaires. Perspective à un point de fuite
// alignée sur la façade (VP ≈ 800, 690, à la base des portes).

type Tree = { x: number; s: number; rim: 1 | -1 }
type Lamp = { x: number; dir: 1 | -1 }

// rim : côté éclairé par le lampadaire le plus proche.
const trees: Tree[] = [
  { x: 150, s: 1.15, rim: 1 },
  { x: 430, s: 0.95, rim: -1 },
  { x: 1170, s: 0.95, rim: 1 },
  { x: 1450, s: 1.15, rim: -1 },
]

// dir : orientation du bras vers le centre de la rue.
const lamps: Lamp[] = [
  { x: 300, dir: 1 },
  { x: 1300, dir: -1 },
]

// Places de parking vides : séparateurs convergeant vers le point de fuite,
// avec une bande centrale laissée libre face au perron.
const stalls = [70, 290, 510, 730, 870, 1090, 1310, 1530]

// Joints de dallage du trottoir, légèrement convergents.
const joints = [0, 200, 400, 600, 1000, 1200, 1400, 1600]
</script>

<template>
  <svg
    class="street-art"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient id="street-sidewalk" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3A342B" />
        <stop offset="100%" stop-color="#241F19" />
      </linearGradient>
      <linearGradient id="street-asphalt" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#23201B" />
        <stop offset="100%" stop-color="#0D0B09" />
      </linearGradient>
      <linearGradient id="street-mast" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#14110D" />
        <stop offset="50%" stop-color="#4A4337" />
        <stop offset="100%" stop-color="#14110D" />
      </linearGradient>
      <linearGradient id="street-trunk" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#16130F" />
        <stop offset="50%" stop-color="#4A4337" />
        <stop offset="100%" stop-color="#16130F" />
      </linearGradient>
      <linearGradient id="street-beam" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.3" />
        <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
      </linearGradient>
      <linearGradient id="street-reflection" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D4AF6A" stop-opacity="0.35" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </linearGradient>
      <radialGradient id="street-halo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.85" />
        <stop offset="45%" stop-color="#D4AF6A" stop-opacity="0.28" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="street-pool" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.5" />
        <stop offset="100%" stop-color="#F0D9A6" stop-opacity="0" />
      </radialGradient>
      <filter id="street-blur" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur stdDeviation="10" />
      </filter>
    </defs>

    <!-- Trottoir et dallage -->
    <rect x="0" y="748" width="1600" height="52" fill="url(#street-sidewalk)" />
    <g stroke="#1C1814" stroke-width="1.5">
      <line v-for="x in joints" :key="`joint-${x}`" :x1="x" y1="748" :x2="x + (800 - x) * 0.1" y2="800" opacity="0.35" />
      <line x1="0" y1="766" x2="1600" y2="766" opacity="0.2" />
      <line x1="0" y1="784" x2="1600" y2="784" opacity="0.2" />
    </g>

    <!-- Perron : dernières marches redessinées par-dessus le trottoir -->
    <rect x="580" y="748" width="440" height="18" fill="#464033" />
    <rect x="540" y="766" width="520" height="20" fill="#363027" />
    <rect x="660" y="748" width="280" height="38" fill="url(#street-pool)" opacity="0.25" />

    <!-- Lumière des portes qui se répand sur le trottoir -->
    <ellipse cx="800" cy="796" rx="250" ry="22" fill="url(#street-pool)" opacity="0.5" />

    <!-- Bordure de pierre -->
    <rect x="0" y="800" width="1600" height="4" fill="#8E8068" opacity="0.75" />
    <rect x="0" y="804" width="1600" height="8" fill="#5C5343" />
    <rect x="0" y="812" width="1600" height="3" fill="#000" opacity="0.4" />

    <!-- Chaussée et parking vide -->
    <rect x="0" y="812" width="1600" height="88" fill="url(#street-asphalt)" />
    <g fill="#000" opacity="0.28">
      <ellipse cx="230" cy="858" rx="90" ry="12" />
      <ellipse cx="700" cy="882" rx="130" ry="14" />
      <ellipse cx="1180" cy="862" rx="100" ry="11" />
    </g>
    <path d="M60 822 H1540" stroke="#C4B8A0" stroke-width="2" opacity="0.12" />
    <line
      v-for="x in stalls"
      :key="`stall-${x}`"
      :x1="x"
      y1="900"
      :x2="x + (800 - x) * 0.3"
      y2="822"
      stroke="#C4B8A0"
      stroke-width="3"
      opacity="0.16"
    />

    <!-- Ombres portées des arbres -->
    <ellipse
      v-for="(tree, i) in trees"
      :key="`shadow-${i}`"
      :cx="tree.x - tree.rim * 35"
      cy="806"
      rx="90"
      ry="11"
      fill="#000"
      opacity="0.3"
    />

    <!-- Arbres d'alignement -->
    <g v-for="(tree, i) in trees" :key="`tree-${i}`" class="street-tree" :transform="`translate(${tree.x}, 796) scale(${tree.s})`">
      <path
        d="M-8 4 C-6 -60 -4 -140 -3 -190 L3 -190 C4 -140 6 -60 8 4 Z"
        fill="url(#street-trunk)"
      />
      <path d="M-2 -120 Q10 -150 26 -162" fill="none" stroke="#16130F" stroke-width="4" opacity="0.55" />
      <path d="M2 -140 Q-12 -164 -24 -172" fill="none" stroke="#16130F" stroke-width="3.5" opacity="0.45" />
      <g class="street-tree__crown" :style="{ animationDelay: `${i * -1.9}s` }">
        <ellipse cx="0" cy="-240" rx="95" ry="62" fill="#1D211A" />
        <ellipse cx="-38" cy="-205" rx="60" ry="42" fill="#232820" />
        <ellipse cx="42" cy="-208" rx="62" ry="44" fill="#191D16" />
        <ellipse cx="0" cy="-252" rx="70" ry="40" fill="#262C22" opacity="0.85" />
        <ellipse class="street-tree__rim" :cx="tree.rim * 55" cy="-235" rx="40" ry="55" fill="#D4AF6A" opacity="0.14" />
      </g>
    </g>

    <!-- Lampadaires -->
    <g v-for="(lamp, i) in lamps" :key="`lamp-${i}`" class="street-lamp" :transform="`translate(${lamp.x}, 0)`">
      <rect x="-12" y="868" width="24" height="16" rx="2" fill="#2A251E" />
      <rect x="-8" y="860" width="16" height="10" fill="#332D25" />
      <polygon points="-6,868 -3,452 3,452 6,868" fill="url(#street-mast)" />
      <path
        :d="`M0 458 Q ${lamp.dir * 34} 436 ${lamp.dir * 58} 452`"
        fill="none"
        stroke="url(#street-mast)"
        stroke-width="7"
        stroke-linecap="round"
      />
      <polygon
        :points="`${lamp.dir * 58 - 10},458 ${lamp.dir * 58 + 10},458 ${lamp.dir * 58 + 85},826 ${lamp.dir * 58 - 85},826`"
        fill="url(#street-beam)"
      />
      <ellipse class="street-lamp__pool" :cx="lamp.dir * 58" cy="830" rx="135" ry="24" fill="url(#street-pool)" opacity="0.55" />
      <rect
        :x="lamp.dir * 58 - 9"
        y="816"
        width="18"
        height="58"
        fill="url(#street-reflection)"
        opacity="0.5"
        filter="url(#street-blur)"
      />
      <ellipse
        class="street-lamp__halo"
        :cx="lamp.dir * 58"
        cy="452"
        rx="85"
        ry="70"
        fill="url(#street-halo)"
        :style="{ animationDelay: `${i * -2.3}s` }"
      />
      <rect :x="lamp.dir * 58 - 14" y="444" width="28" height="16" rx="6" fill="#1C1814" stroke="#8A6A34" stroke-width="1.5" />
      <circle :cx="lamp.dir * 58" cy="452" r="7" fill="#F0D9A6" />
    </g>
  </svg>
</template>
