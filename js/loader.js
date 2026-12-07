/**
 * Animation de chargement de l'accueil. Le CSS la met en pause tant que `data-chargement` existe :
 * « polices » (rien d'affiché), puis « images » (le mot est là, immobile), puis on joue.
 * Chaque attente est limitée dans le temps : une ressource lente ne bloque jamais la page.
 */
const auPlus = (promesse, ms) => Promise.race([promesse, new Promise(suite => setTimeout(suite, ms))]);

export async function initLoader() {
  const racine = document.documentElement;
  if (!('chargement' in racine.dataset)) return;

  await auPlus(Promise.allSettled([
    document.fonts.load("1em 'Lamoric Rowen'"),
    document.fonts.load("1em 'Vigran Maroll'")
  ]), 2000);
  if (!('chargement' in racine.dataset)) return;      // le secours a déjà lancé l'animation
  racine.dataset.chargement = 'images';

  const images = [...document.querySelectorAll('.hero__art')];
  await auPlus(Promise.allSettled(images.map(image => image.decode())), 2500);
  delete racine.dataset.chargement;
}
