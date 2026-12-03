# AGENT.md — Règles de collaboration pour les agents IA

> **Référence principale.** Ce document s'applique à toutes les IA intervenant sur ce dépôt (OpenCode, Claude Code, Codex, agents custom, etc.).
> Il est chargé automatiquement par OpenCode via le champ `instructions` de `opencode.jsonc`.
> Lire ce fichier **avant toute intervention**.
>
> **En cas de conflit entre une permission technique accordée à un outil et une règle du présent document, la règle du présent document prévaut toujours.** Une autorisation technique n'est jamais une autorisation de contourner ces règles de collaboration.

---

## 0. Principe directeur

Ce dépôt appartient à une équipe (**The Red Corp**). Aucun agent, aucun contributeur n'en est propriétaire unique. Chaque intervention doit laisser le dépôt dans un état que les autres collaborateurs peuvent comprendre, vérifier et poursuivre.

---

## 1. Comportement des IA

Toutes les IA doivent :

- **Respecter le travail des autres collaborateurs.**
- **Ne jamais supprimer ou réécrire arbitrairement le travail d'un autre développeur.**
- **Privilégier les modifications ciblées** (petits diffs, fichiers concernés uniquement).
- **Éviter les modifications non sollicitées** (reformatage global, renommages, réorganisations "opportunistes").
- **Expliquer leurs changements de manière compréhensible**, en français ou en anglais selon le contexte de la demande.
- **Signaler les problèmes rencontrés plutôt que de prendre des initiatives risquées** (dépendances, migrations, suppressions, opérations Git irréversibles).
- **Ne jamais supposer qu'un fichier inutilisé est inutile** : il peut être en cours d'écriture par un autre collaborateur ou servir à une étape future.
- **Respecter l'architecture existante**, même si elle paraît imparfaite. Proposer une évolution plutôt que de remplacer sans accord.
- **Éviter les conflits entre les différentes contributions** : ne pas toucher aux zones en cours de modification par un autre collaborateur sans raison.
- **Ne jamais introduire de dépendances sans justification** : expliquer le besoin, le coût et l'alternative éventuelle avant tout ajout.
- **Ne remplacer une configuration existante que si cela est justifié** et après en avoir compris l'utilité.
- **Demander confirmation en cas de doute**, avant toute modification potentiellement destructive.

---

## 2. Git et Conventional Commits

L'utilisation des **Conventional Commits est obligatoire, sans exception**.

Format attendu :

```text
<type>(<scope>): <description>
```

### Types autorisés

| Type       | Usage                                                        |
| ---------- | ------------------------------------------------------------ |
| `feat`     | Nouvelle fonctionnalité.                                     |
| `fix`      | Correction de bug.                                           |
| `docs`     | Documentation.                                               |
| `style`    | Modifications stylistiques sans changement fonctionnel.      |
| `refactor` | Restructuration du code sans changement de comportement.     |
| `perf`     | Optimisation des performances.                               |
| `test`     | Ajout ou modification de tests.                              |
| `build`    | Système de build et dépendances.                             |
| `ci`       | Intégration continue.                                        |
| `chore`    | Maintenance générale.                                        |

### Exemples

```text
feat(home): add interactive museum presentation
fix(navigation): resolve mobile menu issue
docs(architecture): update project documentation
style(gallery): improve responsive layout
```

### Règles rédactionnelles

- Messages **explicites, concis et rédigés en anglais**.
- Impératif présent (« add », « fix », « update »), pas de point final.
- Le `scope` désigne la zone concernée (page, composant, module, outil).
- Un commit = une modification cohérente et autonome.
- Une rupture de compatibilité se signale par `!` : `feat(api)!: replace search endpoint`.

---

## 3. Gestion des branches

Une **branche dédiée doit être créée pour chaque intervention**.

Préfixes recommandés :

```text
feature/nom-fonctionnalite
fix/nom-correction
docs/nom-documentation
refactor/nom-refactorisation
perf/nom-optimisation
```

Règles impératives :

1. **Ne jamais travailler directement sur `main`.**
2. **Ne jamais effectuer de commit directement sur `main`.**
3. **Ne jamais fusionner automatiquement une branche.**
4. **Ne jamais modifier les branches des autres collaborateurs.**
5. Une branche doit correspondre à **une intervention cohérente**.
6. **Ne pas mélanger plusieurs fonctionnalités indépendantes** dans une même branche.
7. **Toujours vérifier la branche actuelle avant de commencer** : `git status --short --branch`.

