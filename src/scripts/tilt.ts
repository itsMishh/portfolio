/**
 * Tips `[data-tilt]` cards towards the pointer. The script only sets two custom
 * properties; the transform itself lives in global.css.
 */
const MAX_DEGREES = 5;

export function initTilt() {
  if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;

  for (const card of document.querySelectorAll<HTMLElement>('[data-tilt]')) {
    card.addEventListener('pointermove', (event) => {
      // Measured on the untransformed parent: the card's own box moves as it tilts.
      const box = (card.parentElement ?? card).getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.style.setProperty('--tilt-x', `${(-y * 2 * MAX_DEGREES).toFixed(2)}deg`);
      card.style.setProperty('--tilt-y', `${(x * 2 * MAX_DEGREES).toFixed(2)}deg`);
    });
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--tilt-x');
      card.style.removeProperty('--tilt-y');
    });
  }
}
