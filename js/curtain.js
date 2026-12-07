/** Rideau entre les pages : il se ferme avec le nom de la destination avant de naviguer. */
import { calme } from './utils.js';

const NOMS = {
  'index.html': 'Japonisme',
  'galerie.html': 'Galerie',
  'about.html': 'À propos',
  'mentions-legales.html': 'Mentions légales',
  'confidentialite.html': 'Confidentialité'
};
const DUREE = 750; // ms, identique à l'animation `curtain-in` du CSS

export function initCurtain() {
  const rideau = document.querySelector('.curtain');
  if (!rideau) return;

  document.addEventListener('click', e => {
    const lien = e.target.closest('a[href]');
    // on laisse le navigateur faire : nouvel onglet, clic droit, animations réduites
    if (!lien || calme.matches || e.defaultPrevented || e.button !== 0
        || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const adresse = lien.getAttribute('href');
    const page = adresse.split('#')[0];
    if (!NOMS[page] || location.pathname.endsWith('/' + page)) return;

    e.preventDefault();
    rideau.querySelector('.curtain__label').textContent = NOMS[page];
    rideau.classList.remove('curtain--loader');
    rideau.classList.add('curtain--enter');
    setTimeout(() => { location.href = adresse; }, DUREE);
  });

  // retour arrière du navigateur : on ne reste pas derrière le rideau
  window.addEventListener('pageshow', e => {
    if (e.persisted) rideau.classList.remove('curtain--enter');
  });
}