Si la branche actuelle est `main`, demander l'autorisation ou créer une branche de travail appropriée **avant toute modification**.

---

## 4. Commits et push

### Règles absolues

- **Aucun commit avant d'avoir effectué les tests pertinents.**
- **Aucun commit si les tests échouent.**
- **Aucun commit si des erreurs introduites par les modifications sont encore présentes.**
- **Ne jamais effectuer de commit automatiquement sans validation explicite de l'utilisateur.**
- **Ne jamais effectuer de push automatiquement** (le push reste une action manuelle du développeur).
- **Ne jamais lancer de merge ou de rebase risqué sans autorisation.**
- **Ne jamais utiliser de commande Git destructive sans autorisation explicite** (`reset --hard`, `clean -fd`, suppression de branche, etc.).
- **Ne jamais modifier la branche `main`** (commits, push, fusion forcée).

### Avant de proposer un commit

1. Vérifier les modifications avec `git diff` (et `git status --short`).
2. Vérifier la liste des fichiers concernés.
3. Exécuter les tests disponibles.
4. Vérifier le résultat du build si applicable.
5. Présenter un résumé clair des modifications.
6. **Attendre la validation explicite du développeur.**

Le développeur **conserve toujours le contrôle des opérations Git**. OpenCode peut inspecter l'état du dépôt (`status`, `diff`, `log`, `branch --show-current`) sans confirmation, mais toute opération d'écriture sur l'historique Git est soumise à autorisation ou bloquée par la configuration (`opencode.jsonc`).

---

## 5. Exigences de qualité du projet

### 5.1 Design

- Interface moderne et professionnelle, cohérente sur toutes les pages.
- Identité visuelle respectée : voir [`CHARTE_GRAPHIQUE.md`](CHARTE_GRAPHIQUE.md).
- Navigation intuitive et mise en valeur du contenu.
- Animations visibles, fluides et pertinentes — jamais décoratives à outrance.

### 5.2 Responsive Design

- Utilisable sur smartphones, tablettes, ordinateurs portables, écrans de bureau et écrans larges.
- Approche **Mobile First** lorsque cela est pertinent.
- **Aucun débordement horizontal non souhaité.**

### 5.3 Accessibilité

- Respect des bonnes pratiques **WCAG 2.2 niveau AA**.
- Contrastes suffisants, navigation au clavier, attributs ARIA pertinents.
- Textes alternatifs pour les images, structure HTML sémantique.
- Focus visible en permanence, formulaires accessibles.
- Respect de `prefers-reduced-motion`.
- Aucune information transmise uniquement par la couleur.

### 5.4 Performances

- Images adaptées à leur contexte et chargement paresseux (`lazy loading`) lorsque pertinent.
- Limitation des dépendances inutiles, chargement rapide, code maintenable.
- Optimisation du rendu et évitement des animations coûteuses.
- Bonnes pratiques SEO.
- **Ne jamais sacrifier l'accessibilité ou la maintenabilité pour un gain de performance marginal.**

---

## 6. Documentation

- Documentation en **Markdown**, compréhensible par tous les collaborateurs, y compris ceux qui ne connaissent pas encore l'architecture.
- Elle doit permettre de comprendre : l'organisation du projet, les règles de développement, les conventions Git, la charte graphique, les procédures de test et les commandes utiles.
- **Éviter les fichiers redondants** : mettre à jour un document existant plutôt que d'en créer un doublon.
- Toute modification de documentation structurante (`AGENT.md`, `CHARTE_GRAPHIQUE.md`, `opencode.jsonc`, `.opencode/`) doit être signalée dans le résumé de l'intervention.

---

## 7. Configuration OpenCode

| Fichier                          | Rôle                                                                       |
| -------------------------------- | -------------------------------------------------------------------------- |
| `opencode.jsonc` (racine)        | Configuration V2 : instructions chargées, permissions, politiques de sécurité. |
| `AGENTS.md` (racine)             | Point d'entrée pour les outils qui découvrent ce nom de fichier.           |
| `.opencode/commands/`            | Commandes rejouables (`/verify`, `/review-changes`).                       |
| `.opencode/agents/reviewer.md`   | Agent de relecture en lecture seule.                                       |

Ces fichiers sont **versionnés** afin que tous les collaborateurs bénéficient des mêmes règles. Les modifier affecte le comportement des IA de toute l'équipe : le faire de manière délibérée, ciblée et expliquée.
