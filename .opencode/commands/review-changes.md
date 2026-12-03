---
description: Relire les changements avec l'agent de relecture en lecture seule
agent: reviewer
---

Relire les modifications en cours (`git diff`) avec la grille suivante, et rendre un rapport concis classé par gravité (avec fichier et ligne) :

1. Conformité aux règles de collaboration de `AGENT.md` (Conventional Commits, branche dédiée, modifications ciblées).
2. Respect de `CHARTE_GRAPHIQUE.md` (palette, typographie, composants, accessibilité, responsive, performances).
3. Accessibilité WCAG 2.2 AA : contrastes, focus, sémantique, ARIA, textes alternatifs, `prefers-reduced-motion`.
4. Qualité du code : clarté, maintenabilité, absence de dépendances injustifiées, absence de régression.

Ne modifier aucun fichier. Ne jamais committer. Signaler les problèmes plutôt que de prendre une initiative risquée.
