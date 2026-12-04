<script setup lang="ts">
// Illustrations originales créées pour ce dépôt : aucun visuel externe,
// aucune police ni image sous licence tierce. Style « planche de musée » :
// mêmes volumes, même palette or/pierre, même ligne de sol pour les quatre objets.
defineProps<{
  type: 'system' | 'sport' | 'health' | 'space'
  number: string
}>()
</script>

<template>
  <svg
    class="exhibit-object"
    viewBox="0 0 160 180"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient :id="`obj-stone-${number}`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#8B7F6A" />
        <stop offset="45%" stop-color="#4A4337" />
        <stop offset="100%" stop-color="#26211B" />
      </linearGradient>
      <linearGradient :id="`obj-gold-${number}`" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#8A6A34" />
        <stop offset="45%" stop-color="#F0D9A6" />
        <stop offset="100%" stop-color="#B08D57" />
      </linearGradient>
      <linearGradient :id="`obj-glass-${number}`" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#F7F4EC" stop-opacity="0.22" />
        <stop offset="55%" stop-color="#D4AF6A" stop-opacity="0.05" />
        <stop offset="100%" stop-color="#F7F4EC" stop-opacity="0.18" />
      </linearGradient>
    </defs>

    <!-- Ombre portée commune : les quatre objets reposent sur la même ligne -->
    <ellipse cx="80" cy="166" rx="54" ry="9" fill="#000" opacity="0.4" />

    <g stroke="#D4AF6A" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
      <!-- 01 · Le monolithe ouvert -->
      <template v-if="type === 'system'">
        <polygon points="44,44 60,28 132,28 116,44" fill="#5B5141" />
        <polygon points="116,44 132,28 132,132 116,148" fill="#2A241D" />
        <rect x="44" y="44" width="72" height="104" rx="2" :fill="`url(#obj-stone-${number})`" />
        <path d="M52 60h56M52 72h44M52 84h50" stroke="#B08D57" stroke-width="1" opacity="0.75" />
        <rect x="53" y="96" width="54" height="34" rx="2" fill="#0F0D0A" stroke="#F0D9A6" stroke-width="1.6" />
        <path d="m60 106 7 6-7 6M74 118h20" stroke="#F0D9A6" stroke-width="2" />
        <rect x="58" y="138" width="44" height="5" :fill="`url(#obj-gold-${number})`" stroke="none" />
        <path d="M50 48v92" stroke="#F0D9A6" stroke-width="1" opacity="0.28" />
      </template>

      <!-- 02 · Le bolide d'arène -->
      <template v-else-if="type === 'sport'">
        <!-- La sphère est une relique suspendue : câble tendu depuis la cimaise -->
        <path d="M112 6v15" stroke="#B08D57" stroke-width="1.2" opacity="0.7" />
        <circle cx="112" cy="40" r="19" fill="#14110E" stroke-width="2" />
        <path d="M98 31c8 5 16 5 28 0M112 21v38" stroke="#B08D57" stroke-width="1.4" opacity="0.9" />
        <circle cx="112" cy="40" r="6" :fill="`url(#obj-gold-${number})`" stroke="none" opacity="0.8" />
        <!-- Traînées de vitesse devant la proue -->
        <path d="M4 92h16M8 104h14M6 116h18" stroke="#F0D9A6" stroke-width="1.2" opacity="0.5" />
        <!-- Tuyères de boost scellées à l'arrière -->
        <circle cx="127" cy="104" r="3" stroke="#B08D57" stroke-width="1.2" />
        <circle cx="127" cy="114" r="3" stroke="#B08D57" stroke-width="1.2" />
        <rect x="24" y="74" width="34" height="5" rx="1" fill="#D4AF6A" stroke="none" />
        <polygon points="34,78 106,78 128,120 122,132 28,132 22,120" :fill="`url(#obj-stone-${number})`" />
        <polygon points="40,78 52,62 92,62 104,78" fill="#241F19" />
        <path d="M30 112h88" stroke="#F0D9A6" stroke-width="1.2" opacity="0.65" />
        <!-- Aileron arrière monté sur fût -->
        <path d="M118 66h14M125 66v48" stroke="#D4AF6A" stroke-width="1.6" />
        <circle cx="48" cy="132" r="13" fill="#14110E" stroke-width="2" />
        <circle cx="48" cy="132" r="4.5" fill="#D4AF6A" stroke="none" />
        <circle cx="106" cy="132" r="13" fill="#14110E" stroke-width="2" />
        <circle cx="106" cy="132" r="4.5" fill="#D4AF6A" stroke="none" />
        <rect x="66" y="94" width="20" height="13" rx="1" fill="#0F0D0A" stroke="#F0D9A6" stroke-width="1.2" />
      </template>

      <!-- 03 · Le pansement vivant -->
      <template v-else-if="type === 'health'">
        <path d="M34 150 Q80 56 126 150 Z" :fill="`url(#obj-glass-${number})`" />
        <ellipse cx="80" cy="151" rx="48" ry="10" fill="#2A241D" />
        <path d="M48 142 Q68 96 84 92" stroke="#F7F4EC" stroke-width="1.4" opacity="0.35" />
        <path
          d="M80 132a9 9 0 1 0 9-9 17 17 0 0 0-17 17 27 27 0 0 0 27-27"
          stroke="#F0D9A6"
          stroke-width="2.6"
        />
        <circle cx="80" cy="132" r="2" fill="#F0D9A6" stroke="none" />
        <g fill="#D4AF6A" stroke="none">
          <circle cx="62" cy="126" r="2.5" opacity="0.8" />
          <circle cx="98" cy="112" r="2" opacity="0.7" />
          <circle cx="72" cy="106" r="1.8" opacity="0.6" />
          <circle cx="104" cy="138" r="2" opacity="0.6" />
        </g>
        <path d="M56 145h48" stroke="#F7F4EC" stroke-width="1.2" opacity="0.4" />
        <rect x="64" y="149" width="32" height="5" rx="1" fill="#B08D57" stroke="none" />
      </template>

      <!-- 04 · La main d'éclaireur -->
      <template v-else>
        <rect x="56" y="142" width="48" height="12" rx="1" fill="#2A241D" />
        <rect x="75" y="118" width="10" height="24" :fill="`url(#obj-gold-${number})`" stroke="#B08D57" />
        <path
          d="M58 84h44v28a8 8 0 0 1-8 8H66a8 8 0 0 1-8-8V84Z"
          :fill="`url(#obj-stone-${number})`"
        />
        <g :fill="`url(#obj-stone-${number})`">
          <rect x="58" y="56" width="10" height="30" rx="4" />
          <rect x="70" y="48" width="10" height="38" rx="4" />
          <rect x="82" y="48" width="10" height="38" rx="4" />
          <rect x="94" y="56" width="10" height="30" rx="4" />
          <path d="M58 92a8 8 0 0 0-10 8v10a7 7 0 0 0 12 4" />
        </g>
        <path d="M63 88h34M63 82h34" stroke="#B08D57" stroke-width="1" opacity="0.7" />
        <rect x="63" y="94" width="34" height="12" rx="2" fill="#0F0D0A" stroke="#F0D9A6" stroke-width="1.6" />
        <circle cx="73" cy="100" r="2.6" fill="#F0D9A6" stroke="none" />
        <circle cx="87" cy="100" r="2.6" fill="#F0D9A6" stroke="none" />
        <g fill="#F7F4EC" stroke="none" opacity="0.5">
          <circle cx="74" cy="56" r="1" />
          <circle cx="86" cy="54" r="0.9" />
          <circle cx="98" cy="66" r="1" />
        </g>
      </template>
    </g>
  </svg>
</template>
