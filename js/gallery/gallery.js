/** Galerie : relie la spirale 3D et la fiche détaillée d'une œuvre. */
import { createSpiral } from './spiral.js';
import { createDetail } from './detail.js';

export function initGallery() {
  const element = document.querySelector('.spiral');
  if (!element) return;

  const spirale = createSpiral(element);
  createDetail(document.querySelector('.detail'), spirale);
}
