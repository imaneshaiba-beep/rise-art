/** Effets de lecture : apparitions au défilement, aperçu des œuvres, couleurs de « À propos ». */
import { auDefilement, borne } from './utils.js';

export function initReveals() {
  const observateur = new IntersectionObserver(entrees => {
    entrees.forEach(({ isIntersecting, target }) => {
      if (!isIntersecting) return;
      target.classList.add('reveal--visible');
      observateur.unobserve(target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });

  document.querySelectorAll('.reveal').forEach(element => observateur.observe(element));
}

/** Aperçu de l'estampe qui suit la souris au survol de la liste (souris uniquement). */
export function initWorksPreview() {
  const apercu = document.querySelector('.works__preview');
  if (!apercu || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  document.querySelectorAll('.works__link').forEach(lien => {
    lien.addEventListener('mouseenter', () => {
      apercu.src = lien.dataset.preview;
      apercu.classList.add('works__preview--visible');
    });
    lien.addEventListener('mouseleave', () => apercu.classList.remove('works__preview--visible'));
    lien.addEventListener('mousemove', e => {
      // à droite du curseur, sans jamais sortir de la fenêtre
      const x = Math.min(e.clientX + 30, window.innerWidth - apercu.offsetWidth - 20);
      const y = borne(e.clientY - apercu.offsetHeight / 2, 10, window.innerHeight - apercu.offsetHeight - 10);
      apercu.style.translate = `${x}px ${y}px`;
    });
  });
}

/** Au chapitre « Le projet », l'estampe retrouve ses couleurs d'origine. */
export function initAbout() {
  const chapitre = document.querySelector('.about__chapter--reveals');
  if (!chapitre) return;

  const page = document.querySelector('.about');
  auDefilement(() => {
    page.classList.toggle('about--revealed', chapitre.getBoundingClientRect().top < window.innerHeight * 0.6);
  });
}
