/** Where the layers sit and how values ease, kept apart from rendering. */

export const LAYER_GAP = 1.2;
/** Extra room opened above and below the selected layer. */
export const SELECTED_SPREAD = 0.28;

/**
 * Height of each layer, top layer first, centred on zero. Selecting one pushes
 * its neighbours away so it can be seen.
 */
export function layerHeights(count: number, selected: number | null): number[] {
  const top = ((count - 1) * LAYER_GAP) / 2;
  return Array.from({ length: count }, (_, i) => {
    const push = selected === null ? 0 : Math.sign(selected - i) * SELECTED_SPREAD;
    return top - i * LAYER_GAP + push;
  });
}

/** Frame-rate independent easing towards a target. */
export function approach(current: number, target: number, rate: number, seconds: number): number {
  const next = target + (current - target) * Math.exp(-rate * seconds);
  return Math.abs(next - target) < 0.0005 ? target : next;
}

/** Progress (0 to 1) of item `index` in a staggered intro. */
export function stagger(elapsed: number, index: number, delay: number, duration: number): number {
  const t = Math.min(1, Math.max(0, (elapsed - index * delay) / duration));
  return 1 - (1 - t) ** 3;
}
