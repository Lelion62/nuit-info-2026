<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref } from 'vue'
import './legalNotices.css'

const open = ref(false)
const trigger = ref<HTMLButtonElement | null>(null)
const panel = ref<HTMLElement | null>(null)
let lastFocused: HTMLElement | null = null

// Le site d'accueil passe derrière la modale : #app devient inerte (le
// contenu téléporté dans <body> reste interactif) et le défilement est
// suspendu pendant la consultation.
function setBackgroundInert(inert: boolean) {
  const app = document.getElementById('app')
  if (!app) return
  if (inert) app.setAttribute('inert', '')
  else app.removeAttribute('inert')
  document.body.classList.toggle('has-modal', inert)
}

async function openNotices() {
  if (open.value) return
  lastFocused = document.activeElement as HTMLElement | null
  open.value = true
  setBackgroundInert(true)
  window.addEventListener('keydown', onKeydown)
  await nextTick()
  panel.value?.focus({ preventScroll: true })
}

async function closeNotices() {
  if (!open.value) return
  open.value = false
  setBackgroundInert(false)
  window.removeEventListener('keydown', onKeydown)
  await nextTick()
  // On rend le focus d'où il venait ; s'il n'était pas focalisable
  // (ex. body), on le rend au bouton de déclenchement.
  const target =
    lastFocused && lastFocused !== document.body && document.contains(lastFocused)
      ? lastFocused
      : trigger.value
  target?.focus({ preventScroll: true })
  lastFocused = null
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeNotices()
    return
  }
  if (event.key !== 'Tab' || !panel.value) return

  // Piège de focus : la consultation reste dans la fenêtre.
  const focusables = Array.from(
    panel.value.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => element.offsetParent !== null)
  if (!focusables.length) {
    event.preventDefault()
    return
  }
  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement
  if (event.shiftKey && (active === first || !panel.value.contains(active))) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && (active === last || !panel.value.contains(active))) {
    event.preventDefault()
    first.focus()
  }
}

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (open.value) setBackgroundInert(false)
})
</script>

