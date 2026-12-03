<script setup lang="ts">
const columns = [300, 450, 600, 1000, 1150, 1300]
const windows = [375, 525, 1075, 1225]
const stars = [
  { x: 140, y: 120, r: 2, o: 0.7 },
  { x: 380, y: 80, r: 1.5, o: 0.5 },
  { x: 620, y: 150, r: 2, o: 0.6 },
  { x: 980, y: 90, r: 1.5, o: 0.5 },
  { x: 1240, y: 140, r: 2, o: 0.7 },
  { x: 1470, y: 70, r: 1.5, o: 0.6 },
]
</script>

<template>
  <svg
    class="facade-art"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    role="img"
    aria-labelledby="facade-art-title"
  >
    <title id="facade-art-title">
      Façade néoclassique originale d'un musée de nuit, avec six colonnes et deux portes centrales dorées
    </title>

    <defs>
      <linearGradient id="facade-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#0B0D12" />
        <stop offset="100%" stop-color="#1C1A17" />
      </linearGradient>
      <linearGradient id="facade-stone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#6B6152" />
        <stop offset="100%" stop-color="#2A2620" />
      </linearGradient>
      <linearGradient id="facade-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#D4AF6A" />
        <stop offset="100%" stop-color="#B08D57" />
      </linearGradient>
      <radialGradient id="facade-glow" cx="50%" cy="65%" r="50%">
        <stop offset="0%" stop-color="#D4AF6A" stop-opacity="0.55" />
        <stop offset="100%" stop-color="#D4AF6A" stop-opacity="0" />
      </radialGradient>
    </defs>

    <!-- Ciel nocturne -->
    <rect width="1600" height="900" fill="url(#facade-sky)" />
    <circle v-for="(star, i) in stars" :key="i" :cx="star.x" :cy="star.y" :r="star.r" fill="#F7F4EC" :opacity="star.o" />

    <!-- Hall lumineux derrière les portes -->
    <ellipse cx="800" cy="640" rx="340" ry="260" fill="url(#facade-glow)" />

    <!-- Bâtiment -->
    <rect x="250" y="280" width="1100" height="440" fill="url(#facade-stone)" />
    <polygon points="250,280 800,120 1350,280" fill="#4A4337" />
    <polygon points="250,280 800,120 1350,280" fill="none" stroke="#B08D57" stroke-width="3" opacity="0.5" />
    <rect x="230" y="280" width="1140" height="38" fill="#393329" />
    <rect x="230" y="314" width="1140" height="8" fill="url(#facade-gold)" opacity="0.65" />

    <!-- Fenêtres éclairées -->
    <rect v-for="x in windows" :key="x" :x="x" y="390" width="50" height="120" rx="24" fill="#D4AF6A" opacity="0.55" />
    <rect v-for="x in windows" :key="`bar-${x}`" :x="x + 24" y="390" width="2" height="120" fill="#1C1A17" opacity="0.6" />

    <!-- Colonnes -->
    <g v-for="x in columns" :key="x">
      <rect :x="x - 32" y="322" width="64" height="18" fill="url(#facade-gold)" opacity="0.75" />
      <rect :x="x - 24" y="340" width="48" height="378" fill="#8A7E68" />
      <rect :x="x - 24" y="340" width="12" height="378" fill="#B3A488" opacity="0.4" />
      <rect :x="x - 32" y="716" width="64" height="18" fill="url(#facade-gold)" opacity="0.7" />
    </g>

    <!-- Bannières bordeaux -->
    <rect x="360" y="350" width="44" height="200" fill="#6E2A3A" />
    <rect x="1196" y="350" width="44" height="200" fill="#6E2A3A" />
    <polygon points="360,550 382,576 404,550" fill="#6E2A3A" />
    <polygon points="1196,550 1218,576 1240,550" fill="#6E2A3A" />

    <!-- Portes centrales -->
    <path d="M700 720 V560 Q800 470 900 560 V720 Z" fill="#12100E" stroke="url(#facade-gold)" stroke-width="6" />
    <rect x="710" y="570" width="84" height="150" fill="#1C1A17" stroke="#B08D57" stroke-width="2" />
    <rect x="806" y="570" width="84" height="150" fill="#1C1A17" stroke="#B08D57" stroke-width="2" />
    <circle cx="786" cy="650" r="5" fill="#D4AF6A" />
    <circle cx="814" cy="650" r="5" fill="#D4AF6A" />
    <rect x="690" y="720" width="220" height="10" fill="url(#facade-gold)" opacity="0.8" />

    <!-- Perron et sol -->
    <rect x="620" y="730" width="360" height="18" fill="#514A3D" />
    <rect x="580" y="748" width="440" height="18" fill="#403A30" />
    <rect x="540" y="766" width="520" height="20" fill="#332E27" />
    <rect y="786" width="1600" height="114" fill="#14120F" />
    <rect x="700" y="786" width="200" height="114" fill="#D4AF6A" opacity="0.06" />
  </svg>
</template>
