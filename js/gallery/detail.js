/**
 * Fiche détaillée d'une œuvre, dans un <dialog>.
 * L'adresse (#stamp-03) pilote la vue : le bouton « retour » du navigateur ferme la fiche.
 */
import { calme } from '../utils.js';

const ADRESSE = /^#stamp-(0[1-8])$/;
const numeroAdresse = () => (location.hash.match(ADRESSE) || [])[1];

export function createDetail(dialogue, spirale) {
  const racine = document.documentElement;
  const fiches = [...dialogue.querySelectorAll('.artwork')];
  let origine = null;                       // carte d'où l'estampe est partie

  /** Point de départ du cercle de transition (variables lues par le CSS). */
  function centreSur(element) {
    const r = element.getBoundingClientRect();
    racine.style.setProperty('--ox', `${r.left + r.width / 2}px`);
    racine.style.setProperty('--oy', `${r.top + r.height / 2}px`);
  }

  function neon(fiche, actif) {
    fiche.querySelector('.artwork__frame').classList.toggle('artwork__frame--neon', actif);
    fiche.querySelector('.artwork__toggle').setAttribute('aria-pressed', String(actif));
  }

  function ouvreDialogue(fiche) {
    fiches.forEach(autre => { autre.hidden = autre !== fiche; });
    if (!dialogue.open) dialogue.showModal();
    spirale.suspendue = true;
    dialogue.scrollTop = 0;
    fiche.querySelector('.artwork__content').scrollTop = 0;
    fiche.querySelector('.artwork__title').focus({ preventScroll: true });
  }

  function fermeDialogue() {
    dialogue.close();
    spirale.suspendue = false;
  }

  async function ouvre(numero, anime) {
    const fiche = fiches.find(f => f.dataset.number === numero);
    const carte = spirale.carteProche(numero);
    const cadre = fiche.querySelector('.artwork__frame');
    origine = carte;

    fiche.querySelectorAll('img').forEach(img => { img.loading = 'eager'; });
    await Promise.race([                                // jamais bloqué par une image lente
      fiche.querySelector('.artwork__image').decode().catch(() => {}),
      new Promise(suite => setTimeout(suite, 800))
    ]);

    neon(fiche, true);                                  // on arrive en néon…
    const colore = () => setTimeout(() => neon(fiche, false), 350);   // …puis les couleurs

    if (!anime || calme.matches || !document.startViewTransition) {
      ouvreDialogue(fiche);
      colore();
      return;
    }

    centreSur(carte);
    racine.dataset.transition = 'open';
    carte.style.viewTransitionName = 'oeuvre';
    const transition = document.startViewTransition(() => {
      carte.style.viewTransitionName = '';
      carte.style.visibility = 'hidden';
      cadre.style.viewTransitionName = 'oeuvre';
      ouvreDialogue(fiche);
    });
    await transition.finished.catch(() => {});
    cadre.style.viewTransitionName = '';
    carte.style.visibility = '';
    delete racine.dataset.transition;
    colore();
  }

  async function ferme() {
    if (!dialogue.open) return;
    const fiche = fiches.find(f => !f.hidden);
    const cadre = fiche.querySelector('.artwork__frame');
    const calque = fiche.querySelector('.artwork__image--neon');
    const carte = origine || spirale.carteProche(fiche.dataset.number);
    const rendFocus = () => carte.focus({ preventScroll: true, focusVisible: false });

    // on repart en néon, comme dans la spirale
    calque.style.transition = 'none';
    neon(fiche, true);
    void calque.offsetWidth;                            // applique l'état avant de réactiver la transition
    calque.style.transition = '';

    spirale.montre(carte);

    if (calme.matches || !document.startViewTransition) {
      fermeDialogue();
      rendFocus();
      return;
    }

    centreSur(carte);
    racine.dataset.transition = 'close';
    cadre.style.viewTransitionName = 'oeuvre';
    const transition = document.startViewTransition(() => {
      cadre.style.viewTransitionName = '';
      carte.style.viewTransitionName = 'oeuvre';
      fermeDialogue();
    });
    await transition.finished.catch(() => {});
    carte.style.viewTransitionName = '';
    delete racine.dataset.transition;
    rendFocus();
  }

  /** Aligne la vue sur l'adresse courante. */
  async function synchronise(anime) {
    if (spirale.occupee) return;
    spirale.occupee = true;
    const numero = numeroAdresse();
    if (numero) await ouvre(numero, anime); else await ferme();
    spirale.occupee = false;
    if (numeroAdresse() !== numero) synchronise(anime);
  }

  function demandeFermeture() {
    if (numeroAdresse()) history.replaceState(null, '', location.pathname + location.search);
    spirale.occupee = true;
    ferme()
      .catch(() => {})
      .finally(() => {
        if (dialogue.open) fermeDialogue();             // filet de sécurité
        spirale.occupee = false;
      });
  }

  spirale.cartes.forEach(carte => {
    carte.addEventListener('click', e => {
      e.preventDefault();
      if (spirale.aGlisse || spirale.occupee) return;
      spirale.amene(carte, () => {                      // l'estampe vient devant, puis s'ouvre
        history.pushState({ detail: true }, '', carte.getAttribute('href'));
        synchronise(true);
      });
    });
  });

  dialogue.querySelector('.detail__close').addEventListener('click', demandeFermeture);
  dialogue.addEventListener('cancel', e => {
    e.preventDefault();
    demandeFermeture();
  });
  window.addEventListener('popstate', () => synchronise(true));
  window.addEventListener('hashchange', () => synchronise(true));

  fiches.forEach(fiche => {
    const bouton = fiche.querySelector('.artwork__toggle');
    bouton.addEventListener('click', () => neon(fiche, bouton.getAttribute('aria-pressed') !== 'true'));
  });

  // arrivée : entrée en rotation, ou ouverture directe (galerie.html#stamp-05)
  const direct = numeroAdresse();
  spirale.demarre(direct);
  if (direct) synchronise(false);
}
