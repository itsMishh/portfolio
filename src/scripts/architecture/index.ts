/**
 * Wires the architecture model to its HTML: layer buttons, caption, pause
 * control. three.js is only fetched once the figure is near the viewport, and
 * the figure removes itself if WebGL is unavailable.
 */
import type { Model } from './scene';

export function initArchitecture() {
  const figure = document.querySelector<HTMLElement>('[data-architecture]');
  const canvas = figure?.querySelector('canvas');
  if (!figure || !canvas) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      observer.disconnect();
      void load(figure, canvas);
    },
    { rootMargin: '200px' },
  );
  observer.observe(figure);
}

async function load(figure: HTMLElement, canvas: HTMLCanvasElement) {
  const buttons = [...figure.querySelectorAll<HTMLButtonElement>('[data-layer]')];
  const captions = [...figure.querySelectorAll<HTMLElement>('[data-layer-caption]')];
  const hint = figure.querySelector<HTMLElement>('[data-layer-hint]');
  const pause = figure.querySelector<HTMLButtonElement>('[data-architecture-pause]');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let selected: number | null = null;
  let model: Model;

  const select = (layer: number) => {
    selected = selected === layer ? null : layer;
    model.select(selected);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === selected)));
    captions.forEach((c, i) => c.toggleAttribute('hidden', i !== selected));
    hint?.toggleAttribute('hidden', selected !== null);
  };

  try {
    const { createModel } = await import('./scene');
    model = createModel({
      canvas,
      reducedMotion,
      onPick: select,
      onLayout: (tops) => {
        buttons.forEach((b, i) => {
          b.style.transform = `translateY(calc(${tops[i].toFixed(1)}px - 50%))`;
        });
      },
    });
  } catch (error) {
    // Decorative: without WebGL (or the chunk) the page reads fine without it.
    console.warn('Architecture model unavailable:', error);
    figure.hidden = true;
    return;
  }

  buttons.forEach((button, i) => {
    button.addEventListener('click', () => select(i));
    button.addEventListener('pointerenter', () => model.hover(i));
    button.addEventListener('pointerleave', () => model.hover(null));
  });

  for (const link of figure.querySelectorAll<HTMLButtonElement>('[data-show-skill]')) {
    link.addEventListener('click', () => {
      document.dispatchEvent(new CustomEvent('skill:show', { detail: link.dataset.showSkill }));
    });
  }

  if (pause && !reducedMotion) {
    let playing = true;
    pause.hidden = false;
    pause.addEventListener('click', () => {
      playing = !playing;
      model.setPlaying(playing);
      pause.textContent = playing ? 'pause motion' : 'play motion';
    });
  }

  new IntersectionObserver(([entry]) => model.setVisible(entry.isIntersecting)).observe(canvas);
  figure.setAttribute('data-ready', '');
}
