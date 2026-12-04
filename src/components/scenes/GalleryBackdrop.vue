<script setup lang="ts">
import { computed } from 'vue'

// Fond épuré, symétrique, propre à chaque thème. Aucun projecteur visible :
// la lumière vient d'un halo central diffus. Visuels entièrement originaux.
const props = defineProps<{
  theme: 'living' | 'machines' | 'play' | 'space'
  id: string
}>()

const palettes = {
  living: {
    top: '#7A7060', mid: '#454038', bottom: '#24211C',
    floorTop: '#6B6152', floorBottom: '#1B1814', ceiling: '#2E2A24',
    accent: '#D4AF6A', glow: '#F7F4EC', backdrop: '#1C1915',
  },
  machines: {
    top: '#2B3542', mid: '#19212C', bottom: '#0E1219',
    floorTop: '#3A414B', floorBottom: '#0E1116', ceiling: '#171D26',
    accent: '#D4AF6A', glow: '#CFE0F0', backdrop: '#11161E',
  },
  play: {
    top: '#76303F', mid: '#411D28', bottom: '#1E1217',
    floorTop: '#5B3A42', floorBottom: '#170F12', ceiling: '#301A22',
    accent: '#F0D9A6', glow: '#F7E4B8', backdrop: '#26151C',
  },
  space: {
    top: '#202B3D', mid: '#121A29', bottom: '#090C14',
    floorTop: '#333A48', floorBottom: '#0A0C12', ceiling: '#0D1018',
    accent: '#D4AF6A', glow: '#F7E4B8', backdrop: '#0C101A',
  },
}

const p = computed(() => palettes[props.theme])
const uid = computed(() => props.id)
</script>

<template>
  <svg class="gallery-backdrop" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="`bg-wall-${uid}`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="p.top" />
        <stop offset="100%" :stop-color="p.bottom" />
      </linearGradient>
      <linearGradient :id="`bg-floor-${uid}`" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="p.floorTop" />
        <stop offset="100%" :stop-color="p.floorBottom" />
      </linearGradient>
      <radialGradient :id="`bg-halo-${uid}`" cx="50%" cy="50%" r="50%">
        <stop offset="0%" :stop-color="p.glow" stop-opacity="0.34" />
        <stop offset="55%" :stop-color="p.accent" stop-opacity="0.08" />
        <stop offset="100%" :stop-color="p.accent" stop-opacity="0" />
      </radialGradient>
    </defs>

    <rect width="1600" height="900" fill="#0B0A08" />
    <polygon points="0,0 460,190 460,690 0,900" :fill="`url(#bg-wall-${uid})`" />
    <polygon points="1600,0 1140,190 1140,690 1600,900" :fill="`url(#bg-wall-${uid})`" />
    <polygon points="0,0 460,190 1140,190 1600,0" :fill="p.ceiling" />
    <polygon points="0,900 460,690 1140,690 1600,900" :fill="`url(#bg-floor-${uid})`" />

    <!-- Halo central : une lumière unique, sans luminaire visible -->
    <ellipse class="gallery-halo" cx="800" cy="430" rx="300" ry="330" :fill="`url(#bg-halo-${uid})`" />

    <!-- Moulure haute et cimaise : deux filets, symétrie stricte -->
    <g :stroke="p.accent" stroke-width="2" fill="none" opacity="0.28">
      <path d="M0 120 460 214M1600 120 1140 214" />
      <path d="M0 134 460 228M1600 134 1140 228" />
      <path d="M460 690 1140 690" opacity="0.35" />
    </g>
    <g :stroke="p.accent" stroke-width="1.4" fill="none" opacity="0.16">
      <path d="M800 690 0 900M800 690 400 900M800 690 1200 900M800 690 1600 900" />
      <path d="M0 790H1600" opacity="0.5" />
    </g>

    <!-- Motif thématique unique, très discret -->
    <g v-if="theme === 'living'" :stroke="p.accent" fill="none" opacity="0.12">
      <circle cx="800" cy="420" r="210" stroke-width="1.5" />
      <circle cx="800" cy="420" r="150" stroke-width="1" />
      <circle cx="800" cy="420" r="90" stroke-width="1" />
      <path d="M800 210v420M590 420h420" stroke-width="1" opacity="0.5" />
    </g>
    <g v-else-if="theme === 'machines'" :stroke="p.accent" fill="none" opacity="0.11">
      <rect x="620" y="240" width="360" height="360" rx="2" stroke-width="1.5" />
      <path d="M680 240v360M740 240v360M860 240v360M920 240v360" stroke-width="1" />
      <path d="M620 300h360M620 360h360M620 480h360M620 540h360" stroke-width="1" />
    </g>
    <g v-else-if="theme === 'play'" :stroke="p.accent" fill="none" opacity="0.14">
      <circle cx="800" cy="420" r="200" stroke-width="1.5" />
      <circle cx="800" cy="420" r="120" stroke-width="1" />
      <path d="M600 420h400M800 220v400" stroke-width="1" opacity="0.6" />
    </g>
    <g v-else :fill="p.glow" opacity="0.4" stroke="none">
      <circle cx="490" cy="300" r="2" /><circle cx="570" cy="240" r="1.5" /><circle cx="650" cy="340" r="2" />
      <circle cx="950" cy="280" r="1.5" /><circle cx="1040" cy="350" r="2" /><circle cx="1110" cy="250" r="1.5" />
      <circle cx="740" cy="250" r="1.5" /><circle cx="860" cy="300" r="2" />
      <circle cx="800" cy="420" r="150" fill="none" :stroke="p.accent" stroke-width="1.4" opacity="0.28" />
    </g>

    <!-- Filet de sol symétrique, sans occultant -->
    <path d="M460 690H1140" :stroke="p.accent" stroke-width="2" opacity="0.22" fill="none" />
  </svg>
</template>
