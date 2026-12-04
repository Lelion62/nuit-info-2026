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

## Déploiement chez l'hébergeur (SFTP + dashboard)

L'hébergeur sert le dossier `/srv/hosting/workspaces/nuitinfo/subdomain/2026` avec `nginx:alpine`. Le compose se modifie **via l'espace SFTP** puis s'applique avec le bouton « Appliquer » du dashboard (équivalent à `up -d`). Aucun SSH n'est nécessaire.

Le modèle fonctionnel est `EXEMPLE FONCTIONNEL/`. La configuration nginx par défaut suffit ici (`index.html` + `assets/`) : le compose ne monte donc pas `nginx.conf`. Le fichier `nginx.conf` du dépôt reste disponible en option (fallback SPA + cache des assets), mais s'il est monté il doit être un **fichier** sur le serveur — sinon Docker crée un dossier vide et le conteneur reste bloqué à l'état `Created`.

### 1. Construire le dist en local

Avec npm :

```bash
npm ci
npm run build
```

Sans npm local, via Docker :

```bash
docker build --target build -t nuitinfo-build:local .
docker run --rm -v "$PWD/dist:/out" nuitinfo-build:local \
  sh -c 'cp -r /app/dist/. /out/'
```

`npm run build` (`vue-tsc --noEmit && vite build`) produit `dist/` : `index.html` et `assets/`.

### 2. Uploader via SFTP

Dans le dossier du sous-domaine `2026` de l'espace SFTP (qui correspond à `/srv/hosting/workspaces/nuitinfo/subdomain/2026`) :

1. Uploader le **contenu** de `dist/` (`index.html` + `assets/`), **pas le dossier `dist` lui-même** — c'est la cause du `403 Forbidden` : nginx cherche `index.html` à la racine, pas dans un sous-dossier `dist/`.
2. Uploader `docker-compose.hosting.yml` **en le renommant `docker-compose.yml`** sur le serveur.
3. Le dossier `nginx.conf` laissé par une tentative précédente peut rester : il n'est plus monté. Si tu veux l'utiliser, supprime d'abord ce dossier puis uploades le fichier `nginx.conf`, et réajoute la ligne de montage dans le compose.

`container_name: nuitinfo-2026` ne doit pas être modifié : il est lié au dashboard. Les autres contraintes (labels Caddy, `hosting_web`, `hosting-nuitinfo.slice`, `TZ`) sont conservées telles quelles.

### 3. Appliquer et vérifier

Cliquer sur « Appliquer » dans le dashboard, puis ouvrir `https://2026.nuitinfo.theredcorp.dedyn.io`. Pour une mise à jour : reconstruire `dist/`, renvoyer son contenu, réappliquer si le compose a changé. Les anciens fichiers `assets/` peuvent rester : le nouvel `index.html` référence les nouveaux noms de fichiers.

Ce compose n'est pas fait pour tourner en local (réseau et slice systemd propres à l'hébergeur) : utiliser `docker-compose.yml` ou `docker-compose.dev.yml`.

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
├── docker-compose.dev.yml    # Serveur Vite avec hot-reload (développement)
├── docker-compose.hosting.yml # Compose à uploader en docker-compose.yml chez l'hébergeur
├── nginx.conf            # Config nginx optionnelle (try_files + cache assets)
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