<template>
  <button
    ref="trigger"
    class="legal-trigger"
    type="button"
    aria-haspopup="dialog"
    :aria-expanded="open"
    @click="openNotices"
  >
    Mentions légales
  </button>

  <Teleport to="body">
    <div
      v-if="open"
      class="legal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-title"
    >
      <div class="legal__veil" aria-hidden="true" @click="closeNotices"></div>

      <div ref="panel" class="legal__panel" tabindex="-1">
        <button
          class="legal__close"
          type="button"
          aria-label="Fermer les mentions légales"
          @click="closeNotices"
        >
          <svg
            class="legal__close-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M6 6l12 12"></path>
            <path d="M18 6L6 18"></path>
          </svg>
        </button>

        <p class="legal__kicker">The Red Corp · Nuit de l'Info</p>
        <h2 id="legal-title" class="legal__title">Mentions légales</h2>
        <p class="legal__update">Dernière mise à jour : 4 décembre 2026</p>

        <section class="legal__section" aria-labelledby="legal-editor">
          <h3 id="legal-editor">1. Cadre du projet et éditeur du site</h3>
          <p>
            Le présent site est réalisé dans le cadre de l'événement étudiant
            <strong>La Nuit de l'Info</strong>, à des fins éducatives et
            pédagogiques, sans but lucratif ni commercial.
          </p>
          <p>
            <strong>Éditeur du site :</strong> Maxime Verdin, Dorian Hembert,
            Nelson Gratien, Thibault Sannier — particulier / étudiant (site non
            professionnel et non commercial, pas de SIREN — LCEN art. 1-1 II).
          </p>
          <p>
            <strong>Établissement de rattachement :</strong> IUT du littoral et
            de la côte d'opale.<br />
            <strong>Directeur de la publication :</strong> Maxime Verdin<br />
            <strong>Contact :</strong>
            <a href="mailto:maxou.verdin@gmail.com">maxou.verdin@gmail.com</a>
            (réponse sous un mois).
          </p>
          <p>
            <strong>Domicile et téléphone :</strong> non affichés publiquement
            conformément à la loi pour un éditeur non professionnel (LCEN art.
            1-1 II) — ces informations d'identification ont été communiquées à
            l'hébergeur et sont communicables uniquement à l'autorité judiciaire
            sur demande.
          </p>
          <p>
            <strong>Droit de réponse :</strong> toute demande de droit de
            réponse peut être adressée par e-mail à
            <a href="mailto:maxou.verdin@gmail.com">maxou.verdin@gmail.com</a>
            (insertion sous 3 jours si contenu visé — LCEN art. 1-1 III).
          </p>
        </section>

        <section class="legal__section" aria-labelledby="legal-host">
          <h3 id="legal-host">2. Hébergeur du site</h3>
          <p>Le site et ses données sont hébergés gratuitement à titre amical et éducatif par :</p>
          <p>
            <strong>Hébergeur :</strong> VERDIN Maxime (auto-hébergement à
            domicile, France — infrastructure The Red Corp, serveur Caddy avec
            certificats TLS Let's Encrypt et conteneurs Docker isolés).
          </p>
          <p>
            <strong>Contact de l'hébergeur :</strong>
            <a href="mailto:contact.theredcorp@gmail.com">contact.theredcorp@gmail.com</a>
            (et via le formulaire de contact/signalement de l'hébergeur).
          </p>
          <p>
            <strong>Prestataires techniques de l'hébergeur :</strong> deSEC
            (DNS), Let's Encrypt (certificats TLS).
          </p>
        </section>

        <section class="legal__section" aria-labelledby="legal-rgpd">
          <h3 id="legal-rgpd">3. Données personnelles (RGPD) et stockage local</h3>
          <p>
            <strong>Finalité éducative :</strong> ce site est un projet étudiant
            sans objectif commercial ni suivi publicitaire.
          </p>
          <p>
            <strong>Données collectées par le site :</strong> aucune donnée
            personnelle nominative n'est collectée directement par le site. Le
            jeu du pingouin ne fait appel ni au stockage local du navigateur
            (localStorage), ni à des services tiers, ni à des outils de mesure
            d'audience.
          </p>
          <p>
            <strong>Journaux techniques (logs) de l'hébergeur :</strong> pour
            assurer la sécurité du serveur et lutter contre les abus,
            l'hébergeur conserve des journaux techniques (adresse IP, accès,
            erreurs) pendant 6 mois glissants (et jusqu'à 1 an maximum au titre
            des obligations légales de conservation des données
            d'identification — CPCE art. L. 34-1).
          </p>
          <p>
            <strong>Polices / ressources externes :</strong> aucune ressource
            externe n'est chargée par la page. Les polices et les styles sont
            intégrés au site : aucune transmission d'adresse IP à un fournisseur
            tiers n'a lieu à cette occasion.
          </p>
          <p>
            <strong>Vos droits :</strong> conformément au Règlement Général sur
            la Protection des Données (RGPD), vous disposez d'un droit d'accès,
            de rectification et de suppression des données vous concernant en
            contactant l'éditeur à
            <a href="mailto:maxou.verdin@gmail.com">maxou.verdin@gmail.com</a>
            (ou l'hébergeur à
            <a href="mailto:contact.theredcorp@gmail.com">contact.theredcorp@gmail.com</a>
            pour les logs techniques). Vous pouvez également déposer une
            réclamation auprès de la CNIL.
          </p>
        </section>

        <section class="legal__section" aria-labelledby="legal-ip">
          <h3 id="legal-ip">4. Propriété intellectuelle</h3>
          <p>
            <strong>Créations originales :</strong> l'ensemble des éléments
            conçus pour ce site dans le cadre de la Nuit de l'Info (code source,
            interface, graphismes, textes et mini-jeu du pingouin) est protégé
            par le droit de la propriété intellectuelle et appartient à ses
            auteurs (l'équipe The Red Corp). Toute reproduction ou réutilisation
            hors consultation normale ou cadre pédagogique nécessite l'accord
            préalable des auteurs.
          </p>
          <p>
            <strong>Éléments tiers :</strong> les éventuelles bibliothèques,
            polices ou ressources externes utilisées restent la propriété de
            leurs auteurs respectifs selon leurs licences applicables.
          </p>
        </section>

        <section class="legal__section" aria-labelledby="legal-liability">
          <h3 id="legal-liability">5. Responsabilité et disponibilité</h3>
          <p>
            Réalisé dans le cadre d'un événement étudiant et hébergé sur une
            infrastructure personnelle mutualisée, ce site est fourni en l'état,
            sans garantie de disponibilité continue, de performance ou de
            pérennité (des maintenances ou coupures peuvent survenir sans
            préavis).
          </p>
          <p>
            L'utilisation du site et du jeu se fait sous la responsabilité de
            l'utilisateur. L'éditeur ne pourra être tenu responsable des dommages
            directs ou indirects résultant de l'accès au site, de son
            indisponibilité ou d'un dysfonctionnement technique.
          </p>
        </section>

        <section class="legal__section" aria-labelledby="legal-law">
          <h3 id="legal-law">6. Droit applicable</h3>
          <p>
            Le présent site est soumis au droit français. Pour toute question ou
            signalement de contenu illicite, vous pouvez contacter l'éditeur à
            <a href="mailto:maxou.verdin@gmail.com">maxou.verdin@gmail.com</a>
            ou l'hébergeur à
            <a href="mailto:contact.theredcorp@gmail.com">contact.theredcorp@gmail.com</a>.
          </p>
        </section>
      </div>
    </div>
  </Teleport>
</template>
