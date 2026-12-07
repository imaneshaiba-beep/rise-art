/** Préférence système « réduire les animations » (suivie en direct). */
export const calme = window.matchMedia('(prefers-reduced-motion: reduce)');

export const borne = (valeur, min, max) => Math.max(min, Math.min(max, valeur));

/** Exécute `suivi` au plus une fois par image pendant le défilement, et une fois tout de suite. */
export function auDefilement(suivi) {
  let prevu = false;
  window.addEventListener('scroll', () => {
    if (prevu) return;
    prevu = true;
    requestAnimationFrame(() => {
      prevu = false;
      suivi();
    });
  }, { passive: true });
  suivi();
}
