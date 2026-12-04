# Charte graphique — Musée numérique

> Identité visuelle de **The Red Corp**. Toute interface produite pour ce projet doit s'y conformer.
> Ces règles complètent [`AGENT.md`](AGENT.md) (règles de collaboration) et sont chargées dans OpenCode via `opencode.jsonc`.

---

## 1. Direction artistique

**Univers :** un musée prestigieux et contemporain. L'objectif est de donner l'impression de visiter un véritable musée numérique : culture, histoire, art et patrimoine mis en scène avec sobriété.

Piliers :

- **Élégance institutionnelle** : calme, retenue, autorité tranquille.
- **Architecture classique et néoclassique** : symétrie, proportions, lignes droites, alignements rigoureux.
- **Muséographie contemporaine** : cartels, cimaises, lumière rasante, blanc maîtrisé.
- **Mise en valeur des œuvres** : le contenu est toujours le sujet principal ; l'interface s'efface.
- **Sobriété et raffinement** : peu d'effets, beaucoup de précision.
- **Contraste patrimoine / modernité numérique** : titrages serif classiques associés à une interface claire et fonctionnelle.

> **Important :** l'inspiration s'arrête à l'univers des grands musées français. **Ne pas reproduire** le logo, le monogramme, la typographie propriétaire, les ornements, les teintes exactes ni tout autre élément protégé du Louvre ou d'une autre institution. L'identité produite ici est **originale**.

À éviter : designs génériques de sites vitrines, interfaces surchargées, dégradés voyants, ombres lourdes, gras systématiques, faux « effets papier » ou « vieux parchemin ».

---

## 2. Palette de couleurs

### 2.1 Couleurs fondamentales

| Rôle                         | Nom                 | HEX       |
| ---------------------------- | ------------------- | --------- |
| Fond principal               | Ivoire              | `#F7F4EC` |
| Surface claire (cartes)      | Ivoire clair        | `#FFFDF8` |
| Fond secondaire              | Pierre / marbre     | `#EDE7D9` |
| Titres, encre                | Anthracite profond  | `#1C1A17` |
| Textes courants              | Texte charbon       | `#33302B` |
| Textes secondaires           | Gris chaud          | `#5A554C` |
| Accent décoratif             | Or                  | `#B08D57` |
| Accent sur fond sombre       | Or clair            | `#D4AF6A` |
| Liens, texte d'accent        | Bronze foncé        | `#7A5A2E` |
| Touche décorative            | Bordeaux sombre     | `#6E2A3A` |
| Survol bordeaux              | Bordeaux profond    | `#4A1B26` |
| Bordure décorative           | Ligne pierre        | `#D8CDB8` |
| Bordure fonctionnelle        | Pierre soutenue     | `#8E8068` |

### 2.2 Affectation par élément

| Élément                        | Couleur / règle                                                                 |
| ------------------------------ | -------------------------------------------------------------------------------- |
| **Fond principal**             | Ivoire `#F7F4EC`                                                                 |
| **Fond secondaire**            | Pierre `#EDE7D9` (bandeaux, cartels, zones éditoriales)                           |
| **Cartes et surfaces surélevées** | Ivoire clair `#FFFDF8` + bordure décorative `#D8CDB8`                          |
| **Titres**                     | Anthracite `#1C1A17`                                                             |
| **Textes**                     | Charbon `#33302B` ; secondaire `#5A554C`                                        |
| **Boutons principaux**         | Fond anthracite `#1C1A17`, texte ivoire `#F7F4EC`                                |
| **Boutons secondaires**        | Fond transparent ou ivoire clair, bordure bronze `#7A5A2E`, texte `#1C1A17`      |
| **Liens**                      | Bronze foncé `#7A5A2E`, soulignement fin au survol                               |
| **Bordures décoratives**       | Ligne pierre `#D8CDB8` (séparateurs purement visuels)                            |
| **Bordures fonctionnelles**    | Pierre soutenue `#8E8068` (champs de formulaire, contrôles)                       |
| **Éléments interactifs**       | Bronze `#7A5A2E` sur fond clair ; or clair `#D4AF6A` sur fond sombre              |
| **État de survol**             | Liens `#4E3A18` ; bouton principal `#2F2B25` ; accents bordeaux `#4A1B26`        |
| **État de focus**              | Anneau 2 px `#7A5A2E` sur fond clair, `#D4AF6A` sur fond sombre, décalage 3 px    |
| **État désactivé**             | Opacité 0,5 ; jamais de texte seul révélé par la couleur                         |

