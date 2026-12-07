/**
 * Spirale 3D des estampes.
 * `cible` est la position demandée, `position` la position affichée qui la rattrape en douceur.
 * La boucle d'animation s'arrête dès que plus rien ne bouge, et repart à la moindre action.
 */
import { calme, borne } from '../utils.js';

const VITESSE = 0.3;          // estampes par seconde en rotation automatique
const INERTIE = 0.075;
const ANGLE = 45;             // degrés entre deux estampes
const SEUIL_GLISSER = 8;      // px avant de considérer un clic comme un glissement

export function createSpiral(element) {
  const scene = element.querySelector('.spiral__stage');
  const cartes = [...element.querySelectorAll('.spiral__card')];
  const legende = element.querySelector('.spiral__caption');
  const bouton = element.querySelector('.spiral__pause');
  const total = cartes.length;

  const modulo = i => ((i % total) + total) % total;
  /** Écart signé le plus court entre l'estampe `i` et la position `p`. */
  const ecart = (i, p) => {
    const r = modulo(i - p);
    return r >= total / 2 ? r - total : r;
  };

  let cible = 0;
  let position = 0;
  let dessinee = null;
  let devantActuel = -1;
  let enPause = calme.matches;
  let geste = null;           // glissement en cours
  let aGlisse = false;
  let occupee = false;        // une ouverture ou fermeture de fiche est en cours
  let suspendue = false;      // la fiche est ouverte
  let survol = false;
  let auTab = false;          // parcours au clavier
  let image = 0;              // identifiant de requestAnimationFrame
  let avant = 0;

  function dessine() {
    dessinee = position;
    const hauteur = cartes[0].offsetHeight;
    const rayon = cartes[0].offsetWidth * 1.35;

    cartes.forEach((carte, i) => {
      const rel = ecart(i, position);
      const angle = rel * ANGLE;
      const devant = (Math.cos(angle * Math.PI / 180) + 1) / 2;
      const bord = borne((total / 2 - Math.abs(rel)) / 2, 0, 1);
      carte.style.transform =
        `translate3d(0, ${rel * hauteur * 0.24}px, ${-rayon}px) rotateY(${angle}deg) translateZ(${rayon}px)`;
      carte.style.opacity = (0.12 + 0.88 * devant * devant) * bord;
    });

    const index = modulo(Math.round(position));
    if (index === devantActuel) return;
    devantActuel = index;
    const { number, title, artist } = cartes[index].dataset;
    legende.querySelector('.spiral__number').textContent = `N° ${number}`;
    legende.querySelector('.spiral__name').textContent = title;
    legende.querySelector('.spiral__artist').textContent = artist;
  }

  const tourneSeule = () => !enPause && !geste && !occupee
    && !(auTab && document.activeElement.classList.contains('spiral__card'));

  function boucle(maintenant) {
    image = 0;
    if (suspendue) return;
    const dt = Math.min(0.05, Math.max(0, (maintenant - avant) / 1000));
    avant = maintenant;

    const auto = tourneSeule();
    if (auto) cible += dt * VITESSE * (survol ? 0.2 : 1);

    position += (cible - position) * (calme.matches ? 1 : INERTIE);
    if (Math.abs(cible - position) < 0.001) position = cible;
    if (position !== dessinee) dessine();

    if (auto || position !== cible) image = requestAnimationFrame(boucle);
  }

  /** Relance la boucle si elle était à l'arrêt. */
  function reveille() {
    if (image || suspendue) return;
    avant = performance.now();
    image = requestAnimationFrame(boucle);
  }

  function viser(valeur) {
    cible = valeur;
    reveille();
  }

  function majBouton() {
    bouton.textContent = enPause ? 'Lecture' : 'Pause';
    bouton.setAttribute('aria-pressed', String(enPause));
  }

  /* ── clavier ── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Tab') auTab = true;
    if (e.key === 'Escape') auTab = false;

    const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!pas || suspendue) return;
    e.preventDefault();
    document.activeElement.blur();
    viser(Math.round(cible) + pas);
  });

  cartes.forEach((carte, i) => {
    carte.addEventListener('focus', () => {
      if (carte.matches(':focus-visible')) viser(position + ecart(i, position));
    });
    carte.addEventListener('blur', reveille);
  });

  /* ── souris et toucher ── */
  document.addEventListener('pointerdown', () => {
    auTab = false;
    reveille();
  });
  // la rotation ralentit sous la souris, pour pouvoir viser
  scene.addEventListener('pointerover', e => {
    survol = e.pointerType === 'mouse' && !!e.target.closest('.spiral__card');
  });
  scene.addEventListener('pointerleave', () => { survol = false; });

  scene.addEventListener('pointerdown', e => {
    geste = { x: e.clientX, y: e.clientY, depart: cible };
    aGlisse = false;
  });
  window.addEventListener('pointermove', e => {
    if (!geste) return;
    const dx = e.clientX - geste.x;
    const dy = e.clientY - geste.y;
    if (Math.hypot(dx, dy) > SEUIL_GLISSER) {
      aGlisse = true;
      scene.classList.add('spiral__stage--dragging');
    }
    if (aGlisse) viser(geste.depart - (dx + dy) / 180);
  });
  const lache = () => {
    if (!geste) return;
    geste = null;
    scene.classList.remove('spiral__stage--dragging');
    reveille();
  };
  window.addEventListener('pointerup', lache);
  window.addEventListener('pointercancel', lache);

  // un clic entre deux estampes, au centre, ouvre celle de devant
  scene.addEventListener('click', e => {
    if (aGlisse || e.target.closest('.spiral__card')) return;
    const zone = scene.getBoundingClientRect();
    const dx = Math.abs(e.clientX - zone.left - zone.width / 2);
    const dy = Math.abs(e.clientY - zone.top - zone.height * 0.46);
    if (dx < cartes[0].offsetWidth / 2 && dy < cartes[0].offsetHeight / 2) {
      cartes[modulo(Math.round(position))].click();
    }
  });

  element.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    viser(cible + borne(delta, -120, 120) * 0.004);
  }, { passive: false });

  window.addEventListener('resize', dessine);

  bouton.addEventListener('click', () => {
    enPause = !enPause;
    if (enPause) cible = Math.round(cible);      // s'arrête bien en face
    majBouton();
    reveille();
  });

  /* ── interface utilisée par la fiche détaillée ── */
  return {
    cartes,

    /** Place la spirale d'arrivée : sur une œuvre précise, ou en rotation d'entrée. */
    demarre(numero) {
      if (numero) position = cible = cartes.findIndex(c => c.dataset.number === numero);
      else if (!calme.matches) position = -5;
      majBouton();
      dessine();
      reveille();
    },

    /** Carte portant ce numéro la plus proche de la position affichée. */
    carteProche(numero) {
      return cartes
        .map((carte, i) => ({ carte, distance: Math.abs(ecart(i, position)), numero: carte.dataset.number }))
        .filter(c => c.numero === numero)
        .sort((a, b) => a.distance - b.distance)[0].carte;
    },

    /** Amène immédiatement une carte devant. */
    montre(carte) {
      position = cible = position + ecart(cartes.indexOf(carte), position);
      dessine();
    },

    /** Fait venir une carte devant, puis appelle `ensuite`. */
    amene(carte, ensuite) {
      const distance = ecart(cartes.indexOf(carte), position);
      viser(position + distance);
      const attente = Math.abs(distance) < 0.2 || calme.matches ? 0 : 550;
      occupee = true;
      setTimeout(() => {
        position = cible;
        dessine();
        occupee = false;
        ensuite();
      }, attente);
    },

    /** Vrai si le dernier geste était un glissement (et non un clic). */
    get aGlisse() { return aGlisse; },
    get occupee() { return occupee; },
    set occupee(valeur) {
      occupee = valeur;
      reveille();
    },
    set suspendue(valeur) {
      suspendue = valeur;
      reveille();
    }
  };
}
