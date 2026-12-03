---
description: Vérifier les modifications avant de proposer un commit (sans jamais committer)
---

Avant toute proposition de commit, appliquer strictement la procédure de la section 4 de `AGENT.md` :

1. Vérifier la branche actuelle avec `git status --short --branch`. Si elle est `main`, créer une branche dédiée avant toute modification.
2. Examiner les modifications avec `git status --short`, `git diff --stat` puis `git diff`.
3. Vérifier que les fichiers concernés sont cohérents avec une seule intervention, et qu'aucun travail d'un autre collaborateur n'est écrasé.
4. Exécuter les tests disponibles et le build si le projet en possède un. S'il n'existe encore aucun test ou build (projet en préparation), le signaler explicitement plutôt que de le supposer.
5. Vérifier la conformité avec `AGENT.md` et `CHARTE_GRAPHIQUE.md` (accessibilité, responsive, performances, conventions Git).
6. Présenter un résumé clair des modifications et **attendre la validation explicite du développeur**.

**Ne jamais committer, pusher, merger ou rebaser.** Le développeur conserve toujours le contrôle des opérations Git.
