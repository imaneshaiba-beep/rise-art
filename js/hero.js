/**
 * Panorama horizontal de l'accueil : le défilement vertical fait glisser la composition,
 * avec de l'inertie et une parallaxe par couche (attribut `data-depth`).
 */
import { calme, borne } from './utils.js';

const INERTIE = 0.055;   // part de la distance restante parcourue à chaque image
const SEUIL = 0.0002;    // en dessous, la composition est considérée arrivée

export function initHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const sticky = hero.querySelector('.hero__sticky');
  const piste = hero.querySelector('.hero__track');
  const bouton = hero.querySelector('.hero__pause');
  const couches = [...hero.querySelectorAll('.hero__layer')]
    .map(element => ({ element, profondeur: Number(element.dataset.depth) }))
    .filter(couche => couche.profondeur);

  let cible = 0;
  let actuel = null;
  let enRoute = false;

  function dessine() {
    const distance = Math.max(0, piste.offsetWidth - sticky.offsetWidth);
    piste.style.transform = `translate3d(${-actuel * distance}px, 0, 0)`;
    hero.style.setProperty('--p', actuel.toFixed(4));

    // parallaxe : chaque élément rejoint sa place en passant au centre
    if (calme.matches || hero.classList.contains('hero--paused')) return;
    const centre = actuel * distance + sticky.offsetWidth / 2;
    couches.forEach(({ element, profondeur }) => {
      const ecart = element.offsetLeft + element.offsetWidth / 2 - centre;
      element.style.transform = `translate3d(${ecart * profondeur}px, 0, 0)`;
    });
  }

  function glisse() {
    actuel += (cible - actuel) * (calme.matches ? 1 : INERTIE);
    enRoute = Math.abs(cible - actuel) > SEUIL;
    if (!enRoute) actuel = cible;
    dessine();
    if (enRoute) requestAnimationFrame(glisse);
  }

  function suit() {
    const course = hero.offsetHeight - sticky.offsetHeight;
    cible = borne(-hero.getBoundingClientRect().top / course, 0, 1);
    if (actuel === null) actuel = cible;
    if (!enRoute) {
      enRoute = true;
      requestAnimationFrame(glisse);
    }
  }

  bouton.addEventListener('click', () => {
    const arret = hero.classList.toggle('hero--paused');
    bouton.textContent = arret ? 'Lecture' : 'Pause';
    bouton.setAttribute('aria-pressed', String(arret));
  });

  // les animations s'arrêtent quand le panorama n'est plus à l'écran
  new IntersectionObserver(([entree]) => {
    hero.classList.toggle('hero--offscreen', !entree.isIntersecting);
  }).observe(hero);

  window.addEventListener('scroll', suit, { passive: true });
  window.addEventListener('resize', suit, { passive: true });
  window.addEventListener('load', suit);
  suit();
}
