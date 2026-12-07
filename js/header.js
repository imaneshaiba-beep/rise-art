/** La navigation passe en sombre quand elle survole la section claire des œuvres. */
import { auDefilement } from './utils.js';

const HAUTEUR_LIENS = 40; // px : ligne de lecture des liens

export function initHeader() {
  const barre = document.querySelector('.header');
  const sectionClaire = document.querySelector('.works');
  if (!barre || !sectionClaire) return;

  auDefilement(() => {
    const { top, bottom } = sectionClaire.getBoundingClientRect();
    barre.classList.toggle('header--light', top < HAUTEUR_LIENS && bottom > HAUTEUR_LIENS);
  });
}
