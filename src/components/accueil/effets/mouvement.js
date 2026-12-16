// Animations réduites ? Vrai si le système le demande, ou si l'option « Réduire les animations »
// est cochée dans les paramètres du site (classe a11y-mouvement sur <html>).
export const mouvementReduit = () =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
  document.documentElement.classList.contains('a11y-mouvement');
