/**
 * Rise Art — point d'entrée.
 * Chaque module s'active seulement si la page contient les éléments qu'il pilote.
 * Aucun cookie, aucun stockage, aucun appel à un service externe.
 */
import { initLoader } from './loader.js';
import { initCurtain } from './curtain.js';
import { initHeader } from './header.js';
import { initHero } from './hero.js';
import { initReveals, initWorksPreview, initAbout } from './reveals.js';
import { initGallery } from './gallery/gallery.js';

initLoader();
initCurtain();
initHeader();
initHero();
initReveals();
initWorksPreview();
initAbout();
initGallery();
