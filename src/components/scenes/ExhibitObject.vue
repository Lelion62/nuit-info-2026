<script setup lang="ts">
// Seize objets originaux créés pour ce dépôt : aucun visuel externe, aucune
// licence tierce. Même style « planche de musée » : volumes or/pierre, ombre
// portée commune et ligne de sol identique pour tous.
defineProps<{
  type:
    | 'system' | 'ai' | 'quantum' | 'neural'
    | 'regeneration' | 'organ' | 'gene' | 'longevity'
    | 'sport' | 'arena' | 'vr' | 'robotref'
    | 'space' | 'habitat' | 'reactor' | 'garden'
  number: string
}>()
</script>

<template>
  <svg class="exhibit-object" viewBox="0 0 160 180" fill="none" aria-hidden="true" focusable="false">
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

    <ellipse cx="80" cy="166" rx="54" ry="9" fill="#000" opacity="0.4" />

    <g stroke="#D4AF6A" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
      <!-- II · La machine émancipée -->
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

      <template v-else-if="type === 'ai'">
        <path d="M45 60 75 50M45 60 75 90M45 100 75 90M45 100 75 130M85 50 115 70M85 90 115 70M85 90 115 110M85 130 115 110" stroke-width="1.2" opacity="0.7" />
        <g fill="#1C1A17"><circle cx="40" cy="60" r="6" /><circle cx="40" cy="100" r="6" /><circle cx="80" cy="50" r="6" /><circle cx="80" cy="90" r="6" /><circle cx="80" cy="130" r="6" /><circle cx="120" cy="70" r="6" /><circle cx="120" cy="110" r="6" /></g>
        <g fill="#F0D9A6" stroke="none"><circle cx="80" cy="50" r="2.5" /><circle cx="120" cy="70" r="2.5" /><circle cx="120" cy="110" r="2.5" /></g>
        <rect x="28" y="146" width="104" height="8" fill="#2A241D" />
      </template>

      <template v-else-if="type === 'quantum'">
        <ellipse cx="80" cy="92" rx="58" ry="22" transform="rotate(-25 80 92)" opacity="0.85" />
        <ellipse cx="80" cy="92" rx="58" ry="22" transform="rotate(25 80 92)" opacity="0.85" />
        <circle cx="80" cy="92" r="11" :fill="`url(#obj-gold-${number})`" />
        <circle cx="31" cy="110" r="4" fill="#D4AF6A" stroke="none" />
        <circle cx="129" cy="74" r="4" fill="#D4AF6A" stroke="none" />
        <rect x="60" y="148" width="40" height="6" fill="#2A241D" />
      </template>

      <template v-else-if="type === 'neural'">
        <path d="M40 100a40 40 0 0 1 80 0" fill="#1C1A17" />
        <path d="M36 100h88l-8 36H44Z" :fill="`url(#obj-stone-${number})`" />
        <rect x="50" y="112" width="60" height="14" rx="2" fill="#0F0D0A" stroke="#F0D9A6" stroke-width="1.4" />
        <g fill="#F0D9A6" stroke="none"><circle cx="60" cy="119" r="2" /><circle cx="80" cy="119" r="2" /><circle cx="100" cy="119" r="2" /></g>
        <path d="M80 60V46" stroke-width="2" />
        <circle cx="80" cy="42" r="4" :fill="`url(#obj-gold-${number})`" stroke="none" />
      </template>

      <!-- I · Le vivant réparé -->
      <template v-else-if="type === 'regeneration'">
        <path d="M34 150 Q80 56 126 150 Z" :fill="`url(#obj-glass-${number})`" />
        <ellipse cx="80" cy="151" rx="48" ry="10" fill="#2A241D" />
        <path d="M48 142 Q68 96 84 92" stroke="#F7F4EC" stroke-width="1.4" opacity="0.35" />
        <path d="M80 132a9 9 0 1 0 9-9 17 17 0 0 0-17 17 27 27 0 0 0 27-27" stroke="#F0D9A6" stroke-width="2.6" />
        <circle cx="80" cy="132" r="2" fill="#F0D9A6" stroke="none" />
        <g fill="#D4AF6A" stroke="none"><circle cx="62" cy="126" r="2.5" opacity="0.8" /><circle cx="98" cy="112" r="2" opacity="0.7" /><circle cx="72" cy="106" r="1.8" opacity="0.6" /></g>
        <rect x="64" y="149" width="32" height="5" rx="1" fill="#B08D57" stroke="none" />
      </template>

      <template v-else-if="type === 'organ'">
        <path d="M80 134c-20-14-32-26-32-42a18 18 0 0 1 32-12 18 18 0 0 1 32 12c0 16-12 28-32 42Z" fill="#2A241D" />
        <path d="M80 126c-14-10-22-19-22-30a12 12 0 0 1 22-8 12 12 0 0 1 22 8c0 11-8 20-22 30Z" :fill="`url(#obj-gold-${number})`" stroke="none" opacity="0.65" />
        <path d="M50 90h60M80 76V64" stroke="#F0D9A6" stroke-width="1.2" opacity="0.6" />
        <ellipse cx="80" cy="148" rx="46" ry="8" fill="#2A241D" />
      </template>

      <template v-else-if="type === 'gene'">
        <path d="M56 42c0 24 48 24 48 48s-48 24-48 48" stroke="#F0D9A6" stroke-width="2.6" />
        <path d="M104 42c0 24-48 24-48 48s48 24 48 48" stroke="#B08D57" stroke-width="2.6" />
        <path d="M60 54h40M60 78h40M60 102h40M60 126h40" stroke-width="1" opacity="0.5" />
        <rect x="60" y="148" width="40" height="6" fill="#2A241D" />
      </template>

      <template v-else-if="type === 'longevity'">
        <path d="M52 42h56L88 90l20 48H52l20-48Z" fill="#2A241D" />
        <path d="M62 50h36L82 88v4l16 38H62l16-38v-4Z" :fill="`url(#obj-gold-${number})`" stroke="none" opacity="0.5" />
        <g fill="#F0D9A6" stroke="none"><circle cx="72" cy="64" r="2" /><circle cx="88" cy="70" r="1.6" /><circle cx="76" cy="120" r="2" /></g>
        <rect x="44" y="138" width="72" height="8" fill="#3A342B" />
      </template>

      <!-- III · Le jeu devenu réel -->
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

      <template v-else-if="type === 'arena'">
        <polygon points="28,140 132,140 112,84 48,84" fill="#2A241D" />
        <path d="M80 84v56M28 140l52-56M132 140l-52-56" stroke-width="1" opacity="0.5" />
        <path d="M48 112h64" stroke="#B08D57" opacity="0.5" />
        <circle cx="80" cy="106" r="12" fill="#14110E" />
        <path d="M68 106h24M80 94v24" stroke="#F0D9A6" stroke-width="1.4" opacity="0.7" />
        <rect x="40" y="140" width="80" height="6" :fill="`url(#obj-gold-${number})`" stroke="none" />
      </template>

      <template v-else-if="type === 'vr'">
        <rect x="34" y="62" width="92" height="54" rx="18" :fill="`url(#obj-stone-${number})`" />
        <rect x="44" y="74" width="72" height="30" rx="8" fill="#0F0D0A" stroke="#F0D9A6" stroke-width="1.4" />
        <path d="M52 88h56" stroke="#F0D9A6" opacity="0.6" />
        <path d="M50 116 42 138M110 116l8 22" stroke-width="2" />
        <circle cx="80" cy="58" r="4" :fill="`url(#obj-gold-${number})`" stroke="none" />
      </template>

      <template v-else-if="type === 'robotref'">
        <rect x="60" y="54" width="40" height="34" rx="6" fill="#1C1A17" />
        <rect x="68" y="64" width="24" height="10" rx="2" fill="#0F0D0A" stroke="#F0D9A6" stroke-width="1.4" />
        <circle cx="74" cy="69" r="2" fill="#F0D9A6" stroke="none" />
        <circle cx="86" cy="69" r="2" fill="#F0D9A6" stroke="none" />
        <path d="M80 88v30M60 100 46 116M100 100l14 16" stroke-width="3" />
        <path d="M80 118v22M64 140h32" stroke-width="4" />
      </template>

      <!-- IV · L'espace apprivoisé -->
      <template v-else-if="type === 'space'">
        <rect x="56" y="142" width="48" height="12" rx="1" fill="#2A241D" />
        <rect x="75" y="118" width="10" height="24" :fill="`url(#obj-gold-${number})`" stroke="#B08D57" />
        <path d="M58 84h44v28a8 8 0 0 1-8 8H66a8 8 0 0 1-8-8V84Z" :fill="`url(#obj-stone-${number})`" />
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
        <g fill="#F7F4EC" stroke="none" opacity="0.5"><circle cx="74" cy="56" r="1" /><circle cx="86" cy="54" r="0.9" /><circle cx="98" cy="66" r="1" /></g>
      </template>

      <template v-else-if="type === 'habitat'">
        <path d="M32 140a48 48 0 0 1 96 0" :fill="`url(#obj-glass-${number})`" />
        <ellipse cx="80" cy="140" rx="48" ry="8" fill="#2A241D" />
        <path d="M80 92v48M40 124h80" stroke-width="1" opacity="0.4" />
        <rect x="70" y="120" width="20" height="20" fill="#0F0D0A" />
        <circle cx="80" cy="112" r="4" fill="#F0D9A6" stroke="none" opacity="0.8" />
      </template>

      <template v-else-if="type === 'reactor'">
        <circle cx="80" cy="96" r="34" fill="#1C1A17" />
        <circle cx="80" cy="96" r="24" stroke="#D4AF6A" stroke-dasharray="6 4" />
        <circle cx="80" cy="96" r="12" :fill="`url(#obj-gold-${number})`" stroke="none" />
        <path d="M80 62V46M46 96H30M114 96h16M80 130v16" stroke-width="2" />
        <rect x="56" y="146" width="48" height="8" fill="#2A241D" />
      </template>

      <template v-else-if="type === 'garden'">
        <path d="M36 140V92a44 44 0 0 1 88 0v48" :fill="`url(#obj-glass-${number})`" />
        <ellipse cx="80" cy="140" rx="44" ry="8" fill="#2A241D" />
        <path d="M80 96v44M56 104c8-8 16-8 24 0M104 104c-8-8-16-8-24 0" stroke="#B08D57" stroke-width="1.4" />
        <g fill="#D4AF6A" stroke="none"><circle cx="60" cy="120" r="3" /><circle cx="100" cy="120" r="3" /><circle cx="80" cy="112" r="3" /></g>
        <rect x="64" y="148" width="32" height="6" fill="#3A342B" />
      </template>
    </g>
  </svg>
</template>
