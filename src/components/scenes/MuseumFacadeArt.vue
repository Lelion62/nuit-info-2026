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
        <stop offset="0%" stop-color="#080A0F" />
        <stop offset="55%" stop-color="#14161C" />
        <stop offset="100%" stop-color="#25211B" />
      </linearGradient>
      <linearGradient id="facade-stone" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#7A6F5C" />
        <stop offset="45%" stop-color="#554C3E" />
        <stop offset="100%" stop-color="#2A2620" />
      </linearGradient>
      <linearGradient id="facade-column" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#3B352B" />
        <stop offset="30%" stop-color="#9A8D74" />
        <stop offset="55%" stop-color="#B3A488" />
        <stop offset="100%" stop-color="#4A4337" />
      </linearGradient>
      <linearGradient id="facade-gold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#E6C684" />
        <stop offset="60%" stop-color="#D4AF6A" />
        <stop offset="100%" stop-color="#8A6A34" />
      </linearGradient>
      <radialGradient id="facade-glow" cx="50%" cy="60%" r="55%">
        <stop offset="0%" stop-color="#D4AF6A" stop-opacity="0.62" />
        <stop offset="55%" stop-color="#B08D57" stop-opacity="0.18" />
        <stop offset="100%" stop-color="#B08D57" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="facade-window" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="#F0D9A6" stop-opacity="0.9" />
        <stop offset="100%" stop-color="#B08D57" stop-opacity="0.25" />
      </radialGradient>
      <filter id="facade-blur" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="22" />
      </filter>
    </defs>

    <!-- Ciel nocturne et halo d'ambiance -->
    <rect width="1600" height="900" fill="url(#facade-sky)" />
    <circle v-for="(star, i) in stars" :key="i" :cx="star.x" :cy="star.y" :r="star.r" fill="#F7F4EC" :opacity="star.o" />
    <ellipse cx="800" cy="520" rx="520" ry="330" fill="#D4AF6A" opacity="0.06" filter="url(#facade-blur)" />

    <!-- Lumière chaude derrière les portes -->
    <ellipse cx="800" cy="640" rx="340" ry="270" fill="url(#facade-glow)" />

    <!-- Bâtiment -->
    <rect x="250" y="280" width="1100" height="440" fill="url(#facade-stone)" />
    <rect x="250" y="280" width="1100" height="440" fill="#000" opacity="0.12" />
    <polygon points="250,280 800,120 1350,280" fill="#4A4337" />
    <polygon points="250,280 800,120 1350,280" fill="url(#facade-stone)" opacity="0.45" />
    <polygon points="250,280 800,120 1350,280" fill="none" stroke="#B08D57" stroke-width="3" opacity="0.6" />
    <rect x="230" y="280" width="1140" height="38" fill="#393329" />
    <rect x="230" y="314" width="1140" height="8" fill="url(#facade-gold)" opacity="0.7" />
    <rect x="230" y="318" width="1140" height="18" fill="#000" opacity="0.25" />

    <!-- Fenêtres éclairées -->
    <g v-for="x in windows" :key="x">
      <rect :x="x - 8" y="382" width="66" height="136" rx="33" fill="#0E0C0A" opacity="0.85" />
      <rect :x="x" y="390" width="50" height="120" rx="25" fill="url(#facade-window)" />
      <rect :x="x + 24" y="390" width="2" height="120" fill="#1C1A17" opacity="0.7" />
      <rect :x="x" y="450" width="50" height="2" fill="#1C1A17" opacity="0.5" />
    </g>

    <!-- Colonnes avec cannelures -->
    <g v-for="x in columns" :key="x">
      <rect :x="x - 34" y="322" width="68" height="18" fill="url(#facade-gold)" opacity="0.8" />
      <rect :x="x - 24" y="340" width="48" height="378" fill="url(#facade-column)" />
      <line v-for="f in 4" :key="f" :x1="x - 18 + f * 8" y1="344" :x2="x - 18 + f * 8" y2="714" stroke="#201C17" stroke-width="1" opacity="0.35" />
      <rect :x="x - 34" y="716" width="68" height="18" fill="url(#facade-gold)" opacity="0.75" />
      <rect :x="x - 20" y="732" width="40" height="6" fill="#000" opacity="0.35" />
    </g>

    <!-- Bannières bordeaux -->
    <g>
      <rect x="360" y="350" width="44" height="200" fill="#6E2A3A" />
      <rect x="364" y="350" width="8" height="200" fill="#8E4050" opacity="0.5" />
      <polygon points="360,550 382,576 404,550" fill="#6E2A3A" />
      <rect x="1196" y="350" width="44" height="200" fill="#6E2A3A" />
      <rect x="1200" y="350" width="8" height="200" fill="#8E4050" opacity="0.5" />
      <polygon points="1196,550 1218,576 1240,550" fill="#6E2A3A" />
    </g>

    <!-- Portes centrales et leur cadre -->
    <path d="M700 720 V560 Q800 470 900 560 V720 Z" fill="#100E0B" stroke="url(#facade-gold)" stroke-width="6" />
    <path d="M710 570 V560 Q800 486 890 560 V570 Z" fill="#D4AF6A" opacity="0.12" />
    <rect x="710" y="570" width="84" height="150" fill="#1C1A17" stroke="#B08D57" stroke-width="2" />
    <rect x="806" y="570" width="84" height="150" fill="#1C1A17" stroke="#B08D57" stroke-width="2" />
    <rect x="714" y="574" width="76" height="142" fill="url(#facade-glow)" opacity="0.28" />
    <rect x="810" y="574" width="76" height="142" fill="url(#facade-glow)" opacity="0.28" />
    <circle cx="786" cy="650" r="5" fill="#E6C684" />
    <circle cx="814" cy="650" r="5" fill="#E6C684" />
    <rect x="690" y="720" width="220" height="10" fill="url(#facade-gold)" opacity="0.85" />

    <!-- Perron, ombres portées et reflets au sol -->
    <rect x="620" y="730" width="360" height="18" fill="#5C5343" />
    <rect x="580" y="748" width="440" height="18" fill="#464033" />
    <rect x="540" y="766" width="520" height="20" fill="#363027" />
    <rect y="786" width="1600" height="114" fill="#14120F" />
    <rect x="700" y="786" width="200" height="114" fill="url(#facade-glow)" opacity="0.14" filter="url(#facade-blur)" />
    <rect x="250" y="786" width="1100" height="3" fill="#B08D57" opacity="0.12" />
  </svg>
</template>