### 2.3 Règles de contraste (WCAG 2.2 AA)

Ratios mesurés sur le fond ivoire `#F7F4EC` :

| Combinaison                          | Ratio   | Conformité        |
| ------------------------------------ | ------- | ----------------- |
| Anthracite `#1C1A17` / ivoire        | 15,80:1 | AA et AAA         |
| Charbon `#33302B` / ivoire           | 11,95:1 | AA et AAA         |
| Gris chaud `#5A554C` / ivoire        | 6,73:1  | AA                |
| Bronze `#7A5A2E` / ivoire            | 5,74:1  | AA (liens, focus) |
| Bordeaux `#6E2A3A` / ivoire          | 9,30:1  | AA et AAA         |
| Or clair `#D4AF6A` / anthracite      | 8,38:1  | AA et AAA         |
| Ivoire / anthracite (bouton primaire)| 15,80:1 | AA et AAA         |
| Pierre soutenue `#8E8068` / ivoire   | 3,51:1  | AA pour UI (3:1)  |
| Ligne pierre `#D8CDB8` / ivoire      | 1,43:1  | Décoratif uniquement |

**Règle absolue :** l'or `#B08D57` ne fait que **2,81:1** sur l'ivoire. Il est donc **interdit comme couleur de texte ou de bordure fonctionnelle sur fond clair**. Utiliser le bronze `#7A5A2E` pour le texte et l'or clair `#D4AF6A` sur fond anthracite. La ligne pierre `#D8CDB8` ne peut jamais délimiter un champ interactif.

---

## 3. Typographie

### 3.1 Familles

| Usage                  | Police                                    | Licence        | Repli                                  |
| ---------------------- | ----------------------------------------- | -------------- | -------------------------------------- |
| Titres et titrages     | **Cormorant Garamond** (serif élégante)   | SIL OFL 1.1    | `Georgia, "Times New Roman", serif`    |
| Corps et interface     | **Inter** (sans-serif moderne et lisible) | SIL OFL 1.1    | `system-ui, -apple-system, "Segoe UI", sans-serif` |

Ces deux polices sont librement utilisables, distribuables et accessibles. Ne pas utiliser de police propriétaire ou nécessitant une licence payante.

### 3.2 Hiérarchie typographique

| Niveau        | Taille (pourcentage de base)      | Interligne | Graisse | Espacement                  |
| ------------- | --------------------------------- | ---------- | ------- | --------------------------- |
| Titre affiché | `clamp(2.75rem, 6vw, 5rem)`       | 1,05       | 500     | `-0.02em`                   |
| Titre 1       | `clamp(2rem, 4vw, 3.25rem)`       | 1,12       | 600     | `-0.01em`                   |
| Titre 2       | `clamp(1.5rem, 2.5vw, 2rem)`      | 1,20       | 600     | `0`                         |
| Titre 3       | `1.25rem`                         | 1,30       | 600     | `0`                         |
| Corps         | `1rem` (16 px)                    | 1,70       | 400     | `0`                         |
| Petit texte   | `0.875rem`                        | 1,60       | 400     | `0`                         |
| Étiquette     | `0.75rem`, majuscules             | 1,40       | 600     | `0.12em`                    |

### 3.3 Règles d'usage

