import gsap from 'gsap';
import { mouvementReduit } from '../effets/mouvement.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SCROLL } from '../config/reglages.js';

gsap.registerPlugin(ScrollTrigger);

// Le scroll pilote deux étapes à la suite :
// 1. orbit.progress de 0 à 1 : la caméra tourne autour de l'arbre ;
// 2. cards.progress de 0 à 1 : la spirale de cartes défile autour de l'arbre ;
// 3. shrink.progress de 0 à 1 : la scène rétrécit et se loge dans le titre final.
export function activerScroll(page, orbit, cards, shrink) {
  const motion = gsap.matchMedia();
  motion.add({ motion: '(prefers-reduced-motion: no-preference)', reduced: '(prefers-reduced-motion: reduce)' }, context => {
    const reduced = context.conditions.reduced || mouvementReduit();
    const timeline = gsap.timeline({
      scrollTrigger: { trigger: page, start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 0.6 }
    });
    timeline.to(orbit, { progress: reduced ? 0 : 1, ease: 'none', duration: SCROLL.rotationShare });
    timeline.to(cards, { progress: 1, ease: 'none', duration: SCROLL.cardsShare });
    timeline.to(shrink, { progress: 1, ease: 'none', duration: 1 - SCROLL.rotationShare - SCROLL.cardsShare });
  });

  return motion;
}

export { ScrollTrigger };
