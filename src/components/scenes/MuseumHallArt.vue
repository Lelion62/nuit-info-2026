<script setup lang="ts">
const columns = [80, 240, 400]
const sconces = [470, 1130]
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
      Grand hall de musée original : couloir central au rez-de-chaussée et deux escaliers symétriques à gauche et à droite
    </title>

    <defs>
      <linearGradient id="hall-wall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#3A342A" />
        <stop offset="100%" stop-color="#1C1A17" />
      </linearGradient>
      <linearGradient id="hall-floor" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#4A4337" />
        <stop offset="100%" stop-color="#15130F" />
      </linearGradient>
      <linearGradient id="hall-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D4AF6A" />
        <stop offset="100%" stop-color="#8A6A34" />
      </linearGradient>
      <radialGradient id="hall-light" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#D4AF6A" stop-opacity="0.5" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </radialGradient>
    </defs>

    <rect width="1600" height="900" fill="#15130F" />

    <!-- Murs en perspective -->
    <polygon points="0,0 620,180 620,700 0,900" fill="url(#hall-wall)" />
    <polygon points="1600,0 980,180 980,700 1600,900" fill="url(#hall-wall)" />
    <polygon points="0,0 620,180 980,180 1600,0" fill="#26221C" />
    <rect x="620" y="180" width="360" height="520" fill="#100E0C" />

    <!-- Couloir central lumineux -->
    <ellipse cx="800" cy="560" rx="190" ry="250" fill="url(#hall-light)" />
    <path d="M700 700 V420 Q800 340 900 420 V700 Z" fill="#1C1A17" stroke="url(#hall-gold)" stroke-width="4" />
    <rect x="760" y="520" width="80" height="180" fill="#D4AF6A" opacity="0.18" />

    <!-- Sol et dallage -->
    <polygon points="0,900 620,700 980,700 1600,900" fill="url(#hall-floor)" />
    <g stroke="#8E8068" stroke-width="1" opacity="0.25">
      <line x1="800" y1="700" x2="100" y2="900" />
      <line x1="800" y1="700" x2="400" y2="900" />
      <line x1="800" y1="700" x2="1200" y2="900" />
      <line x1="800" y1="700" x2="1500" y2="900" />
      <line x1="0" y1="850" x2="1600" y2="850" />
      <line x1="180" y1="800" x2="1420" y2="800" />
      <line x1="340" y1="750" x2="1260" y2="750" />
    </g>

    <!-- Colonnes et braseros (symétrie par miroir) -->
    <g>
      <g v-for="x in columns" :key="x">
        <rect :x="x" y="180" width="46" height="520" fill="#6B6152" />
        <rect :x="x" y="180" width="12" height="520" fill="#B3A488" opacity="0.3" />
        <rect :x="x - 10" y="168" width="66" height="16" fill="url(#hall-gold)" opacity="0.7" />
        <rect :x="x - 10" y="698" width="66" height="16" fill="url(#hall-gold)" opacity="0.7" />
      </g>
      <circle v-for="x in sconces" :key="`light-${x}`" :cx="x" cy="420" r="70" fill="url(#hall-light)" />
      <rect v-for="x in sconces" :key="`sconce-${x}`" :x="x - 4" y="400" width="8" height="36" fill="url(#hall-gold)" />
    </g>
    <g transform="translate(1600,0) scale(-1,1)">
      <g v-for="x in columns" :key="`mirror-${x}`">
        <rect :x="x" y="180" width="46" height="520" fill="#6B6152" />
        <rect :x="x" y="180" width="12" height="520" fill="#B3A488" opacity="0.3" />
        <rect :x="x - 10" y="168" width="66" height="16" fill="url(#hall-gold)" opacity="0.7" />
        <rect :x="x - 10" y="698" width="66" height="16" fill="url(#hall-gold)" opacity="0.7" />
      </g>
      <circle v-for="x in sconces" :key="`mirror-light-${x}`" :cx="x" cy="420" r="70" fill="url(#hall-light)" />
      <rect v-for="x in sconces" :key="`mirror-sconce-${x}`" :x="x - 4" y="400" width="8" height="36" fill="url(#hall-gold)" />
    </g>

    <!-- Escalier gauche -->
    <g>
      <rect v-for="i in 9" :key="i" :x="120 + (i - 1) * 52" :y="700 + (9 - i) * 14" width="110" height="14" fill="#3A342A" stroke="#8E8068" stroke-width="1" opacity="0.95" />
      <polygon points="120,826 588,700 588,900 120,900" fill="#221E19" opacity="0.9" />
    </g>

    <!-- Escalier droit (miroir) -->
    <g transform="translate(1600,0) scale(-1,1)">
      <rect v-for="i in 9" :key="`right-${i}`" :x="120 + (i - 1) * 52" :y="700 + (9 - i) * 14" width="110" height="14" fill="#3A342A" stroke="#8E8068" stroke-width="1" opacity="0.95" />
      <polygon points="120,826 588,700 588,900 120,900" fill="#221E19" opacity="0.9" />
    </g>

    <!-- Cordons de velours bordeaux -->
    <path d="M120 830 Q360 780 560 720" fill="none" stroke="#6E2A3A" stroke-width="8" stroke-linecap="round" />
    <path d="M1480 830 Q1240 780 1040 720" fill="none" stroke="#6E2A3A" stroke-width="8" stroke-linecap="round" />

    <!-- Caissons au plafond -->
    <g stroke="#B08D57" stroke-width="2" opacity="0.25" fill="none">
      <rect x="120" y="60" width="180" height="70" />
      <rect x="400" y="100" width="160" height="60" />
      <rect x="1040" y="100" width="160" height="60" />
      <rect x="1300" y="60" width="180" height="70" />
    </g>
  </svg>
</template>
