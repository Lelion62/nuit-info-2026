# The Red Corp

<p align="center">
  <strong>Un projet. Une équipe. Une nuit pour innover.</strong>
</p>

---

## À propos du projet

Bienvenue sur le dépôt officiel de **The Red Corp** !

Ce repository regroupe l'ensemble des ressources, du code source et de la documentation de notre projet réalisé dans le cadre de la nuit de développement.

L'objectif : imaginer, concevoir et développer une solution en équipe, dans un temps limité.

**Le concept :** un site web front-end.

**Nuit de développement :** le 3 décembre 2026, toute la nuit jusqu'à 8 h du matin le 4 décembre 2026.

## L'équipe

**The Red Corp**

Membres de l'équipe :
- À compléter
- À compléter
- À compléter
- À compléter

## Objectifs

- Imaginer une solution innovante.
- Concevoir une première version fonctionnelle.
- Collaborer efficacement en équipe.
- Présenter le résultat à la fin de l'événement.

## Technologies utilisées

- Langages : TypeScript
- Frameworks : Vue
- Outils : npm
- Base de données : aucune (site front uniquement)

## Installation

Prérequis : npm.

```bash
# Cloner le repository
git clone https://github.com/Lelion62/nuit-info-2026.git

# Accéder au projet
cd nuit-info-2026

# Installer les dépendances
npm install
```

## Lancement

```bash
npm run dev
# ou
npm start
```

## Tests et build

- **Tests :** aucun test pour l'instant ; des tests seront ajoutés plus tard. La commande sera documentée ici le moment venu.
- **Build :** `npm run build`

Ces commandes sont utilisées par la procédure de vérification décrite dans [`AGENT.md`](AGENT.md) (section 4).

## Docker (local)

Le fichier `docker-compose.yml` adapte la configuration de l'hébergeur au fonctionnement local : réseau bridge local, port `80`, pas de labels Caddy ni de `cgroup_parent`.

Les commandes npm (`npm ci`, `npm run build`) s'exécutent **dans le conteneur** grâce au `Dockerfile` multi-stage. Aucun npm n'est nécessaire sur la machine hôte pour cette méthode.

```bash
docker compose up -d --build
```

Le site est alors disponible sur `http://localhost`.

## Organisation du repository

```text
.
├── AGENT.md              # Règles de collaboration pour les IA
├── AGENTS.md             # Point d'entrée pour les outils découvrant ce nom
├── CHARTE_GRAPHIQUE.md   # Identité visuelle et règles d'interface
├── opencode.jsonc        # Configuration OpenCode (instructions, permissions)
├── .opencode/
│   ├── commands/         # Commandes rejouables (/verify, /review-changes)
│   └── agents/           # Agent de relecture en lecture seule
├── README.md
├── Dockerfile            # Build multi-stage : npm ci + npm run build dans le conteneur
├── .dockerignore         # Exclusions du contexte de build
├── docker-compose.yml    # Orchestration locale (port 80, réseau bridge)
├── src/                  # Code source Vue + TypeScript
│   ├── components/       # Scènes du musée et illustrations SVG
│   ├── App.vue
│   └── style.css
├── docs/                 # Documentation
└── assets/               # Images et ressources
```

*L'organisation pourra évoluer selon les besoins du projet.*

## Documentation et règles de collaboration

- [`AGENT.md`](AGENT.md) : comportement des IA, Conventional Commits, gestion des branches, règles de commit et de push, exigences de qualité (design, responsive, accessibilité, performances).
- [`CHARTE_GRAPHIQUE.md`](CHARTE_GRAPHIQUE.md) : direction artistique, palette vérifiée WCAG 2.2 AA, typographie, composants, responsive et performances.
- [`opencode.jsonc`](opencode.jsonc) : configuration OpenCode V2 versionnée, partagée par tous les collaborateurs.
- `.opencode/commands/` et `.opencode/agents/` : commandes et agent de relecture partagés.

Aucun commit ni push n'est effectué automatiquement : le développeur conserve toujours le contrôle de l'historique Git.

## État du projet

**Statut :** En préparation

**Avancement :** rien d'implémenté pour l'instant.

Les informations concernant les fonctionnalités et l'avancement seront ajoutées ici.

## Licence

À définir.

---

<p align="center">
  <strong>THE RED CORP</strong><br>
  <i>Built in one night.</i>
</p>
