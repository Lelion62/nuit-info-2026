<script setup lang="ts">
// Symboles de la machine à sous : illustrations originales au trait or/pierre
// (charte §4.11), la cerise utilisant l'accent bordeaux réservé aux touches.
defineProps<{
  symbol: 'roi' | 'dame' | 'valet' | 'banane' | 'cerise' | 'citron' | 'sept'
}>()
</script>

<template>
  <svg class="slot-symbol" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
    <g stroke="#D4AF6A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <!-- Roi : couronne à trois pointes et gemme -->
      <template v-if="symbol === 'roi'">
        <path d="M8 34 6 16l9 8 9-12 9 12 9-8-2 18" fill="#3A342B" />
        <path d="M8 34h32" />
        <circle cx="6" cy="14" r="2.5" fill="#F0D9A6" stroke="none" />
        <circle cx="24" cy="9" r="2.5" fill="#F0D9A6" stroke="none" />
        <circle cx="42" cy="14" r="2.5" fill="#F0D9A6" stroke="none" />
        <path d="M24 42l-4-4 4-4 4 4z" fill="#6E2A3A" stroke="#B08D57" stroke-width="1.5" />
      </template>

      <!-- Dame : diadème et diamant central -->
      <template v-else-if="symbol === 'dame'">
        <path d="M8 32c4-14 28-14 32 0z" fill="#3A342B" />
        <path d="M12 26c3-8 21-8 24 0" />
        <path d="M24 12l5 7-5 7-5-7z" fill="#F0D9A6" stroke="#B08D57" stroke-width="1.5" />
        <circle cx="12" cy="21" r="2" fill="#F0D9A6" stroke="none" />
        <circle cx="36" cy="21" r="2" fill="#F0D9A6" stroke="none" />
        <path d="M8 32h32" />
      </template>

      <!-- Valet : bonnet à grelots -->
      <template v-else-if="symbol === 'valet'">
        <path d="M10 26c2-12 8-16 14-12 6-4 12 0 14 12z" fill="#3A342B" />
        <path d="M24 14c-2-4-8-4-10 2M24 14c2-4 8-4 10 2" />
        <circle cx="12" cy="18" r="3" fill="#F0D9A6" stroke="none" />
        <circle cx="36" cy="18" r="3" fill="#F0D9A6" stroke="none" />
        <path d="M10 26h28" />
        <circle cx="18" cy="30" r="1.6" fill="#F0D9A6" stroke="none" />
        <circle cx="24" cy="30" r="1.6" fill="#F0D9A6" stroke="none" />
        <circle cx="30" cy="30" r="1.6" fill="#F0D9A6" stroke="none" />
      </template>

      <!-- Banane -->
      <template v-else-if="symbol === 'banane'">
        <path
          d="M10 12c0 18 12 28 28 26 1-3 0-5-2-6-12 0-20-8-20-20-2-2-4-2-6 0z"
          fill="#3A342B"
        />
        <path d="M10 12l-2-4M38 38l3 3" />
      </template>

      <!-- Cerise : bordeaux de la charte -->
      <template v-else-if="symbol === 'cerise'">
        <path d="M18 28c0-8 6-14 12-16M30 30c0-8-2-14-6-18" />
        <path d="M28 12c4-2 8-2 10 2-4 2-8 2-10-2z" fill="#6E2A3A" stroke="#B08D57" stroke-width="1.5" />
        <circle cx="17" cy="33" r="7" fill="#6E2A3A" stroke="#B08D57" stroke-width="1.5" />
        <circle cx="31" cy="35" r="7" fill="#6E2A3A" stroke="#B08D57" stroke-width="1.5" />
      </template>

      <!-- Citron -->
      <template v-else-if="symbol === 'citron'">
        <path d="M12 30c-2-8 4-16 12-16s14 8 12 16c-1 5-6 8-12 8s-11-3-12-8z" fill="#3A342B" />
        <path d="M9 28c-3-1-4-4-3-6M39 28c3-1 4-4 3-6" />
        <path d="M24 14c1-4 4-6 8-6-1 4-4 6-8 6z" fill="#6E2A3A" stroke="#B08D57" stroke-width="1.5" />
      </template>

      <!-- Sept : chiffre chanceux et étincelles -->
      <template v-else>
        <path d="M12 10h24L22 42" stroke-width="4" />
        <path d="M12 10h24" stroke="#F0D9A6" stroke-width="1.4" opacity="0.6" />
        <path
          d="M38 6l1.2 2.4 2.4 1.2-2.4 1.2L38 13l-1.2-2.2-2.4-1.2 2.4-1.2z"
          fill="#F0D9A6"
          stroke="none"
        />
        <path
          d="M8 36l.9 1.8 1.8.9-1.8.9L8 41.4l-.9-1.8-1.8-.9 1.8-.9z"
          fill="#F0D9A6"
          stroke="none"
        />
      </template>
    </g>
  </svg>
</template>
