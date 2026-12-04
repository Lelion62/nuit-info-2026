<script setup lang="ts">
// Sas d'entrée : hublot tournant, balayage de lumière et portes monumentales.
// Décoratif, annoncé par le rôle status, désactivé sous prefers-reduced-motion.
defineProps<{
  index: string
  theme: string
  icon: 'living' | 'machines' | 'play' | 'space'
}>()
</script>

<template>
  <div class="airlock">
    <div class="airlock__panel airlock__panel--left" aria-hidden="true">
      <span class="airlock__seam"></span>
    </div>
    <div class="airlock__panel airlock__panel--right" aria-hidden="true">
      <span class="airlock__seam"></span>
    </div>
    <div class="airlock__sweep" aria-hidden="true"></div>

    <div class="airlock__core">
      <div class="airlock__orbit" aria-hidden="true"></div>
      <div class="airlock__ring">
        <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
          <template v-if="icon === 'living'">
            <circle cx="32" cy="32" r="22" opacity="0.6" />
            <path d="M32 32a5 5 0 1 0 5-5 10 10 0 0 0-10 10 15 15 0 0 0 15-15" />
          </template>
          <template v-else-if="icon === 'machines'">
            <rect x="12" y="14" width="40" height="36" rx="2" />
            <path d="M20 24h24M20 32h14M20 40h24" />
            <circle cx="42" cy="32" r="2" fill="currentColor" stroke="none" />
          </template>
          <template v-else-if="icon === 'play'">
            <circle cx="32" cy="32" r="14" />
            <path d="M18 32h28M32 18v28" opacity="0.7" />
            <path d="m22 22 20 20M42 22 22 42" opacity="0.4" />
          </template>
          <template v-else>
            <circle cx="32" cy="32" r="8" />
            <ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(-25 32 32)" />
            <ellipse cx="32" cy="32" rx="24" ry="10" transform="rotate(25 32 32)" />
          </template>
        </svg>
      </div>
      <p class="airlock__eyebrow">Sas d’entrée · Galerie {{ index }}</p>
      <p class="airlock__theme">{{ theme }}</p>
      <span class="airlock__rule" aria-hidden="true"></span>
    </div>
  </div>
</template>