- Cormorant Garamond **uniquement pour les titres et les citations courtes** ; jamais pour les textes longs ni les chiffres d'interface.
- Longueur de ligne confortable : **65 à 75 caractères** pour le corps de texte.
- Espacer les paragraphes de `1em`, jamais de lignes vides multiples.
- Les étiquettes (labels, sur-titres, métadonnées d'œuvre) sont en Inter majuscule avec espacement large.

---

## 4. Composants et interfaces

### 4.1 Header et navigation

- Hauteur desktop `80 px`, mobile `64 px` ; fond ivoire avec bordure basse `#D8CDB8`.
- Logo textuel original en Cormorant Garamond, anthracite ; aucun symbole inspiré d'un logo institutionnel existant.
- Navigation horizontale sur desktop, menu repliable et accessible sur mobile (bouton avec `aria-expanded`, `aria-controls`).
- Élément actif : texte bronze `#7A5A2E` + filet de 2 px en bronze ; **jamais la couleur seule** (ajouter `aria-current="page"`).
- Le header reste discret au scroll ; pas de surcouche opaque systématique.

### 4.2 Footer

- Fond anthracite `#1C1A17`, texte ivoire `#F7F4EC`, accents or clair `#D4AF6A`.
- Organisation en colonnes : identité, navigation, informations pratiques, mentions légales.
- Liens avec soulignement au survol ; focus en or clair.
- Filet supérieur de 1 px en bronze `#7A5A2E`.

### 4.3 Boutons

- Hauteur minimale `44 px` (cible tactile), padding horizontal `24 px`.
- Primaire : fond `#1C1A17`, texte `#F7F4EC`, radius `2 px` ; survol `#2F2B25`.
- Secondaire : fond transparent, bordure 1 px `#7A5A2E`, texte `#1C1A17` ; survol fond `#EDE7D9`.
- Texte seul : bronze `#7A5A2E` avec soulignement fin, survol `#4E3A18`.
- Désactivé : `opacity: 0.5`, `cursor: not-allowed`, `aria-disabled="true"`.
- Transition `background-color`/`color` 150 ms ; jamais de changement de taille au survol.

### 4.4 Cartes

- Fond `#FFFDF8`, bordure 1 px `#D8CDB8`, radius `4 px`.
- Pas d'ombre au repos ; au survol uniquement une ombre légère `0 12px 32px rgba(28, 26, 23, 0.10)` associée à un léger `translateY(-2px)`.
- Structure : visuel, sur-titre (étiquette), titre Cormorant, texte court, lien d'action.
- La carte entière est cliquable uniquement si un vrai lien est présent ; sinon, seul le lien d'action est interactif.
- Espacement interne `24 px`.

### 4.5 Galeries

- Grille responsive : 1 colonne sur mobile, 2 sur tablette, 3 ou 4 sur desktop.
- Gouttières `24 px` desktop, `16 px` mobile.
- Images en ratio constant (`4/3` ou `3/2`), `object-fit: cover`, jamais de déformation.
- `loading="lazy"` sur toutes les images hors du premier écran ; dimensions explicites (`width`/`height` ou `aspect-ratio`) pour éviter les décalages de mise en page.
- Légende sous l'image en petit texte gris chaud `#5A554C`.

### 4.6 Présentation des œuvres

- Fiche œuvre : grand visuel, cartel éditorial à droite sur desktop, dessous sur mobile.
- Cartel : titre en Cormorant Garamond, artiste/date en étiquette, description en Inter.
- Métadonnées présentées en liste sémantique (`<dl>`), jamais uniquement par la couleur.
- Zoom et navigation entre œuvres avec boutons nommés et accessibles au clavier.
- Touche bordeaux `#6E2A3A` réservée aux badge « collection », « coup de cœur » ou équivalent.

### 4.7 Sections éditoriales

- Alternance de fonds ivoire `#F7F4EC` et pierre `#EDE7D9` pour rythmer la page.
- Titre de section précédé d'une étiquette courte en bronze et d'un filet de 48 px.
- Colonne de texte limitée à ~720 px, alignée sur une grille, avec beaucoup d'espace blanc.
- Citations en Cormorant Garamond, filet bordeaux à gauche.

### 4.8 Modales

- Fond anthracite avec opacité 0,72 ; panneau ivoire clair, radius `8 px`, ombre forte mais unique.
- Largeur max `640 px`, hauteur max `90vh`, contenu défilable, padding `32 px`.
- Focus déplacé dans la modale à l'ouverture, restauré à la fermeture ; `aria-modal="true"`, `role="dialog"`, `aria-labelledby`.
- Fermeture par bouton explicite, touches `Échap`, et clic sur le fond.

### 4.9 Formulaires

- Champs : fond `#FFFDF8`, bordure 1 px `#8E8068`, radius `2 px`, hauteur `44 px`.
- Label toujours visible et associé via `for`/`id`.
- Message d'erreur textuel sous le champ, en bordeaux `#6E2A3A`, avec `aria-describedby` et `aria-invalid`.
- État de focus : bordure bronze `#7A5A2E` + anneau 2 px, décalage 3 px.
- Bouton de soumission primaire ; jamais de validation reposant sur la couleur seule.

### 4.10 Animations et transitions

| Durée   | Usage                                  |
| ------- | -------------------------------------- |
| 150 ms  | Survol, changements de couleur         |
| 250 ms  | Ouverture de menu, apparition de carte |
| 400 ms  | Transitions de section, modales        |

- Courbe : `cubic-bezier(0.22, 0.61, 0.36, 1)`.
- Animer uniquement `transform` et `opacity` ; éviter `width`, `height`, `top`, `left` et `filter` coûteux.
- **Respect de `prefers-reduced-motion`** : réduire à `0.01ms` ou supprimer toutes les animations non essentielles.
- Aucun clignotement, aucune animation automatique en boucle.

### 4.11 Icônes

- Trait de `1,75 px`, couleur `currentColor`, taille `24 px` (20 px sur mobile).
- Icône décorative : `aria-hidden="true"`. Icône porteuse de sens : nom accessible via le texte du bouton ou `aria-label`.
- Style linéaire et sobre, cohérent avec l'architecture classique ; pas d'icônes pleines ou néon.

### 4.12 Éléments interactifs

- Cible tactile minimale `24 × 24 px` (WCAG 2.2 AA), `44 × 44 px` recommandé.
- Ordre de tabulation conforme à l'ordre visuel ; pas de `tabindex` positif.
- Focus toujours visible ; ne jamais utiliser `outline: none` sans alternatives visibles.
- Info au survol conservée au focus clavier (`:hover, :focus-visible`).

---

## 5. Espacements, arrondis, ombres, composition

### Échelle d'espacement (base 4 px)

```text
4  8  12  16  24  32  48  64  96  128 px
```

- Utiliser exclusivement cette échelle.
- Padding interne courant : `16 px` mobile, `24 px` desktop.
- Marge verticale entre sections : `64 px` mobile, `96–128 px` desktop.

### Arrondis

- `0 px` — structure, cartels, filets (esprit néoclassique).
- `2 px` — boutons et champs.
- `4 px` — cartes.
- `8 px` — modales.
- `999 px` — pastilles/badges uniquement.

### Ombres

```css
--shadow-subtle: 0 1px 2px rgba(28, 26, 23, 0.06);
--shadow-raised: 0 12px 32px rgba(28, 26, 23, 0.10);
```

- Ombres très légères, jamais colorées, jamais sur le texte.
- Pas d'ombre au repos sur les cartes ; une seule ombre « raised » au survol.

### Composition

- Grille : 4 colonnes sur mobile, 8 sur tablette, 12 sur desktop.
- Conteneur : largeur max `1200 px`, gouttières `16 px` mobile / `24 px` desktop.
- Rythme vertical basé sur multiples de 8 px, espaces généreux entre les blocs.
- Hiérarchie visuelle par la taille, le poids et l'espace — jamais par une multiplication d'effets.
- Asymétrie maîtrisée acceptable pour les pages éditoriales, symétrie pour les en-têtes et les grilles d'œuvres.

---

## 6. Responsive

- **Mobile First** : écrire les styles de base pour mobile, puis ajouter des points de rupture.
- Points de rupture : `640 px`, `768 px`, `1024 px`, `1440 px`.
- Aucun débordement horizontal : pas de largeur fixe supérieure au viewport, images `max-width: 100%`, mots longs gérés (`overflow-wrap`).
- Navigation mobile repliée avec bouton accessible et menu fermé par défaut.
- Les tableaux et galeries restent lisibles sans zoom horizontal sur mobile.

---

## 7. Accessibilité (WCAG 2.2 AA)

- Contrastes conformes (voir §2.3) ; l'or brut n'est jamais utilisé comme texte sur fond clair.
- Navigation complète au clavier, focus visible en permanence.
- Structure sémantique : `header`, `nav`, `main`, `section`, `article`, `footer`, titres hiérarchisés.
- Attributs ARIA pertinents et uniquement lorsque nécessaire.
- Textes alternatifs significatifs pour les images ; images décoratives avec `alt=""`.
- Formulaires avec labels, erreurs textuelles et `aria-describedby`.
- `prefers-reduced-motion` respecté.
- Aucune information (actif, erreur, sélection) transmise uniquement par la couleur.
- Cibles tactiles ≥ 24 × 24 px, recommandé 44 × 44 px.

---

## 8. Performances

- Images redimensionnées selon leur contexte, formats modernes (`WebP`/`AVIF`) avec repli.
- `loading="lazy"` hors premier écran, `fetchpriority="high"` sur l'image principale si pertinente.
- Dimensions ou `aspect-ratio` explicites pour éviter les décalages de mise en page (CLS).
- Polices auto-hébergées en WOFF2 avec `font-display: swap` et préchargement ciblé.
- Peu de dépendances : privilégier CSS natif (grille, variables, `:focus-visible`) avant une bibliothèque.
- Animations limitées à `transform`/`opacity`.
- **Ne jamais sacrifier l'accessibilité ou la maintenabilité pour un gain de performance marginal.**
- SEO : titres de page uniques, métadonnées descriptives, URLs lisibles, plan du site si utile.

---

## 9. Scène d'introduction (déclinaison sombre)

La page d'accueil est volontairement plus immersive que le reste du site : elle utilise une **déclinaison sombre** de la charte, validée pour ce projet.

- **Extérieur :** façade néoclassique originale de nuit, pierre sombre `#393329` / `#6B6152`, ciel `#0B0D12` → `#1C1A17`, portes centrales éclairées en or `#D4AF6A`, bannières bordeaux `#6E2A3A`.
- **Hall :** murs anthracite `#1C1A17`, sol pierre sombre `#4A4337` → `#15130F`, couloir central au rez-de-chaussée, deux escaliers symétriques à gauche et à droite, accents or.
- **Textes des scènes :** ivoire `#F7F4EC` sur fond anthracite (15,80:1) ; titres en Cormorant Garamond, étiquettes en Inter.
- **Interactions :** or `#D4AF6A` sur anthracite (8,38:1), anneau de focus de 2 px avec décalage de 3 px.
- **Illustrations :** SVG originaux intégrés au code (`src/components/scenes/`), sans logo, monogramme ni motif reconnaissable d'un musée réel. Le hall utilise une perspective à un point de fuite (sol, plafond et colonnes convergents) et des escaliers en trompe-l'œil, avec marches rétrécissantes et garde-corps.
- **Transition :** le défilement fait « avancer » la façade vers les portes (zoom), tandis que le hall apparaît en profondeur à travers un voile léger — l'effet doit évoquer l'entrée dans le musée, pas un simple changement de section ; `prefers-reduced-motion` supprime l'animation et le défilement fluide.
- **Rez-de-chaussée :** arches emboîtées, faisceau lumineux descendant, halo au sol, niches et luminaire suspendu. Une pulsation lente de la lumière (`hall-breathe`, 7 s) reste discrète et est désactivée par `prefers-reduced-motion`.
- **Barre de défilement :** masquée visuellement, mais le défilement reste actif puisqu'il pilote la transition. Aucun débordement horizontal ni dépassement élastique : le scroll s'arrête net au ciel (haut) et au sol (bas), et se verrouille une fois le hall atteint — dès le maximum, ou après un court délai dans le hall : on ne ressort pas du musée.
- **Zones cliquables :** les portes sont des tracés SVG situés dans le même repère que la façade, alignés sur le vantail et son cadre ; les trois chemins restent des boutons accessibles au clavier avec `aria-label` ; le message « bientôt disponible » est annoncé via `aria-live="polite"`.
- **Parcours vers le jeu :** activer « Escalier de gauche » lance un trajet immersif — zoom sur l'escalier (1,2 s), allée en perspective (`src/components/scenes/MuseumGalleryArt.vue`, fondu 0,8 s), approche progressive du tableau (1,3 s), ralenti devant lui (~1 s) puis zoom final (0,6 s) qui ouvre le labyrinthe ; la toile montre un simple aperçu dessiné du jeu, sans en dépendre ; Échap annule à tout instant et restaure le focus sur le bouton ; parcours conservé sous `prefers-reduced-motion` car déclenché par une action utilisateur (exception documentée).
- **Casino : guichet et salle des machines :** pour l'escalier droit, l'allée affiche un guichet à la place du tableau : à la première descente de la session, un cartel HTML annoncé en `aria-live` (« Le guichet vous remet 500 points ») apparaît pendant la pause — les descentes suivantes passent simplement à côté ; l'allée zoome ensuite vers le comptoir (1,9×) pendant que le cartel s'estompe, puis la caméra pan vers la droite : la salle des machines (`CasinoFloor.vue`) se fond par-dessus, scène immersive à part entière (SVG de salle, bornes dessinées, zones de clic dans le même repère SVG comme les portes de l'entrée, `role="dialog"`, focus capturé, Échap = retour au hall) ; **les trois bornes sont jouables** (roulette au centre, plinko à gauche, machine à sous à droite — écrans différenciés) : choisir une borne zoome dessus puis ouvre le salon de jeux pré-sélectionné sur ce jeu (`Game.vue`, prop `initial-game`) — fermer le jeu recule la caméra et rend la main à la salle (focus sur la borne) ; le solde vit dans `useCasinoBalance` (`sessionStorage`, pas de BDD) et sera consommé par les jeux.
- **Fluidité et effets 3D :** la transition extérieur → hall zoome en visant exactement les portes (800×640, même repère SVG pour le visuel et les zones de clic) avec un zoom qui accélère — les portes occupent presque tout l'écran avant la bascule — pendant que le hall démarre proche de nous et recule à sa place : on « traverse » le seuil ; les escaliers du hall restent en trompe-l'œil stylisé (giron en dégradé, nez contrasté, arête dorée) et les parcours vers les jeux zooment modérément (~2,2×, sans rotation) vers le bas de la scène ; « Rez-de-chaussée » lance une avancée courte (~3 s) vers le couloir central avant l'ouverture franche de la galerie ; tous ces mouvements n'animent que `transform`/`opacity` et restent actifs sous `prefers-reduced-motion` (déclenchés par une action utilisateur, exception documentée).
- **Rue en avant-plan :** bandeau urbain nocturne (trottoir, bordure de pierre, parking vide, arbres d'alignement, lampadaires) en perspective à un point de fuite alignée sur la façade (`src/components/scenes/MuseumStreetArt.vue`) ; halos et flaques lumineuses en or `#D4AF6A`, ombres portées douces.
- **Parallaxe avant :** au défilement, l'avant-plan descend et grossit plus vite que la façade (`transform`/`opacity` uniquement) et disparaît avant elle, pour accentuer la sensation de profondeur ; désactivé par `prefers-reduced-motion`.
- **Vie ambiante :** oscillation lente des feuillages (~8 s), pulsation des halos (~7 s) et scintillement discret de quelques étoiles (~6 s), uniquement sous `prefers-reduced-motion: no-preference` ; au survol, lampadaires et feuillages s'intensifient discrètement — effets purement décoratifs, non focusables, `aria-hidden`.

Cette déclinaison ne remplace pas la charte claire : elle s'applique uniquement aux scènes d'introduction.

## 10. À ne pas faire

- Reproduire le logo, le monogramme, les motifs ou la palette exacte du Louvre ou d'un autre musée.
- Utiliser l'or `#B08D57` comme texte ou bordure de champ sur fond ivoire.
- Empiler ombres, dégradés et effets de verre « premium » génériques.
- Surcharger les pages de cartes ou d'animations : laisser respirer les œuvres.
- Créer un débordement horizontal, même « mineur ».
- Supprimer l'indicateur de focus pour des raisons esthétiques.
- Introduire une police ou une bibliothèque propriétaire sans justification et validation.
