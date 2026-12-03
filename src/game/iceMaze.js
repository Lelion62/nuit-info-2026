/**
 * Jeu « Le Labyrinthe de Glace ».
 *
 * Logique autonome extraite du prototype HTML : elle est montée par le
 * composant Vue IceMazeGame et rendue dans un canvas.
 *
 * @param {HTMLElement} root Racine de l'interface du jeu.
 * @returns {(() => void) | undefined} Fonction de nettoyage à appeler au démontage.
 */
export function createIceMaze(root) {
  'use strict';
/* ============================================================
         Initialisation et références DOM
         ============================================================ */
const canvas = root.querySelector('.js-canvas');
      const ctx = canvas && canvas.getContext('2d');
      if (!canvas || !ctx) return;

      const el = {
        header: root.querySelector('.im__header'),
        footer: root.querySelector('.im__footer'),
        legend: root.querySelector('.im__legend'),
        partie: root.querySelector('.js-partie'),
        coups: root.querySelector('.js-coups'),
        reserveStat: root.querySelector('.js-reserve-stat'),
        boost: root.querySelector('.js-boost'),
        boostStat: root.querySelector('.js-boost-stat'),
        rating: root.querySelector('.js-rating'),
        difficulty: root.querySelector('.js-difficulty'),
        restart: root.querySelector('.js-restart'),
        overlay: root.querySelector('.js-overlay'),
        overlayCard: root.querySelector('.js-overlay-card'),
        overlayKicker: root.querySelector('.js-overlay-kicker'),
        overlayTitle: root.querySelector('.js-overlay-title'),
        overlayText: root.querySelector('.js-overlay-text'),
        intro: root.querySelector('.js-intro'),
        result: root.querySelector('.js-result'),
        resultDifficulty: root.querySelector('.js-result-difficulty'),
        resultMoves: root.querySelector('.js-result-moves'),
        resultStars: root.querySelector('.js-result-stars'),
        resultRating: root.querySelector('.js-result-rating'),
        replay: root.querySelector('.js-replay'),
        choose: root.querySelector('.js-choose'),
        help: root.querySelector('.js-help'),
        controls: root.querySelector('.js-controls'),
        srStatus: root.querySelector('.js-sr-status')
      };

      // Identifiants uniques pour que plusieurs instances puissent cohabiter.
      const uid = 'im-' + Math.random().toString(36).slice(2, 8);
      if (el.help) el.help.id = uid + '-help';
      if (el.controls) el.controls.id = uid + '-controls';
      if (el.overlayTitle) el.overlayTitle.id = uid + '-overlay-title';
      if (el.overlayText) el.overlayText.id = uid + '-overlay-text';
      if (el.overlayCard) {
        el.overlayCard.setAttribute('aria-labelledby', uid + '-overlay-title');
        el.overlayCard.setAttribute('aria-describedby', uid + '-overlay-text');
      }
      if (el.help) {
        canvas.setAttribute('aria-describedby', el.help.id);
        if (el.restart) el.restart.setAttribute('aria-describedby', el.help.id);
      }

      // Le composant peut démonter le jeu : on centralise l'arrêt des
      // écouteurs, des minuteurs et de la boucle d'animation.
      const controller = new AbortController();
      const signal = controller.signal;
      const timeouts = new Set();
      const holdStops = new Set();
      let destroyed = false;
      let rafId = 0;
      let resizeFrame = 0;
      let resizeObserver = null;
      let motionQuery = null;
      let syncMotion = null;

      function schedule(callback, delay) {
        const id = window.setTimeout(() => {
          timeouts.delete(id);
          if (!destroyed) callback();
        }, delay);
        timeouts.add(id);
        return id;
      }

      /* ============================================================
         Constantes et état du jeu
         ============================================================ */
      const WALL = 0;
      const FLOOR = 1;
      const BREAKABLE = 2;
      const FRAGILE = 3;
      const COLLAPSED = 4;
      const COLLAPSING = 5;

      const DIRS = {
        up: { dx: 0, dy: -1 },
        right: { dx: 1, dy: 0 },
        down: { dx: 0, dy: 1 },
        left: { dx: -1, dy: 0 }
      };
      const DIR_LIST = [DIRS.up, DIRS.right, DIRS.down, DIRS.left];

      // event.key respecte la disposition du clavier (AZERTY et QWERTY).
      const KEY_TO_DIR = {
        arrowup: 'up', arrowright: 'right', arrowdown: 'down', arrowleft: 'left',
        z: 'up', w: 'up', s: 'down', q: 'left', a: 'left', d: 'right'
      };

      // Chaque difficulté module la taille de la grille, la sinuosité, la
      // densité des obstacles et le nombre de goulots obligatoires.
      // minObstacles : obstacles traversés par le meilleur itinéraire ;
      // minForcedBreakables : cassables obligatoires sur ce même itinéraire ;
      // Les seuils d'étoiles sont exprimés en coups au-delà du plus court
      // itinéraire physiquement possible (state.par).
      const DIFFICULTIES = {
        easy: {
          id: 'easy',
          label: 'Facile',
          cols: 11,
          rows: 9,
          loops: 0.06,
          breakableDensity: 0.05,
          fragileDensity: 0.12,
          breakableShare: 0.4,
          minObstacles: 1,
          minForcedBreakables: 1,
          fish: 2,
          fishCharges: [2, 3],
          chargeSlack: 1,
          reserveMargin: 18,
          crustaceans: 2,
          crustaceanBonus: [4, 6],
          starMargin3: 8,
          starMargin2: 24
        },
        medium: {
          id: 'medium',
          label: 'Moyen',
          cols: 15,
          rows: 11,
          loops: 0.11,
          breakableDensity: 0.08,
          fragileDensity: 0.18,
          breakableShare: 0.45,
          minObstacles: 2,
          minForcedBreakables: 2,
          fish: 2,
          fishCharges: [3, 4],
          chargeSlack: 2,
          reserveMargin: 12,
          crustaceans: 2,
          crustaceanBonus: [3, 5],
          starMargin3: 6,
          starMargin2: 18
        },
        hard: {
          id: 'hard',
          label: 'Difficile',
          cols: 19,
          rows: 13,
          loops: 0.16,
          breakableDensity: 0.11,
          fragileDensity: 0.24,
          breakableShare: 0.5,
          minObstacles: 4,
          minForcedBreakables: 3,
          fish: 3,
          fishCharges: [3, 5],
          chargeSlack: 3,
          reserveMargin: 8,
          crustaceans: 3,
          crustaceanBonus: [3, 4],
          starMargin3: 5,
          starMargin2: 14
        }
      };

      const state = {
        grid: [],
        cols: 0,
        rows: 0,
        start: { x: 1, y: 1 },
        exit: { x: 1, y: 1 },
        player: { x: 1, y: 1, dir: 'down', anim: null, bump: 0 },
        fishCharges: 0,
        movesReserve: 0,
        movesLeft: 0,
        partie: 0,
        difficulty: 'medium',
        moves: 0,
        par: 1,
        stars: 0,
        status: 'playing',
        overlayKind: 'intro',
        time: 0,
        particles: [],
        snow: [],
        toasts: [],
        visitedFragile: new Set(),
        tile: 24,
        pad: 12,
        logicalW: 0,
        logicalH: 0,
        dpr: 1,
        moveDuration: 0.14,
        shake: 0,
        winTimer: 0,
        winPresented: false,
        fallTimer: 0,
        fallPresented: false,
        fallReason: 'ice',
        loseTimer: 0,
        losePresented: false,
        overlayVisible: false,
        reducedMotion: false
      };

      /* ============================================================
         Petits utilitaires
         ============================================================ */
      function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
      }

      function lerp(a, b, t) {
        return a + (b - a) * t;
      }

      function easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
      }

      function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      }

      function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          const tmp = array[i];
          array[i] = array[j];
          array[j] = tmp;
        }
        return array;
      }

      function randomInt(min, max) {
        return min + Math.floor(Math.random() * (max - min + 1));
      }

      // Bruit déterministe : évite que les détails de la glace changent à chaque frame.
      function hash2(x, y) {
        let h = Math.imul(x + 17, 374761393) + Math.imul(y + 31, 668265263);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
      }

      function idx(x, y) {
        return y * state.cols + x;
      }

      function cellAt(x, y) {
        return state.grid[idx(x, y)];
      }

      function insideMaze(x, y) {
        return x >= 0 && y >= 0 && x < state.cols && y < state.rows;
      }

      function plural(n, singular, pluralForm) {
        return n + ' ' + (n > 1 ? pluralForm : singular);
      }

      function announce(message) {
        if (!el.srStatus) return;
        el.srStatus.textContent = '';
        schedule(() => {
          if (el.srStatus) el.srStatus.textContent = message;
        }, 30);
      }

      function showToast(text, type) {
        state.toasts.push({ text, type: type || 'info', t: 0, life: 1.9 });
        if (state.toasts.length > 3) state.toasts.shift();
      }

      /* ============================================================
         Génération du labyrinthe
         ============================================================ */
      function difficultyConfig(id) {
        return DIFFICULTIES[id] || DIFFICULTIES[state.difficulty] || DIFFICULTIES.medium;
      }

      function chooseGridSize(config) {
        // La largeur disponible prime pour éviter les cases illisibles sur
        // mobile ; la difficulté choisit ensuite la taille cible.
        const available = Math.max(280, Math.min(root.clientWidth || 760, 1080));
        const maxCols = clamp(Math.floor((available - 28) / 16), 9, 25);
        let cols = Math.min(config.cols, maxCols);
        if (cols % 2 === 0) cols -= 1;
        let rows = config.rows;
        if (rows % 2 === 0) rows -= 1;
        return { cols, rows };
      }

      function bfsFrom(startIndex, canWalk) {
        const total = state.cols * state.rows;
        const dist = new Int16Array(total).fill(-1);
        const parent = new Int32Array(total).fill(-1);
        const queue = [startIndex];
        const walk = canWalk || function (type) {
          return type === FLOOR || type === FRAGILE;
        };
        dist[startIndex] = 0;

        for (let head = 0; head < queue.length; head++) {
          const current = queue[head];
          const x = current % state.cols;
          const y = (current / state.cols) | 0;

          for (const dir of DIR_LIST) {
            const nx = x + dir.dx;
            const ny = y + dir.dy;
            if (!insideMaze(nx, ny)) continue;
            const next = idx(nx, ny);
            if (!walk(state.grid[next].type)) continue;
            if (dist[next] !== -1) continue;
            dist[next] = dist[current] + 1;
            parent[next] = current;
            queue.push(next);
          }
        }

        return { dist, parent };
      }

      /* Prédicats de traversée partagés par la génération et la validation :
         CLEAN = sol simple uniquement, SOFT = sol + fragile (sans casser),
         FULL = tout ce qui peut être traversé en franchissant des obstacles. */
      const CLEAN_WALK = function (type) { return type === FLOOR; };
      const SOFT_WALK = function (type) { return type === FLOOR || type === FRAGILE; };
      const FULL_WALK = function (type) {
        return type === FLOOR || type === FRAGILE || type === BREAKABLE;
      };
      const weighObstacle = function (type) {
        return type === FRAGILE || type === BREAKABLE ? 1 : 0;
      };
      const weighBreakable = function (type) {
        return type === BREAKABLE ? 1 : 0;
      };

      // Reconstruit un itinéraire à partir d'un tableau de parents.
      function tracePath(parent, endIndex) {
        const path = [];
        let cursor = endIndex;
        while (cursor !== -1 && cursor !== undefined) {
          path.push(cursor);
          cursor = parent[cursor];
        }
        path.reverse();
        return path;
      }

      // Parcours qui franchit le moins d'obstacles possible (0-1 BFS) :
      // chaque case fragile ou cassable coûtant 1, le coût renvoyé est le
      // nombre minimal d'obstacles (cassables si `weigh` ne les compte pas
      // tous) sur n'importe quel itinéraire départ → sortie.
      function leastObstacleRoute(startIndex, exitIndex, weigh) {
        const total = state.cols * state.rows;
        const best = new Int16Array(total).fill(-1);
        const parent = new Int32Array(total).fill(-1);
        best[startIndex] = 0;
        let frontier = [startIndex];
        let pending = []; // découvertes à coût + 1, traitées au niveau suivant
        let cost = 0;

        while (frontier.length || pending.length) {
          if (!frontier.length) {
            cost += 1;
            frontier = pending;
            pending = [];
          }
          const sameCost = [];
          for (let i = 0; i < frontier.length; i++) {
            const current = frontier[i];
            if (best[current] !== cost) continue;
            const x = current % state.cols;
            const y = (current / state.cols) | 0;
            for (const dir of DIR_LIST) {
              const nx = x + dir.dx;
              const ny = y + dir.dy;
              if (!insideMaze(nx, ny)) continue;
              const next = idx(nx, ny);
              const type = state.grid[next].type;
              if (!FULL_WALK(type)) continue;
              const weight = weigh(type);
              const candidate = cost + weight;
              if (best[next] !== -1 && best[next] <= candidate) continue;
              best[next] = candidate;
              parent[next] = current;
              if (weight === 0) sameCost.push(next);
              else pending.push(next);
            }
          }
          frontier = sameCost;
        }

        return { cost: best[exitIndex], parent: parent };
      }

      // Degré d'une case : nombre de voisins traversables.
      function walkableDegree(index, walk) {
        const x = index % state.cols;
        const y = (index / state.cols) | 0;
        let degree = 0;
        for (const dir of DIR_LIST) {
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          if (insideMaze(nx, ny) && walk(state.grid[idx(nx, ny)].type)) degree++;
        }
        return degree;
      }

      // Nombre de parois pleines (ou bords) autour d'une case.
      function solidNeighbours(index) {
        const x = index % state.cols;
        const y = (index / state.cols) | 0;
        let solid = 0;
        for (const dir of DIR_LIST) {
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          if (!insideMaze(nx, ny) || !FULL_WALK(state.grid[idx(nx, ny)].type)) solid++;
        }
        return solid;
      }

      // Point d'articulation : retirer la case déconnecte le labyrinthe.
      // C'est le candidat idéal pour un goulot incontournable.
      function isArticulation(index, walk) {
        const x = index % state.cols;
        const y = (index / state.cols) | 0;
        const neighbours = [];
        for (const dir of DIR_LIST) {
          const nx = x + dir.dx;
          const ny = y + dir.dy;
          if (insideMaze(nx, ny) && walk(state.grid[idx(nx, ny)].type)) {
            neighbours.push(idx(nx, ny));
          }
        }
        if (neighbours.length < 2) return false;

        const total = state.cols * state.rows;
        const seen = new Uint8Array(total);
        seen[index] = 1;
        const queue = [neighbours[0]];
        seen[neighbours[0]] = 1;
        for (let head = 0; head < queue.length; head++) {
          const current = queue[head];
          const cx = current % state.cols;
          const cy = (current / state.cols) | 0;
          for (const dir of DIR_LIST) {
            const nx = cx + dir.dx;
            const ny = cy + dir.dy;
            if (!insideMaze(nx, ny)) continue;
            const n = idx(nx, ny);
            if (seen[n]) continue;
            if (!walk(state.grid[n].type)) continue;
            seen[n] = 1;
            queue.push(n);
          }
        }
        for (let i = 1; i < neighbours.length; i++) {
          if (!seen[neighbours[i]]) return true;
        }
        return false;
      }

      // Un goulot est un passage étroit (au moins deux parois autour) ou un
      // point d'articulation du labyrinthe.
      function isChokeCell(index) {
        if (solidNeighbours(index) >= 2) return true;
        return isArticulation(index, FULL_WALK);
      }

      // Choisit, parmi les cases d'un itinéraire, celle que l'on transforme
      // en obstacle : les points de passage obligés d'abord, puis les
      // couloirs étroits. Un léger aléa garde des parties variées. Les cases
      // trop proches du départ sont épargnées pour garder une poche ouverte
      // (et avec elle, de la place pour les poissons et crustacés).
      function chooseCutCell(path, startIndex, exitIndex, startDist) {
        let best = -1;
        let bestScore = -Infinity;
        for (const i of path) {
          if (i === startIndex || i === exitIndex) continue;
          if (state.grid[i].type !== FLOOR) continue;
          if (startDist && startDist[i] >= 0 && startDist[i] <= 2) continue;
          const solid = solidNeighbours(i);
          const articulation = isArticulation(i, FULL_WALK) ? 1 : 0;
          const score = articulation * 100 + solid * 10 + Math.random() * 6 - 3;
          if (score > bestScore) {
            bestScore = score;
            best = i;
          }
        }
        return best;
      }

      function buildLevel() {
        const config = difficultyConfig();
        const size = chooseGridSize(config);
        state.cols = size.cols;
        state.rows = size.rows;
        const total = state.cols * state.rows;

        // Toutes les cases commencent comme des blocs de glace.
        const grid = new Array(total);
        for (let i = 0; i < total; i++) {
          const x = i % state.cols;
          const y = (i / state.cols) | 0;
          grid[i] = {
            type: WALL,
            seed: hash2(x, y),
            item: null,
            exit: false,
            start: false,
            collapseT: 0,
            broken: false
          };
        }
        state.grid = grid;

        const isFloor = function (x, y) {
          return insideMaze(x, y) && grid[idx(x, y)].type === FLOOR;
        };

        // Creusement par backtracking récursif (itératif) sur une grille impaire.
        const startX = 1;
        const startY = 1;
        grid[idx(startX, startY)].type = FLOOR;
        const stack = [[startX, startY]];
        const visited = new Set([idx(startX, startY)]);

        while (stack.length) {
          const current = stack[stack.length - 1];
          const x = current[0];
          const y = current[1];
          const options = [];

          for (const dir of DIR_LIST) {
            const nx = x + dir.dx * 2;
            const ny = y + dir.dy * 2;
            if (nx <= 0 || ny <= 0 || nx >= state.cols - 1 || ny >= state.rows - 1) continue;
            if (!visited.has(idx(nx, ny))) options.push([nx, ny]);
          }

          if (!options.length) {
            stack.pop();
            continue;
          }

          const next = options[Math.floor(Math.random() * options.length)];
          const nx = next[0];
          const ny = next[1];
          grid[idx((x + nx) / 2, (y + ny) / 2)].type = FLOOR;
          grid[idx(nx, ny)].type = FLOOR;
          visited.add(idx(nx, ny));
          stack.push(next);
        }

        // Boucles et fausses pistes : on rouvre une partie des cloisons
        // entre deux couloirs. Le labyrinthe cesse d'être un simple arbre
        // et propose plusieurs itinéraires trompeurs.
        const loopCandidates = [];
        for (let y = 1; y < state.rows - 1; y++) {
          for (let x = 1; x < state.cols - 1; x++) {
            const i = idx(x, y);
            if (grid[i].type !== WALL) continue;
            const north = isFloor(x, y - 1);
            const south = isFloor(x, y + 1);
            const west = isFloor(x - 1, y);
            const east = isFloor(x + 1, y);
            if ((north && south && !east && !west) || (east && west && !north && !south)) {
              loopCandidates.push(i);
            }
          }
        }
        shuffle(loopCandidates);
        const loopCount = Math.min(
          loopCandidates.length,
          Math.round(loopCandidates.length * config.loops)
        );
        for (let i = 0; i < loopCount; i++) grid[loopCandidates[i]].type = FLOOR;

        // Point de départ.
        const startIndex = idx(startX, startY);
        grid[startIndex].start = true;
        state.start = { x: startX, y: startY };

        // La sortie est la case la plus éloignée du départ.
        const routeBfs = bfsFrom(startIndex);
        let exitIndex = startIndex;
        for (let i = 0; i < total; i++) {
          if (grid[i].type === FLOOR && routeBfs.dist[i] > routeBfs.dist[exitIndex]) {
            exitIndex = i;
          }
        }
        grid[exitIndex].exit = true;
        state.exit = { x: exitIndex % state.cols, y: (exitIndex / state.cols) | 0 };

        /* ------------------------------------------------------------
           Phase 1 — goulots obligatoires : tant qu'un itinéraire reste
           trop facile (chemin sans obstacle, pas assez d'obstacles ou de
           cassables sur le meilleur parcours), on transforme en obstacle
           une case de goulot de cet itinéraire. Le graphe « propre » ne
           fait que rétrécir : la boucle termine toujours.
           ------------------------------------------------------------ */
        const nextObstacleType = function (breakablesSoFar) {
          if (breakablesSoFar < config.minForcedBreakables) return BREAKABLE;
          return Math.random() < config.breakableShare ? BREAKABLE : FRAGILE;
        };

        let forcedBreakables = 0;
        let sealed = false;
        for (let cut = 0; cut < 60 && !sealed; cut++) {
          const clean = bfsFrom(startIndex, CLEAN_WALK);
          const obsRoute = leastObstacleRoute(startIndex, exitIndex, weighObstacle);
          const brkRoute = leastObstacleRoute(startIndex, exitIndex, weighBreakable);
          if (obsRoute.cost < 0 || brkRoute.cost < 0) return false;

          if (
            clean.dist[exitIndex] < 0 &&
            obsRoute.cost >= config.minObstacles &&
            brkRoute.cost >= config.minForcedBreakables
          ) {
            sealed = true;
            break;
          }

          let path;
          if (brkRoute.cost < config.minForcedBreakables) {
            path = tracePath(brkRoute.parent, exitIndex);
          } else if (obsRoute.cost < config.minObstacles) {
            path = tracePath(obsRoute.parent, exitIndex);
          } else {
            path = tracePath(clean.parent, exitIndex);
          }

          const cell = chooseCutCell(path, startIndex, exitIndex, routeBfs.dist);
          if (cell < 0) return false;
          const type = nextObstacleType(forcedBreakables);
          grid[cell].type = type;
          if (type === BREAKABLE) forcedBreakables++;
        }
        if (!sealed) return false;

        /* ------------------------------------------------------------
           Phase 2 — densité complémentaire : obstacles supplémentaires,
           mais uniquement sur des goulots (couloirs étroits ou points
           d'articulation), jamais en pleine zone ouverte.
           ------------------------------------------------------------ */
        let floorCount = 0;
        for (let i = 0; i < total; i++) {
          if (grid[i].type === FLOOR) floorCount++;
        }
        const extraBreakableTarget = Math.max(
          0,
          Math.round(floorCount * config.breakableDensity) - forcedBreakables
        );

        const chokeFloors = [];
        for (let i = 0; i < total; i++) {
          if (grid[i].type !== FLOOR) continue;
          if (i === startIndex || i === exitIndex) continue;
          if (!isChokeCell(i)) continue;
          chokeFloors.push(i);
        }
        shuffle(chokeFloors);

        let extraBreakables = 0;
        for (const i of chokeFloors) {
          if (extraBreakables >= extraBreakableTarget) break;
          grid[i].type = BREAKABLE;
          extraBreakables++;
        }

        const fragileSeeds = chokeFloors.filter(function (i) {
          return grid[i].type === FLOOR;
        });
        shuffle(fragileSeeds);
        const fragileTarget = Math.min(
          fragileSeeds.length,
          Math.max(3, Math.round(chokeFloors.length * config.fragileDensity))
        );
        let fragilePlaced = 0;
        for (const seed of fragileSeeds) {
          if (fragilePlaced >= fragileTarget) break;
          if (grid[seed].type !== FLOOR) continue;
          grid[seed].type = FRAGILE;
          fragilePlaced++;

          const sx = seed % state.cols;
          const sy = (seed / state.cols) | 0;
          const neighbours = [];
          for (const dir of DIR_LIST) {
            const nx = sx + dir.dx;
            const ny = sy + dir.dy;
            if (!insideMaze(nx, ny)) continue;
            const j = idx(nx, ny);
            if (j === startIndex || j === exitIndex) continue;
            if (grid[j].type !== FLOOR || !isChokeCell(j)) continue;
            neighbours.push(j);
          }
          shuffle(neighbours);
          const extra = Math.min(neighbours.length, randomInt(1, 2));
          for (let k = 0; k < extra && fragilePlaced < fragileTarget; k++) {
            grid[neighbours[k]].type = FRAGILE;
            fragilePlaced++;
          }
        }

        /* ------------------------------------------------------------
           Phase 3 — poissons, crustacés et réserve de coups : tout est
           placé dans la zone atteignable sans rien casser, le plus près
           possible de l'itinéraire naturel. Le total des charges de casse
           couvre les cassables obligatoires, et la réserve initiale de
           coups permet toujours de finir sans ramasser de crustacé.
           ------------------------------------------------------------ */
        const softBfs = bfsFrom(startIndex, SOFT_WALK);
        const structFromStart = bfsFrom(startIndex, FULL_WALK);
        const structFromExit = bfsFrom(exitIndex, FULL_WALK);
        state.par = Math.max(1, structFromStart.dist[exitIndex]);
        state.movesReserve = state.par + config.reserveMargin;

        const itemCandidates = [];
        for (let i = 0; i < total; i++) {
          if (softBfs.dist[i] < 0) continue;
          if (i === startIndex || i === exitIndex) continue;
          if (grid[i].type !== FLOOR || grid[i].item) continue;
          const there = structFromStart.dist[i];
          const back = structFromExit.dist[i];
          const detour = there < 0 || back < 0 ? 9999 : there + back;
          itemCandidates.push({ index: i, rank: detour + Math.random() * 4 });
        }
        itemCandidates.sort(function (a, b) { return a.rank - b.rank; });

        // Poissons : charges de casse pour les murs fissurés.
        const fishSpots = [];
        for (const candidate of itemCandidates) {
          if (fishSpots.length >= config.fish) break;
          fishSpots.push(candidate.index);
        }

        const finalBrkRoute = leastObstacleRoute(startIndex, exitIndex, weighBreakable);
        const requiredCharges = Math.max(1, finalBrkRoute.cost) + config.chargeSlack;
        const chargeCounts = [];
        for (let i = 0; i < fishSpots.length; i++) {
          chargeCounts.push(randomInt(config.fishCharges[0], config.fishCharges[1]));
        }
        let grantedCharges = chargeCounts.reduce(function (sum, n) { return sum + n; }, 0);
        if (fishSpots.length && grantedCharges < requiredCharges) {
          chargeCounts[chargeCounts.length - 1] += requiredCharges - grantedCharges;
          grantedCharges = requiredCharges;
        }
        fishSpots.forEach(function (cellIndex, i) {
          grid[cellIndex].item = { type: 'fish', charges: chargeCounts[i] };
        });

        // Crustacés : bonus de coups. Ils peuvent se trouver derrière un mur
        // fissuré (la pioche reste toujours suffisante) : il suffit qu'ils
        // soient atteignables en jouant. Jamais sur une dalle fragile.
        const crabCandidates = [];
        for (let i = 0; i < total; i++) {
          if (grid[i].type !== FLOOR || grid[i].item) continue;
          if (i === startIndex || i === exitIndex) continue;
          if (structFromStart.dist[i] < 0) continue;
          if (fishSpots.indexOf(i) !== -1) continue;
          crabCandidates.push({
            index: i,
            rank: (structFromStart.dist[i] + structFromExit.dist[i]) + Math.random() * 4
          });
        }
        crabCandidates.sort(function (a, b) { return a.rank - b.rank; });
        const crabSpots = [];
        for (const candidate of crabCandidates) {
          if (crabSpots.length >= config.crustaceans) break;
          crabSpots.push(candidate.index);
        }
        crabSpots.forEach(function (cellIndex) {
          grid[cellIndex].item = {
            type: 'crustacean',
            moves: randomInt(config.crustaceanBonus[0], config.crustaceanBonus[1])
          };
        });

        /* ------------------------------------------------------------
           Phase 4 — validation algorithmique complète du niveau.
           ------------------------------------------------------------ */
        return validateLevel(config, startIndex, exitIndex, softBfs);
      }

      // Contrôles finaux, indépendants de la construction :
      //  1) aucun itinéraire sans obstacle et minimum d'obstacles respecté ;
      //  2) chaque obstacle se trouve dans un passage contraint ;
      //  3) le niveau reste franchissable avec les poissons, crustacés et
      //     la réserve de coups disponibles ;
      //  4) intégrité des cases de départ et d'arrivée.
      function validateLevel(config, startIndex, exitIndex, softBfs) {
        const total = state.cols * state.rows;
        const grid = state.grid;

        // 1) aucun chemin sans obstacle ne relie le départ à la sortie.
        const clean = bfsFrom(startIndex, CLEAN_WALK);
        if (clean.dist[exitIndex] >= 0) return false;
        const obsRoute = leastObstacleRoute(startIndex, exitIndex, weighObstacle);
        if (obsRoute.cost < config.minObstacles) return false;

        // 2) obstacles situés dans des passages contraints, pas en zone ouverte.
        for (let i = 0; i < total; i++) {
          const type = grid[i].type;
          if (type !== BREAKABLE && type !== FRAGILE) continue;
          if (!isChokeCell(i)) return false;
        }

        // 3) franchissable en tenant compte des poissons, crustacés,
        //    de la réserve de coups et des fragiles.
        const structural = bfsFrom(startIndex, FULL_WALK);
        if (structural.dist[exitIndex] < 0) return false;
        const brkRoute = leastObstacleRoute(startIndex, exitIndex, weighBreakable);
        if (brkRoute.cost < config.minForcedBreakables) return false;

        let fishCount = 0;
        let totalCharges = 0;
        for (let i = 0; i < total; i++) {
          if (!grid[i].item) continue;
          if (grid[i].item.type === 'fish') {
            // Les poissons sont la source des charges : ils doivent rester
            // accessibles sans rien casser, sous peine de blocage.
            if (softBfs.dist[i] < 0) return false;
            fishCount++;
            totalCharges += grid[i].item.charges;
          } else if (structural.dist[i] < 0) {
            return false; // crustacé hors de portée, même en cassant
          }
        }
        if (fishCount === 0 || totalCharges < brkRoute.cost) return false;

        // La réserve initiale doit suffire seule à finir (marge de sécurité),
        // les crustacés n'étant qu'un confort supplémentaire.
        if (state.movesReserve < state.par + 4) return false;

        // 4) intégrité de base.
        if (grid[startIndex].type !== FLOOR || grid[exitIndex].type !== FLOOR) return false;
        if (grid[startIndex].item || grid[exitIndex].item) return false;

        return true;
      }

      function generateLevel() {
        let built = false;
        for (let attempt = 0; attempt < 12 && !built; attempt++) {
          built = buildLevel();
        }

        // Repli défensif (théoriquement inatteignable) : construction brute
        // qui respecte malgré tout la règle « aucun chemin sans obstacle ».
        if (!built) salvageLevel();

        // Réinitialisation de la partie.
        state.player = { x: state.start.x, y: state.start.y, dir: 'down', anim: null, bump: 0 };
        state.fishCharges = 0;
        state.moves = 0;
        state.movesLeft = state.movesReserve;
        state.stars = 0;
        state.status = 'playing';
        state.winTimer = 0;
        state.winPresented = false;
        state.loseTimer = 0;
        state.losePresented = false;
        state.fallTimer = 0;
        state.fallPresented = false;
        state.fallReason = 'ice';
        state.shake = 0;
        state.particles.length = 0;
        state.toasts.length = 0;
        state.visitedFragile.clear();
      }

      // Reconstruction minimale utilisée uniquement si douze tentatives
      // complètes ont échoué : on repart d'une grille propre, on y creuse
      // des goulots le long des plus courts chemins jusqu'à ce qu'aucun
      // itinéraire sans obstacle n'existe, puis on garantit poisson et réserve.
      function salvageLevel() {
        const grid = state.grid;
        for (const cell of grid) {
          if (cell.type === BREAKABLE || cell.type === FRAGILE || cell.type === COLLAPSING) {
            cell.type = FLOOR;
          }
        }
        const startIndex = idx(state.start.x, state.start.y);
        const exitIndex = idx(state.exit.x, state.exit.y);

        let brokenCount = 0;
        for (let cut = 0; cut < grid.length; cut++) {
          const clean = bfsFrom(startIndex, CLEAN_WALK);
          if (clean.dist[exitIndex] < 0) break;
          const path = tracePath(clean.parent, exitIndex);
          const middle = path[Math.floor(path.length / 2)];
          if (middle === undefined || middle === startIndex || middle === exitIndex) break;
          grid[middle].type = BREAKABLE;
          brokenCount++;
        }

        const structural = bfsFrom(startIndex, FULL_WALK);
        state.par = Math.max(1, structural.dist[exitIndex]);

        let pickCell = -1;
        for (let i = 0; i < grid.length; i++) {
          if (grid[i].type === FLOOR && structural.dist[i] >= 0 && i !== startIndex && i !== exitIndex) {
            pickCell = i;
            break;
          }
        }
        if (pickCell >= 0) {
          grid[pickCell].item = { type: 'fish', charges: brokenCount + 2 };
        }
        state.movesReserve = state.par + 12;
      }

      /* ============================================================
         Interface : HUD, overlays et nouvelle partie
         ============================================================ */
      function setGameInert(inert) {
        [el.header, el.legend, el.footer, canvas].forEach(function (node) {
          if (!node) return;
          if (inert) node.setAttribute('inert', '');
          else node.removeAttribute('inert');
        });
      }

      function updateHud() {
        if (el.partie) {
          el.partie.textContent = state.partie > 0
            ? String(state.partie).padStart(2, '0')
            : '—';
        }
        if (el.coups) el.coups.textContent = String(Math.max(0, state.movesLeft));
        if (el.reserveStat) {
          el.reserveStat.classList.toggle('is-low', state.movesLeft <= 5);
        }

        if (el.boost) {
          el.boost.textContent = state.fishCharges > 0
            ? plural(state.fishCharges, 'casse', 'casses')
            : 'Aucune';
        }
        if (el.boostStat) {
          el.boostStat.classList.toggle('is-active', state.fishCharges > 0);
        }
        if (el.difficulty) el.difficulty.value = state.difficulty;
        if (el.restart) el.restart.textContent = 'Nouvelle partie';
      }

      function setOverlayFocus(target) {
        schedule(function () {
          if (state.overlayVisible && target && document.contains(target)) {
            target.focus({ preventScroll: true });
          }
        }, 260);
      }

      function openOverlayShell(kicker, title, text) {
        if (!el.overlay) return;
        state.overlayVisible = true;
        if (el.overlayKicker) el.overlayKicker.textContent = kicker || '';
        if (el.overlayTitle) el.overlayTitle.textContent = title || '';
        if (el.overlayText) el.overlayText.textContent = text || '';
        el.overlay.classList.add('is-visible');
        el.overlay.setAttribute('aria-hidden', 'false');
        setGameInert(true);
      }

      function hideOverlay() {
        if (!el.overlay) {
          state.overlayVisible = false;
          state.overlayKind = 'none';
          setGameInert(false);
          return;
        }
        // Rendre le jeu de nouveau accessible avant de déplacer le focus.
        setGameInert(false);
        if (el.overlay.contains(document.activeElement)) {
          canvas.focus({ preventScroll: true });
        }
        state.overlayVisible = false;
        state.overlayKind = 'none';
        el.overlay.classList.remove('is-visible');
        el.overlay.setAttribute('aria-hidden', 'true');
        if (el.intro) el.intro.hidden = true;
        if (el.result) el.result.hidden = true;
      }

      function highlightDifficulty() {
        const choices = root.querySelectorAll('[data-difficulty]');
        choices.forEach(function (button) {
          button.classList.toggle(
            'is-current',
            button.getAttribute('data-difficulty') === state.difficulty
          );
        });
      }

      function openIntro() {
        state.status = 'intro';
        state.overlayKind = 'intro';
        openOverlayShell(
          'Choisissez votre expédition',
          'Le Labyrinthe de Glace',
          'Traversez la banquise jusqu’à l’arche dorée avant d’épuiser votre réserve de coups. Poissons et crustacés sont vos alliés. Plus la difficulté est élevée, plus le dédale est vaste et piégeux.'
        );
        if (el.intro) el.intro.hidden = false;
        if (el.result) el.result.hidden = true;
        highlightDifficulty();
        const current = root.querySelector('[data-difficulty="' + state.difficulty + '"]');
        setOverlayFocus(current || (el.intro && el.intro.querySelector('button')) || el.overlayCard);
        announce('Choisissez une difficulté : Facile, Moyen ou Difficile.');
      }

      function starsFor(moves, config) {
        const extra = moves - state.par;
        if (extra <= config.starMargin3) return 3;
        if (extra <= config.starMargin2) return 2;
        return 1;
      }

      function ratingFor(stars) {
        if (stars === 3) return 'Parcours parfait · Expert';
        if (stars === 2) return 'Bon parcours';
        return 'Labyrinthe terminé';
      }

      function openResult(defeated) {
        const config = difficultyConfig();
        state.overlayKind = 'result';

        if (defeated) {
          openOverlayShell(
            'Partie perdue',
            'À court de coups !',
            'La réserve de coups est épuisée avant d’atteindre la sortie. Cassez moins de détours, ramassez des crustacés… ou changez de difficulté.'
          );
          if (el.intro) el.intro.hidden = true;
          if (el.result) el.result.hidden = false;
          if (el.resultDifficulty) el.resultDifficulty.textContent = config.label;
          if (el.resultMoves) el.resultMoves.textContent = plural(state.moves, 'coup', 'coups');
          if (el.rating) el.rating.hidden = true;
          setOverlayFocus(el.replay || el.overlayCard);
          announce(
            'Partie perdue : la réserve de coups est épuisée après ' +
            plural(state.moves, 'coup', 'coups') + '.'
          );
          return;
        }

        const stars = starsFor(state.moves, config);
        state.stars = stars;
        openOverlayShell(
          'Niveau terminé',
          'Sortie atteinte !',
          'Le pingouin a traversé la banquise. Voici votre bilan pour cette expédition.'
        );
        if (el.intro) el.intro.hidden = true;
        if (el.result) el.result.hidden = false;
        if (el.resultDifficulty) el.resultDifficulty.textContent = config.label;
        if (el.resultMoves) el.resultMoves.textContent = plural(state.moves, 'coup', 'coups');
        if (el.rating) el.rating.hidden = false;
        if (el.resultRating) el.resultRating.textContent = ratingFor(stars);
        if (el.resultStars) {
          el.resultStars.setAttribute(
            'aria-label',
            stars + ' étoile' + (stars > 1 ? 's' : '') + ' sur 3'
          );
          const starEls = el.resultStars.querySelectorAll('.im__star');
          starEls.forEach(function (star, index) {
            star.classList.toggle('is-earned', index < stars);
          });
        }
        setOverlayFocus(el.replay || el.overlayCard);
        announce(
          'Sortie atteinte en ' + plural(state.moves, 'coup', 'coups') + '. ' +
          stars + ' étoile' + (stars > 1 ? 's' : '') + ' sur 3. ' + ratingFor(stars) + '.'
        );
      }

      function openFall() {
        state.overlayKind = 'fall';
        const isIce = state.fallReason === 'ice';
        openOverlayShell(
          isIce ? 'Glace fragile' : 'Eau glacée',
          isIce ? 'La glace a cédé !' : 'Trop froid !',
          isIce
            ? 'Le pingouin plonge dans l’eau glacée. Une nouvelle partie démarre dans un instant.'
            : 'Le pingouin est tombé dans l’eau. Une nouvelle partie démarre dans un instant.'
        );
        if (el.intro) el.intro.hidden = true;
        if (el.result) el.result.hidden = true;
        setOverlayFocus(el.overlayCard);
      }

      function startGame(difficultyId) {
        const nextDifficulty = DIFFICULTIES[difficultyId] ? difficultyId : state.difficulty;
        state.difficulty = nextDifficulty;
        state.partie += 1;

        generateLevel();
        resizeCanvas();
        initSnow();
        updateHud();
        hideOverlay();

        canvas.focus({ preventScroll: true });
        announce(
          'Partie ' + state.partie + ', difficulté ' + difficultyConfig().label + '. ' +
          'Trouvez la sortie dorée. Les dalles fragiles peuvent céder.'
        );
      }

      /* ============================================================
         Actions du pingouin
         ============================================================ */
      function bump() {
        state.player.bump = 1;
        state.shake = Math.max(state.shake, 0.045);
      }

      // Un poisson ramassé offre des charges de casse : chaque charge permet
      // de briser un mur fissuré. Casser ne consomme pas de coup.
      function collectFish(cell, x, y) {
        if (!cell.item || cell.item.type !== 'fish') return;
        const charges = cell.item.charges;
        cell.item = null;
        state.fishCharges += charges;
        updateHud();
        spawnParticles(x, y, 12, 'gold');

        if (el.boostStat) {
          el.boostStat.classList.add('is-gained');
          schedule(() => el.boostStat && el.boostStat.classList.remove('is-gained'), 320);
        }

        showToast('Poisson avalé : +' + plural(charges, 'casse', 'casses') + ' de mur fissuré', 'success');
        announce('Poisson avalé. ' + plural(charges, 'charge', 'charges') + ' de casse disponible' + (charges > 1 ? 's' : '') + '.');
      }

      // Un crustacé ramassé redonne des coups à la réserve.
      function collectCrustacean(cell, x, y) {
        if (!cell.item || cell.item.type !== 'crustacean') return;
        const bonus = cell.item.moves;
        cell.item = null;
        state.movesLeft += bonus;
        updateHud();
        spawnParticles(x, y, 14, 'coral');

        if (el.reserveStat) {
          el.reserveStat.classList.add('is-gained');
          schedule(() => el.reserveStat && el.reserveStat.classList.remove('is-gained'), 320);
        }

        showToast('Crustacé croqué : +' + bonus + ' coup' + (bonus > 1 ? 's' : ''), 'success');
        announce('Crustacé croqué. +' + bonus + ' coup' + (bonus > 1 ? 's' : '') + ' dans la réserve.');
      }

      function startMove(nx, ny) {
        const player = state.player;
        const fromX = player.x;
        const fromY = player.y;

        player.x = nx;
        player.y = ny;
        player.anim = { fromX, fromY, toX: nx, toY: ny, t: 0 };
        state.moveDuration = state.reducedMotion ? 0.05 : 0.13;
        state.moves += 1;
        state.movesLeft = Math.max(0, state.movesLeft - 1);

        const target = cellAt(nx, ny);
        // Les ramassages sont appliqués avant le contrôle de réserve : un
        // crustacé sur la dernière case utile peut sauver la partie.
        if (target.item) {
          collectFish(target, nx, ny);
          collectCrustacean(target, nx, ny);
        }
        updateHud();

        if (target.type === FRAGILE) {
          const key = idx(nx, ny);
          if (!state.visitedFragile.has(key)) {
            state.visitedFragile.add(key);
            showToast('Dalle fragile : elle peut céder en la quittant.', 'danger');
          }
        }

        if (target.exit) {
          winGame();
        } else if (state.movesLeft <= 0) {
          loseGame();
        }
      }

      function breakWall(x, y) {
        const cell = cellAt(x, y);
        if (!cell || cell.type !== BREAKABLE || state.fishCharges <= 0) return;

        cell.type = FLOOR;
        cell.broken = true;
        state.fishCharges -= 1;
        spawnParticles(x, y, 16, 'ice');
        state.shake = Math.max(state.shake, 0.16);
        updateHud();

        const remaining = state.fishCharges > 0
          ? ' — ' + plural(state.fishCharges, 'casse', 'casses') + ' restante' + (state.fishCharges > 1 ? 's' : '')
          : ' — plus de poisson';
        showToast('Glace brisée' + remaining + ' · coup gratuit', 'success');
        announce('Glace brisée.' + remaining + '. Briser ne consomme pas de coup de la réserve.');
      }

      function handleBreak() {
        if (state.status !== 'playing') return;

        if (state.fishCharges <= 0) {
          showToast('Ramassez un poisson pour briser la glace fissurée.', 'info');
          announce('Aucune charge de casse : trouvez un poisson.');
          return;
        }

        const dir = DIRS[state.player.dir] || DIRS.down;
        const nx = state.player.x + dir.dx;
        const ny = state.player.y + dir.dy;
        if (!insideMaze(nx, ny)) return;

        const target = cellAt(nx, ny);
        if (target.type === BREAKABLE) {
          breakWall(nx, ny);
        } else if (target.type === WALL) {
          showToast('Cette paroi est trop épaisse, même pour un pingouin boosté.', 'info');
        } else {
          showToast('Aucun mur fissuré devant vous.', 'info');
        }
      }

      function rollFragileCollapse() {
        // Une chance sur cinq que la dalle cède au départ du pingouin.
        if (Math.random() < 0.2) {
          collapseUnderPlayer();
          return true;
        }
        return false;
      }

      function collapseUnderPlayer() {
        if (state.status !== 'playing') return;
        const current = cellAt(state.player.x, state.player.y);
        current.type = COLLAPSING;
        current.collapseT = 0;

        state.status = 'falling';
        state.fallTimer = 0;
        state.fallPresented = false;
        state.fallReason = 'ice';
        state.player.anim = null;
        state.shake = 0.45;
        spawnParticles(state.player.x, state.player.y, 22, 'water');
        updateHud();
        announce('La glace a cédé. Le pingouin tombe dans l’eau glacée. La partie recommence.');
      }

      function fallIntoWater() {
        if (state.status !== 'playing') return;

        state.status = 'falling';
        state.fallTimer = 0;
        state.fallPresented = false;
        state.fallReason = 'water';
        state.player.anim = null;
        state.shake = 0.35;
        spawnParticles(state.player.x, state.player.y, 18, 'water');
        updateHud();
        announce('Vous êtes tombé dans l’eau glacée. La partie recommence.');
      }

      function winGame() {
        if (state.status !== 'playing') return;

        state.status = 'won';
        state.winTimer = 0;
        state.winPresented = false;
        state.shake = 0.12;
        spawnParticles(state.exit.x, state.exit.y, 30, 'gold');
        updateHud();
        announce('Sortie atteinte ! La fenêtre de fin affiche votre bilan.');
      }

      // Défaite : la réserve de coups est tombée à zéro avant la sortie.
      function loseGame() {
        if (state.status !== 'playing') return;

        state.status = 'lost';
        state.loseTimer = 0;
        state.losePresented = false;
        state.player.anim = null;
        state.shake = Math.max(state.shake, 0.08);
        updateHud();
        announce('Réserve de coups épuisée. Partie perdue. Rejouez ou changez de difficulté.');
      }

      function tryMove(dir) {
        if (state.status !== 'playing') return;
        const direction = DIRS[dir];
        if (!direction) return;

        state.player.dir = dir;
        if (state.player.anim) return;

        const player = state.player;
        const nx = player.x + direction.dx;
        const ny = player.y + direction.dy;
        if (!insideMaze(nx, ny)) {
          bump();
          return;
        }

        const current = cellAt(player.x, player.y);
        const target = cellAt(nx, ny);

        if (target.type === WALL) {
          bump();
          return;
        }

        if (target.type === BREAKABLE) {
          if (state.fishCharges <= 0) {
            bump();
            showToast('Glace fissurée : avalez un poisson pour la briser.', 'info');
            return;
          }
          if (current.type === FRAGILE && rollFragileCollapse()) return;
          breakWall(nx, ny);
          startMove(nx, ny);
          return;
        }

        if (target.type === COLLAPSED || target.type === COLLAPSING) {
          fallIntoWater();
          return;
        }

        if (current.type === FRAGILE && rollFragileCollapse()) return;
        startMove(nx, ny);
      }

      /* ============================================================
         Dimensionnement du Canvas
         ============================================================ */
      function resizeCanvas() {
        if (!state.cols) return;

        const stage = canvas.parentElement;
        const styles = window.getComputedStyle(stage);
        const paddingLeft = parseFloat(styles.paddingLeft) || 0;
        const paddingRight = parseFloat(styles.paddingRight) || 0;
        const inner = Math.max(220, Math.floor(stage.clientWidth - paddingLeft - paddingRight));

        const minPad = Math.max(10, Math.min(18, Math.round(inner * 0.025)));
        const tile = Math.max(14, Math.floor((inner - minPad * 2) / state.cols));
        const pad = Math.max(minPad, (inner - state.cols * tile) / 2);

        state.tile = tile;
        state.pad = pad;
        state.logicalW = state.cols * tile + pad * 2;
        state.logicalH = state.rows * tile + pad * 2;
        state.dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = Math.round(state.logicalW * state.dpr);
        canvas.height = Math.round(state.logicalH * state.dpr);
        canvas.style.aspectRatio = state.logicalW + ' / ' + state.logicalH;
      }

      /* ============================================================
         Animations : neige, éclats, messages et effondrements
         ============================================================ */
      function initSnow() {
        state.snow.length = 0;
        if (state.reducedMotion) return;

        const area = Math.max(1, state.logicalW * state.logicalH);
        const count = Math.round(clamp(area / 15000, 16, 64));
        for (let i = 0; i < count; i++) {
          state.snow.push({
            x: Math.random(),
            y: Math.random(),
            r: 0.5 + Math.random() * 1.7,
            speed: 0.008 + Math.random() * 0.018,
            phase: Math.random() * Math.PI * 2,
            alpha: 0.22 + Math.random() * 0.42
          });
        }
      }

      function updateSnow(dt) {
        if (state.reducedMotion) return;
        for (const flake of state.snow) {
          flake.y += flake.speed * dt;
          flake.x += Math.sin(state.time * 0.9 + flake.phase) * 0.012 * dt;
          if (flake.y > 1.04) {
            flake.y = -0.04;
            flake.x = Math.random();
          }
          if (flake.x < -0.04) flake.x = 1.04;
          if (flake.x > 1.04) flake.x = -0.04;
        }
      }

      function spawnParticles(cellX, cellY, count, mode) {
        const actualCount = state.reducedMotion ? Math.max(3, Math.round(count / 4)) : count;
        const cx = state.pad + (cellX + 0.5) * state.tile;
        const cy = state.pad + (cellY + 0.5) * state.tile;
        const palettes = {
          ice: ['#FFFFFF', '#D8F1F9', '#B9E4F0'],
          water: ['#A9DBEA', '#7FC2D9', '#E8FAFE'],
          gold: ['#D4AF6A', '#F3DFAE', '#FFF8E7'],
          coral: ['#6E2A3A', '#C97A3A', '#F7F4EC']
        };
        const colors = palettes[mode] || palettes.ice;

        for (let i = 0; i < actualCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = state.tile * (0.8 + Math.random() * 2.8);
          const life = 0.55 + Math.random() * 0.6;
          state.particles.push({
            x: cx + (Math.random() - 0.5) * state.tile * 0.5,
            y: cy + (Math.random() - 0.5) * state.tile * 0.5,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - state.tile * (mode === 'water' ? 1.1 : 1.6),
            life,
            maxLife: life,
            size: Math.max(1.5, state.tile * (0.05 + Math.random() * 0.1)),
            rot: Math.random() * Math.PI,
            vr: (Math.random() - 0.5) * 9,
            color: colors[Math.floor(Math.random() * colors.length)],
            gravity: mode === 'gold' ? 40 : 360
          });
        }

        if (state.particles.length > 180) {
          state.particles.splice(0, state.particles.length - 180);
        }
      }

      function updateParticles(dt) {
        for (let i = state.particles.length - 1; i >= 0; i--) {
          const p = state.particles[i];
          p.life -= dt;
          if (p.life <= 0) {
            state.particles.splice(i, 1);
            continue;
          }
          p.vy += p.gravity * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vr * dt;
        }
      }

      function updateToasts(dt) {
        for (let i = state.toasts.length - 1; i >= 0; i--) {
          state.toasts[i].t += dt;
          if (state.toasts[i].t >= state.toasts[i].life) state.toasts.splice(i, 1);
        }
      }

      function updateCollapsing(dt) {
        for (const cell of state.grid) {
          if (cell.type !== COLLAPSING) continue;
          cell.collapseT += dt;
          if (cell.collapseT >= 0.55) {
            cell.type = COLLAPSED;
            cell.collapseT = 0;
          }
        }
      }

      function updatePlayer(dt) {
        const player = state.player;
        if (player.anim) {
          player.anim.t += dt / Math.max(0.01, state.moveDuration);
          if (player.anim.t >= 1) player.anim = null;
        }
        if (player.bump > 0) {
          player.bump = Math.max(0, player.bump - dt * 4.8);
        }
      }

      function update(dt) {
        state.time += dt;
        updateSnow(dt);
        updateParticles(dt);
        updateToasts(dt);
        updateCollapsing(dt);
        updatePlayer(dt);

        if (state.shake > 0) {
          state.shake = Math.max(0, state.shake - dt * 1.9);
        }

        if (state.status === 'falling') {
          state.fallTimer += dt;
          if (!state.fallPresented && state.fallTimer > 0.4) {
            state.fallPresented = true;
            openFall();
          }
          if (state.fallTimer > 2.2) startGame(state.difficulty);
        } else if (state.status === 'won') {
          state.winTimer += dt;
          if (!state.winPresented && state.winTimer > 0.6) {
            state.winPresented = true;
            openResult(false);
          }
        } else if (state.status === 'lost') {
          state.loseTimer += dt;
          if (!state.losePresented && state.loseTimer > 0.5) {
            state.losePresented = true;
            openResult(true);
          }
        }
      }

      /* ============================================================
         Rendu : fond, décor de glace et cases du labyrinthe
         ============================================================ */
      function pathRoundRect(x, y, width, height, radius) {
        const r = Math.min(radius, width / 2, height / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + width, y, x + width, y + height, r);
        ctx.arcTo(x + width, y + height, x, y + height, r);
        ctx.arcTo(x, y + height, x, y, r);
        ctx.arcTo(x, y, x + width, y, r);
        ctx.closePath();
      }

      function draw(time) {
        if (!state.logicalW || !state.logicalH) return;

        ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
        ctx.clearRect(0, 0, state.logicalW, state.logicalH);

        drawBackground(time);

        ctx.save();
        if (!state.reducedMotion && state.shake > 0) {
          const amp = state.shake * Math.min(6, state.tile * 0.22);
          ctx.translate(Math.sin(time * 91) * amp, Math.cos(time * 73) * amp * 0.6);
        }
        drawMaze(time);
        drawItems(time);
        drawPlayer(time);
        drawParticles();
        ctx.restore();

        drawToasts();
      }

      function drawBackground(time) {
        const w = state.logicalW;
        const h = state.logicalH;
        const gradient = ctx.createLinearGradient(0, 0, w, h);
        gradient.addColorStop(0, '#F7FDFE');
        gradient.addColorStop(0.5, '#E4F4F8');
        gradient.addColorStop(1, '#CBE5ED');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);

        const halo = ctx.createRadialGradient(w * 0.16, h * 0.04, 0, w * 0.16, h * 0.04, w * 0.9);
        halo.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        // Grandes facettes de glace, très discrètes.
        ctx.save();
        ctx.globalAlpha = 0.12;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.72);
        ctx.lineTo(w * 0.3, h * 0.34);
        ctx.lineTo(w * 0.46, h * 0.62);
        ctx.lineTo(w * 0.18, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.08;
        ctx.beginPath();
        ctx.moveTo(w, h * 0.12);
        ctx.lineTo(w * 0.7, 0);
        ctx.lineTo(w, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        if (!state.reducedMotion) {
          for (const flake of state.snow) {
            ctx.globalAlpha = flake.alpha;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(flake.x * w, flake.y * h, flake.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
      }

      function drawMaze(time) {
        const x = state.pad;
        const y = state.pad;
        const w = state.cols * state.tile;
        const h = state.rows * state.tile;

        // Plateau de glace autour du labyrinthe.
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
        pathRoundRect(x - 4, y - 4, w + 8, h + 8, 5);
        ctx.fill();
        ctx.strokeStyle = 'rgba(103, 157, 175, 0.7)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        for (let cy = 0; cy < state.rows; cy++) {
          for (let cx = 0; cx < state.cols; cx++) {
            const cell = state.grid[idx(cx, cy)];
            const px = x + cx * state.tile;
            const py = y + cy * state.tile;
            drawCell(cell, cx, cy, px, py, time);
          }
        }

        drawStartMarker();
        drawExit(time);
      }

      function drawCell(cell, cx, cy, px, py, time) {
        const tile = state.tile;

        if (cell.type === WALL) {
          drawWallCell(cell, px, py);
        } else if (cell.type === BREAKABLE) {
          drawBreakableCell(cell, px, py);
        } else if (cell.type === FRAGILE) {
          drawFragileCell(cell, px, py, time);
        } else if (cell.type === COLLAPSED) {
          drawCollapsedCell(cell, px, py, time);
        } else if (cell.type === COLLAPSING) {
          drawCollapsingCell(cell, px, py);
        } else {
          drawFloorCell(cell, cx, cy, px, py);
        }
      }

      function drawWallCell(cell, px, py) {
        const tile = state.tile;
        const palette = ['#B8DAE6', '#C2E0EA', '#ADD2DF'];
        ctx.fillStyle = palette[Math.floor(cell.seed * palette.length) % palette.length];
        ctx.fillRect(px + 0.5, py + 0.5, tile - 1, tile - 1);

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 1, py + tile - 1);
        ctx.lineTo(px + 1, py + 1);
        ctx.lineTo(px + tile - 1, py + 1);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(56, 101, 120, 0.28)';
        ctx.beginPath();
        ctx.moveTo(px + tile - 1, py + 1);
        ctx.lineTo(px + tile - 1, py + tile - 1);
        ctx.lineTo(px + 1, py + tile - 1);
        ctx.stroke();

        if (tile > 15 && cell.seed > 0.52) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
          ctx.beginPath();
          ctx.moveTo(px + tile * 0.22, py + tile * 0.82);
          ctx.lineTo(px + tile * 0.82, py + tile * 0.22);
          ctx.stroke();
        }
      }

      function drawBreakableCell(cell, px, py) {
        const tile = state.tile;
        ctx.fillStyle = '#D6EEF5';
        ctx.fillRect(px + 0.5, py + 0.5, tile - 1, tile - 1);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
        ctx.fillRect(px + 1, py + 1, tile - 2, Math.max(1, tile * 0.16));
        ctx.strokeStyle = 'rgba(93, 143, 161, 0.85)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 1, py + 1, tile - 2, tile - 2);
        drawCracks(px, py, tile, cell.seed, 4, 'rgba(47, 103, 124, 0.62)');
      }

      function drawFloorCell(cell, cx, cy, px, py) {
        const tile = state.tile;
        ctx.fillStyle = ((cx + cy) & 1) === 0 ? '#F7FCFE' : '#F1FAFD';
        ctx.fillRect(px, py, tile, tile);
        ctx.strokeStyle = 'rgba(156, 199, 214, 0.23)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px + 0.5, py + 0.5, tile - 1, tile - 1);

        if (cell.broken) {
          ctx.fillStyle = 'rgba(121, 174, 191, 0.25)';
          ctx.beginPath();
          ctx.moveTo(px + tile * 0.25, py + tile * 0.7);
          ctx.lineTo(px + tile * 0.42, py + tile * 0.56);
          ctx.lineTo(px + tile * 0.35, py + tile * 0.8);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(px + tile * 0.64, py + tile * 0.3);
          ctx.lineTo(px + tile * 0.75, py + tile * 0.42);
          ctx.lineTo(px + tile * 0.6, py + tile * 0.45);
          ctx.closePath();
          ctx.fill();
        }
      }

      function drawFragileCell(cell, px, py, time) {
        const tile = state.tile;
        const cx = px + tile / 2;
        const cy = py + tile / 2;
        const pulse = state.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time * 3 + cell.seed * 8);

        // Dalle de glace mince, plus soutenue que le sol : elle ne
        // repose visiblement sur rien.
        ctx.fillStyle = '#CFE7EF';
        ctx.fillRect(px, py, tile, tile);

        // Fissures rayonnantes dessinées avant la crevasse.
        drawCracks(px, py, tile, cell.seed, 5, 'rgba(46, 105, 128, 0.55)');

        // Crevasse centrale au contour irrégulier : l'eau sombre est
        // visible dessous, ce qui distingue nettement la dalle du mur
        // cassable (bloc plein et clair).
        const outer = tile * 0.31;
        const points = 12;
        ctx.beginPath();
        for (let i = 0; i < points; i++) {
          const angle = (i / points) * Math.PI * 2 + cell.seed * 2.3;
          const wobble = i % 2 === 0
            ? outer
            : outer * (0.72 + ((cell.seed * 7 + i) % 1) * 0.12);
          const x = cx + Math.cos(angle) * wobble;
          const y = cy + Math.sin(angle) * wobble * 0.92;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();

        const water = ctx.createRadialGradient(cx, cy, Math.max(1, tile * 0.04), cx, cy, outer);
        water.addColorStop(0, '#081D29');
        water.addColorStop(0.6, '#163C50');
        water.addColorStop(1, '#41768C');
        ctx.fillStyle = water;
        ctx.fill();

        // Liseré de glace clair : le motif se lit comme un creux.
        ctx.strokeStyle = 'rgba(250, 253, 255, 0.95)';
        ctx.lineWidth = Math.max(1, tile * 0.05);
        ctx.stroke();

        if (tile > 18) {
          ctx.strokeStyle = 'rgba(190, 229, 240, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(cx - tile * 0.1, cy - tile * 0.05);
          ctx.lineTo(cx + tile * 0.08, cy - tile * 0.07);
          ctx.stroke();
        }

        // Bord instable : pointillés bronze pulsés, doublés par la forme.
        ctx.save();
        ctx.strokeStyle = 'rgba(122, 90, 46, ' + (0.32 + 0.28 * pulse) + ')';
        ctx.lineWidth = 1;
        const dash = Math.max(2, tile * 0.1);
        ctx.setLineDash([dash, dash * 0.8]);
        ctx.strokeRect(px + 2, py + 2, tile - 4, tile - 4);
        ctx.restore();
      }

      function drawCollapsedCell(cell, px, py, time) {
        const tile = state.tile;
        const cx = px + tile / 2;
        const cy = py + tile / 2;
        const water = ctx.createRadialGradient(cx, cy, tile * 0.05, cx, cy, tile * 0.7);
        water.addColorStop(0, '#173C52');
        water.addColorStop(0.65, '#2A5C74');
        water.addColorStop(1, '#4B8096');
        ctx.fillStyle = water;
        ctx.fillRect(px, py, tile, tile);

        ctx.strokeStyle = 'rgba(222, 245, 251, 0.72)';
        ctx.lineWidth = Math.max(1, tile * 0.055);
        ctx.strokeRect(px + tile * 0.05, py + tile * 0.05, tile * 0.9, tile * 0.9);

        ctx.strokeStyle = 'rgba(175, 223, 237, 0.42)';
        ctx.lineWidth = 1;
        const waveOffset = state.reducedMotion ? 0 : Math.sin(time * 2 + cell.seed * 7) * tile * 0.04;
        for (let k = 0; k < 2; k++) {
          const wy = py + tile * (0.48 + k * 0.18) + waveOffset;
          ctx.beginPath();
          for (let step = 0; step <= 4; step++) {
            const wx = px + tile * (0.16 + step * 0.18);
            const yy = wy + Math.sin(step * 1.8 + time * 2 + k) * tile * 0.025;
            if (step === 0) ctx.moveTo(wx, yy);
            else ctx.lineTo(wx, yy);
          }
          ctx.stroke();
        }
      }

      function drawCollapsingCell(cell, px, py) {
        const tile = state.tile;
        ctx.fillStyle = '#E2F5FA';
        ctx.fillRect(px, py, tile, tile);
        drawCracks(px, py, tile, cell.seed, 6, 'rgba(46, 105, 128, 0.58)');

        const progress = clamp(cell.collapseT / 0.55, 0, 1);
        const radius = tile * 0.62 * easeInOutCubic(progress);
        const cx = px + tile / 2;
        const cy = py + tile / 2;

        if (radius > 0) {
          const water = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(1, radius));
          water.addColorStop(0, '#173C52');
          water.addColorStop(1, '#3E7188');
          ctx.fillStyle = water;
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = 'rgba(225, 246, 251, 0.85)';
          ctx.lineWidth = Math.max(1, tile * 0.055);
          ctx.beginPath();
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      function drawCracks(px, py, tile, seed, count, color) {
        const cx = px + tile * (0.34 + seed * 0.32);
        const cy = py + tile * (0.32 + ((seed * 3) % 1) * 0.36);
        ctx.save();
        ctx.beginPath();
        ctx.rect(px, py, tile, tile);
        ctx.clip();
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, tile * 0.035);
        ctx.lineCap = 'round';

        for (let i = 0; i < count; i++) {
          const angle = (i / count) * Math.PI * 2 + seed * 5.4;
          const length = tile * (0.28 + ((seed * 11 + i * 0.37) % 1) * 0.24);
          const midX = cx + Math.cos(angle) * length * 0.55 + Math.sin(angle) * tile * 0.045;
          const midY = cy + Math.sin(angle) * length * 0.55 - Math.cos(angle) * tile * 0.04;
          const endX = cx + Math.cos(angle) * length;
          const endY = cy + Math.sin(angle) * length;

          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(midX, midY);
          ctx.lineTo(endX, endY);
          ctx.stroke();

          if (i % 2 === 0) {
            const branchAngle = angle + 0.7;
            ctx.beginPath();
            ctx.moveTo(midX, midY);
            ctx.lineTo(midX + Math.cos(branchAngle) * length * 0.28, midY + Math.sin(branchAngle) * length * 0.28);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      function drawStartMarker() {
        const tile = state.tile;
        const cx = state.pad + (state.start.x + 0.5) * tile;
        const cy = state.pad + (state.start.y + 0.5) * tile;
        const radius = tile * 0.34;

        ctx.save();
        ctx.globalAlpha = 0.7;
        ctx.strokeStyle = '#6C9FB2';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 4]);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = 'rgba(108, 159, 178, 0.75)';
        for (let i = 0; i < 3; i++) {
          const angle = (i / 3) * Math.PI;
          ctx.beginPath();
          ctx.moveTo(cx - Math.cos(angle) * radius * 0.8, cy - Math.sin(angle) * radius * 0.8);
          ctx.lineTo(cx + Math.cos(angle) * radius * 0.8, cy + Math.sin(angle) * radius * 0.8);
          ctx.stroke();
        }
        ctx.restore();
      }

      function drawExit(time) {
        const tile = state.tile;
        const cx = state.pad + (state.exit.x + 0.5) * tile;
        const cy = state.pad + (state.exit.y + 0.5) * tile;
        const pulse = state.reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(time * 2.2);
        const radius = tile * (1.2 + pulse * 0.12);

        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        glow.addColorStop(0, 'rgba(212, 175, 106, 0.5)');
        glow.addColorStop(0.55, 'rgba(212, 175, 106, 0.22)');
        glow.addColorStop(1, 'rgba(212, 175, 106, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();

        const width = tile * 0.58;
        const height = tile * 0.78;
        ctx.fillStyle = '#FFF7E3';
        pathRoundRect(cx - width / 2, cy - height / 2, width, height, width * 0.44);
        ctx.fill();
        ctx.strokeStyle = '#7A5A2E';
        ctx.lineWidth = Math.max(1.5, tile * 0.07);
        ctx.stroke();

        ctx.fillStyle = 'rgba(122, 90, 46, 0.9)';
        ctx.beginPath();
        ctx.moveTo(cx, cy - height * 0.18);
        ctx.lineTo(cx - width * 0.22, cy + height * 0.08);
        ctx.lineTo(cx + width * 0.22, cy + height * 0.08);
        ctx.closePath();
        ctx.fill();

        const sparkleX = cx + (state.reducedMotion ? 0 : Math.cos(time * 1.7) * tile * 0.28);
        const sparkleY = cy - tile * 0.36 + (state.reducedMotion ? 0 : Math.sin(time * 2.1) * tile * 0.06);
        ctx.fillStyle = '#FFF8E7';
        ctx.beginPath();
        ctx.arc(sparkleX, sparkleY, Math.max(1.2, tile * 0.045), 0, Math.PI * 2);
        ctx.fill();
      }

      /* ============================================================
         Rendu : poissons, crustacés, pingouin, particules et messages
         ============================================================ */
      function drawItems(time) {
        for (let y = 0; y < state.rows; y++) {
          for (let x = 0; x < state.cols; x++) {
            const cell = state.grid[idx(x, y)];
            if (!cell.item) continue;
            if (cell.item.type === 'fish') drawFish(x, y, time);
            else if (cell.item.type === 'crustacean') drawCrustacean(x, y, time);
          }
        }
      }

      function drawFish(cellX, cellY, time) {
        const tile = state.tile;
        const cx = state.pad + (cellX + 0.5) * tile;
        const bob = state.reducedMotion ? 0 : Math.sin(time * 4 + cellX * 1.4 + cellY * 0.8) * tile * 0.055;
        const cy = state.pad + (cellY + 0.5) * tile + bob;
        const size = tile * 0.6;

        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, tile * 0.48);
        halo.addColorStop(0, 'rgba(212, 175, 106, 0.34)');
        halo.addColorStop(1, 'rgba(212, 175, 106, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, tile * 0.48, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        if (!state.reducedMotion) ctx.rotate(Math.sin(time * 2.6 + cellX) * 0.08);

        // Queue fourchue.
        ctx.fillStyle = '#7A5A2E';
        ctx.beginPath();
        ctx.moveTo(-size * 0.52, 0);
        ctx.lineTo(-size * 0.16, -size * 0.26);
        ctx.lineTo(-size * 0.16, size * 0.26);
        ctx.closePath();
        ctx.fill();

        // Corps doré.
        ctx.fillStyle = '#B08D57';
        drawEllipse(-size * 0.02, 0, size * 0.4, size * 0.24, 0);

        // Ventre clair.
        ctx.fillStyle = '#F3DFAE';
        drawEllipse(0.02 * size, size * 0.07, size * 0.3, size * 0.12, 0);

        // Nageoire dorsale.
        ctx.fillStyle = '#7A5A2E';
        ctx.beginPath();
        ctx.moveTo(-size * 0.16, -size * 0.18);
        ctx.lineTo(size * 0.02, -size * 0.4);
        ctx.lineTo(size * 0.18, -size * 0.16);
        ctx.closePath();
        ctx.fill();

        // Œil.
        ctx.fillStyle = '#1C1A17';
        ctx.beginPath();
        ctx.arc(size * 0.26, -size * 0.05, Math.max(1, size * 0.055), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.arc(size * 0.27, -size * 0.07, Math.max(0.6, size * 0.02), 0, Math.PI * 2);
        ctx.fill();

        // Bouche.
        ctx.strokeStyle = '#7A5A2E';
        ctx.lineWidth = Math.max(1, size * 0.05);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(size * 0.34, size * 0.05, size * 0.07, Math.PI * 0.2, Math.PI * 0.8);
        ctx.stroke();
        ctx.restore();
      }

      // Crustacé : bonus de coups. Bordeaux, pinces et pattes lisibles
      // même sur les petites cases.
      function drawCrustacean(cellX, cellY, time) {
        const tile = state.tile;
        const cx = state.pad + (cellX + 0.5) * tile;
        const bob = state.reducedMotion ? 0 : Math.sin(time * 3.6 + cellX * 1.1 + cellY * 0.7) * tile * 0.05;
        const cy = state.pad + (cellY + 0.5) * tile + bob;
        const size = tile * 0.58;

        const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, tile * 0.46);
        halo.addColorStop(0, 'rgba(110, 42, 58, 0.32)');
        halo.addColorStop(1, 'rgba(110, 42, 58, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy, tile * 0.46, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.lineCap = 'round';

        // Pattes.
        ctx.strokeStyle = '#6E2A3A';
        ctx.lineWidth = Math.max(1.2, size * 0.07);
        for (let side = -1; side <= 1; side += 2) {
          for (let leg = 0; leg < 3; leg++) {
            const angle = -0.5 + leg * 0.45;
            ctx.beginPath();
            ctx.moveTo(side * size * 0.16, size * (leg - 1) * 0.12);
            ctx.lineTo(
              side * size * 0.44,
              size * (leg - 1) * 0.12 + Math.sin(angle) * size * 0.14
            );
            ctx.stroke();
          }
        }

        // Pinces.
        ctx.fillStyle = '#6E2A3A';
        drawEllipse(-size * 0.34, -size * 0.22, size * 0.14, size * 0.11, -0.5);
        drawEllipse(size * 0.34, -size * 0.22, size * 0.14, size * 0.11, 0.5);
        ctx.fillStyle = '#C97A3A';
        drawEllipse(-size * 0.37, -size * 0.26, size * 0.06, size * 0.045, -0.5);
        drawEllipse(size * 0.37, -size * 0.26, size * 0.06, size * 0.045, 0.5);

        // Carapace.
        ctx.fillStyle = '#6E2A3A';
        drawEllipse(0, 0, size * 0.3, size * 0.24, 0);
        ctx.fillStyle = '#8E3A4E';
        drawEllipse(0, -size * 0.03, size * 0.22, size * 0.16, 0);

        // Yeux.
        ctx.fillStyle = '#F7F4EC';
        ctx.beginPath();
        ctx.arc(-size * 0.09, -size * 0.12, Math.max(0.9, size * 0.045), 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(size * 0.09, -size * 0.12, Math.max(0.9, size * 0.045), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1C1A17';
        ctx.beginPath();
        ctx.arc(-size * 0.09, -size * 0.12, Math.max(0.5, size * 0.022), 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(size * 0.09, -size * 0.12, Math.max(0.5, size * 0.022), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      function drawEllipse(cx, cy, rx, ry, rotation) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rotation || 0, 0, Math.PI * 2);
        ctx.fill();
      }

      function drawPlayer(time) {
        const player = state.player;
        const tile = state.tile;
        let gridX = player.x;
        let gridY = player.y;

        if (player.anim) {
          const t = easeOutCubic(clamp(player.anim.t, 0, 1));
          gridX = lerp(player.anim.fromX, player.anim.toX, t);
          gridY = lerp(player.anim.fromY, player.anim.toY, t);
        }

        const cx = state.pad + (gridX + 0.5) * tile;
        const cy = state.pad + (gridY + 0.5) * tile;
        const size = tile * 0.8;
        let bob = state.reducedMotion ? 0 : Math.sin(time * 3.4 + player.x * 0.7 + player.y * 0.4) * tile * 0.02;
        if (player.anim) bob *= 0.35;

        let bumpX = 0;
        let bumpY = 0;
        if (player.bump > 0) {
          const amount = Math.sin(player.bump * Math.PI) * tile * 0.09;
          const dir = DIRS[player.dir] || DIRS.down;
          bumpX = dir.dx * amount;
          bumpY = dir.dy * amount;
        }

        ctx.save();
        ctx.translate(cx + bumpX, cy + bumpY + bob);

        if (state.status === 'falling') {
          const t = clamp(state.fallTimer / 0.95, 0, 1);
          const eased = easeInOutCubic(t);
          ctx.translate(0, tile * 0.62 * eased);
          ctx.rotate((player.dir === 'left' ? -1 : 1) * eased * 0.55);
          ctx.scale(1 - eased * 0.35, 1 - eased * 0.35);
          ctx.globalAlpha = 1 - eased * 0.75;
        }

        if (state.status !== 'falling') {
          ctx.fillStyle = 'rgba(28, 26, 23, 0.13)';
          drawEllipse(0, size * 0.49, size * 0.35, size * 0.11, 0);
        }

        if (player.dir === 'left') ctx.scale(-1, 1);

        // Pattes.
        ctx.fillStyle = '#C97A3A';
        drawEllipse(-size * 0.18, size * 0.47, size * 0.14, size * 0.07, -0.12);
        drawEllipse(size * 0.18, size * 0.47, size * 0.14, size * 0.07, 0.12);

        // Ailerons derrière le corps.
        ctx.fillStyle = '#1C1A17';
        drawEllipse(-size * 0.35, size * 0.04, size * 0.1, size * 0.28, -0.28);
        drawEllipse(size * 0.35, size * 0.04, size * 0.1, size * 0.28, 0.28);

        // Corps.
        ctx.fillStyle = '#1C1A17';
        drawEllipse(0, size * 0.06, size * 0.37, size * 0.46, 0);

        // Ventre ivoire.
        ctx.fillStyle = '#F7F4EC';
        drawEllipse(0, size * 0.13, size * 0.27, size * 0.35, 0);

        // Tête et joues.
        ctx.fillStyle = '#1C1A17';
        drawEllipse(0, -size * 0.32, size * 0.3, size * 0.29, 0);
        ctx.fillStyle = '#FFFDF8';
        drawEllipse(-size * 0.1, -size * 0.34, size * 0.12, size * 0.14, 0);
        drawEllipse(size * 0.1, -size * 0.34, size * 0.12, size * 0.14, 0);

        // Pupilles : un léger décalage indique la direction.
        let lookX = 0;
        let lookY = 0;
        if (player.dir === 'left' || player.dir === 'right') lookX = size * 0.014;
        if (player.dir === 'up') lookY = -size * 0.016;
        if (player.dir === 'down') lookY = size * 0.016;
        ctx.fillStyle = '#1C1A17';
        drawEllipse(-size * 0.1 + lookX, -size * 0.34 + lookY, size * 0.045, size * 0.055, 0);
        drawEllipse(size * 0.1 + lookX, -size * 0.34 + lookY, size * 0.045, size * 0.055, 0);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(-size * 0.085 + lookX, -size * 0.355 + lookY, Math.max(0.6, size * 0.018), 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(size * 0.115 + lookX, -size * 0.355 + lookY, Math.max(0.6, size * 0.018), 0, Math.PI * 2);
        ctx.fill();

        // Écharpe bordeaux.
        ctx.fillStyle = '#6E2A3A';
        drawEllipse(0, -size * 0.08, size * 0.25, size * 0.055, 0);
        drawEllipse(size * 0.2, -size * 0.01, size * 0.07, size * 0.14, 0.25);

        // Bec orienté.
        ctx.fillStyle = '#C97A3A';
        if (player.dir === 'left' || player.dir === 'right') {
          ctx.beginPath();
          ctx.moveTo(size * 0.17, -size * 0.33);
          ctx.lineTo(size * 0.42, -size * 0.27);
          ctx.lineTo(size * 0.17, -size * 0.21);
          ctx.closePath();
          ctx.fill();
        } else if (player.dir === 'up') {
          ctx.beginPath();
          ctx.moveTo(0, -size * 0.56);
          ctx.lineTo(-size * 0.075, -size * 0.42);
          ctx.lineTo(size * 0.075, -size * 0.42);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -size * 0.17);
          ctx.lineTo(-size * 0.075, -size * 0.32);
          ctx.lineTo(size * 0.075, -size * 0.32);
          ctx.closePath();
          ctx.fill();
        }

        // Reflet discret sur la tête.
        ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
        drawEllipse(-size * 0.11, -size * 0.48, size * 0.09, size * 0.055, -0.5);

        ctx.restore();
      }

      function drawParticles() {
        for (const particle of state.particles) {
          const alpha = clamp(particle.life / particle.maxLife, 0, 1);
          const size = particle.size;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(particle.x, particle.y);
          ctx.rotate(particle.rot);
          ctx.fillStyle = particle.color;
          ctx.beginPath();
          ctx.moveTo(0, -size);
          ctx.lineTo(size * 0.8, 0);
          ctx.lineTo(0, size);
          ctx.lineTo(-size * 0.8, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      function drawToasts() {
        if (!state.toasts.length) return;

        const maxWidth = state.logicalW - 24;
        let y = state.logicalH - state.pad - 12;

        for (let i = state.toasts.length - 1; i >= 0; i--) {
          const toast = state.toasts[i];
          let fontSize = clamp(state.logicalW * 0.017, 10, 13);
          ctx.font = '600 ' + fontSize + 'px Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
          while (ctx.measureText(toast.text).width > maxWidth - 20 && fontSize > 9) {
            fontSize -= 0.5;
            ctx.font = '600 ' + fontSize + 'px Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
          }

          const textWidth = ctx.measureText(toast.text).width;
          const boxWidth = Math.min(maxWidth, textWidth + 20);
          const boxHeight = fontSize + 14;
          const fadeIn = Math.min(1, toast.t / 0.14);
          const fadeOut = Math.min(1, (toast.life - toast.t) / 0.35);
          const alpha = Math.max(0, Math.min(fadeIn, fadeOut));

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = toast.type === 'danger'
            ? 'rgba(110, 42, 58, 0.94)'
            : toast.type === 'success'
              ? 'rgba(28, 26, 23, 0.92)'
              : 'rgba(28, 26, 23, 0.84)';
          pathRoundRect(state.logicalW / 2 - boxWidth / 2, y - boxHeight / 2, boxWidth, boxHeight, 3);
          ctx.fill();

          ctx.fillStyle = '#F7F4EC';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(toast.text, state.logicalW / 2, y + 0.5);
          ctx.restore();

          y -= boxHeight + 6;
        }
      }

      /* ============================================================
         Entrées clavier et tactiles
         ============================================================ */
      // Le panneau d'ouverture / de fin est une fenêtre modale : Tab doit
      // rester à l'intérieur pendant qu'elle est visible.
      function trapOverlayFocus(event) {
        if (!el.overlay) return;
        const focusables = Array.from(
          el.overlay.querySelectorAll('button:not([hidden]), select, [tabindex]:not([tabindex="-1"])')
        ).filter(function (node) {
          return node.offsetParent !== null && !node.closest('[inert]');
        });

        if (!focusables.length) {
          event.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;

        if (event.shiftKey && (active === first || !el.overlay.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !el.overlay.contains(active))) {
          event.preventDefault();
          first.focus();
        }
      }

      function onKeyDown(event) {
        if (state.overlayVisible) {
          if (event.key === 'Tab') trapOverlayFocus(event);
          return;
        }

        const target = event.target;
        const onButton = target && target.closest && target.closest('button');
        const key = (event.key || '').toLowerCase();
        const dir = KEY_TO_DIR[key];
        const isAction = key === ' ' || key === 'enter';

        // Sur un bouton, Espace/Entrée doit activer le bouton, pas casser un mur.
        if (onButton && isAction) return;

        if (dir) {
          if (state.status === 'playing') {
            event.preventDefault();
            tryMove(dir);
          }
          return;
        }

        if (isAction && state.status === 'playing') {
          event.preventDefault();
          if (!event.repeat) handleBreak();
        }
      }

      function bindHold(button) {
        const command = button.dataset.command;
        let delayTimer = 0;
        let repeatTimer = 0;

        const fire = () => {
          if (destroyed) return;
          if (state.status !== 'playing') {
            stop();
            return;
          }
          if (command === 'break') handleBreak();
          else tryMove(command);
        };

        const stop = () => {
          if (delayTimer) window.clearTimeout(delayTimer);
          if (repeatTimer) window.clearInterval(repeatTimer);
          delayTimer = 0;
          repeatTimer = 0;
        };

        holdStops.add(stop);

        button.addEventListener('pointerdown', (event) => {
          if (event.pointerType === 'mouse' && event.button !== 0) return;
          event.preventDefault();
          stop();
          fire();

          if (command !== 'break') {
            delayTimer = window.setTimeout(() => {
              repeatTimer = window.setInterval(fire, 140);
            }, 330);
          }
        }, { signal });

        button.addEventListener('pointerup', stop, { signal });
        button.addEventListener('pointercancel', stop, { signal });
        button.addEventListener('pointerleave', stop, { signal });
        button.addEventListener('lostpointercapture', stop, { signal });
        button.addEventListener('contextmenu', (event) => event.preventDefault(), { signal });

        // Activation clavier ou lecteur d'écran : détail de clic à 0.
        button.addEventListener('click', (event) => {
          if (event.detail === 0) fire();
        }, { signal });
      }

      function bindEvents() {
        root.addEventListener('keydown', onKeyDown, { signal });
        canvas.addEventListener('pointerdown', () => {
          canvas.focus({ preventScroll: true });
        }, { signal });

        if (el.restart) {
          el.restart.addEventListener('click', () => {
            startGame(state.difficulty);
          }, { signal });
        }

        if (el.difficulty) {
          el.difficulty.addEventListener('change', () => {
            startGame(el.difficulty.value);
          }, { signal });
        }

        if (el.replay) {
          el.replay.addEventListener('click', () => {
            startGame(state.difficulty);
          }, { signal });
        }

        if (el.choose) {
          el.choose.addEventListener('click', () => {
            openIntro();
          }, { signal });
        }

        root.querySelectorAll('[data-difficulty]').forEach((button) => {
          button.addEventListener('click', () => {
            startGame(button.getAttribute('data-difficulty'));
          }, { signal });
        });

        root.querySelectorAll('[data-command]').forEach(bindHold);
      }

      /* ============================================================
         Redimensionnement, préférences et boucle de jeu
         ============================================================ */
      function bindResponsiveBehaviour() {
        let lastWidth = -1;

        const refresh = () => {
          const width = Math.round(root.getBoundingClientRect().width);
          if (width <= 0 || width === lastWidth) return;
          lastWidth = width;
          resizeCanvas();
          initSnow();
        };

        if ('ResizeObserver' in window) {
          resizeObserver = new ResizeObserver(() => {
            if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
            resizeFrame = window.requestAnimationFrame(refresh);
          });
          resizeObserver.observe(root);
        } else {
          window.addEventListener('resize', refresh, { signal });
        }

        motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        syncMotion = () => {
          state.reducedMotion = motionQuery.matches;
          state.moveDuration = state.reducedMotion ? 0.05 : 0.13;
          initSnow();
        };

        syncMotion();
        if (motionQuery.addEventListener) motionQuery.addEventListener('change', syncMotion, { signal });
        else if (motionQuery.addListener) motionQuery.addListener(syncMotion);
      }

      let lastFrame = 0;

      function gameLoop(now) {
        if (destroyed) return;
        if (!lastFrame) lastFrame = now;
        const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
        lastFrame = now;

        update(dt);
        draw(state.time);
        rafId = window.requestAnimationFrame(gameLoop);
      }

      function init() {
        bindEvents();
        bindResponsiveBehaviour();

        // Écran d'accueil : un labyrinthe est déjà généré en toile de fond
        // pendant que le joueur choisit sa difficulté.
        generateLevel();
        resizeCanvas();
        initSnow();
        updateHud();
        openIntro();

        rafId = window.requestAnimationFrame(gameLoop);

        document.addEventListener('visibilitychange', () => {
          lastFrame = 0;
        }, { signal });
      }

      function destroy() {
        destroyed = true;
        controller.abort();
        holdStops.forEach((stop) => stop());
        holdStops.clear();
        if (resizeObserver) resizeObserver.disconnect();
        if (motionQuery && syncMotion) {
          if (motionQuery.removeEventListener) motionQuery.removeEventListener('change', syncMotion);
          else if (motionQuery.removeListener) motionQuery.removeListener(syncMotion);
        }
        timeouts.forEach((id) => window.clearTimeout(id));
        timeouts.clear();
        if (rafId) window.cancelAnimationFrame(rafId);
        if (resizeFrame) window.cancelAnimationFrame(resizeFrame);
        rafId = 0;
        resizeFrame = 0;
      }

      init();
      return destroy;
}