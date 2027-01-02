/**
 * Clicking a skill chip highlights the experience bullets and project cards
 * tagged with that skill, dims the rest and scrolls to the first match. A bar
 * pinned to the bottom of the window says what is highlighted and leads back.
 *
 * The script only maintains two attributes — `data-filtering` on the root and
 * `data-match` on the hits — and CSS does the dimming, so the state is visible
 * in devtools and the styling stays in one place.
 */

export function initSkillFilter() {
  const root = document.querySelector<HTMLElement>('[data-filter-root]');
  const chips = document.querySelectorAll<HTMLButtonElement>('.skill-chip[data-skill]');
  if (!root || !chips.length) return;

  const taggables = document.querySelectorAll<HTMLElement>('[data-tags]');
  const status = document.querySelector<HTMLElement>('[data-filter-status]');
  const bar = document.querySelector<HTMLElement>('[data-filter-bar]');
  const backButton = document.querySelector<HTMLButtonElement>('[data-filter-back]');
  const label = document.querySelector<HTMLElement>('[data-filter-label]');
  const clearButton = document.querySelector<HTMLButtonElement>('[data-filter-clear]');

  let active: string | null = null;
  let firstMatch: HTMLElement | null = null;

  const tagsOf = (el: HTMLElement) => (el.dataset.tags ?? '').split('|');

  const scrollTo = (el: HTMLElement | null) =>
    el?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'center',
    });

  const apply = () => {
    let matches = 0;
    firstMatch = null;

    for (const el of taggables) {
      const isMatch = active !== null && tagsOf(el).includes(active);
      if (isMatch) {
        el.setAttribute('data-match', '');
        if (!firstMatch) firstMatch = el;
        matches += 1;
      } else {
        el.removeAttribute('data-match');
      }
    }

    for (const chip of chips) {
      chip.setAttribute('aria-pressed', String(chip.dataset.skill === active));
    }

    if (active === null) {
      root.removeAttribute('data-filtering');
    } else {
      root.setAttribute('data-filtering', '');
    }

    if (status) {
      status.textContent =
        active === null
          ? ''
          : matches === 0
            ? `Nothing tagged ${active} yet.`
            : `Highlighting ${matches} ${matches === 1 ? 'item' : 'items'} tagged ${active}.`;
    }
    if (label && active !== null) label.textContent = `${active} · ${matches} ${matches === 1 ? 'match' : 'matches'}`;
    bar?.toggleAttribute('hidden', active === null);
  };

  for (const chip of chips) {
    chip.addEventListener('click', () => {
      const skill = chip.dataset.skill ?? null;
      active = active === skill ? null : skill;
      apply();
      // The matches sit above the chips, usually off-screen, so go to the first one
      scrollTo(firstMatch);
    });
  }

  // Lets other parts of the page (the hero model) highlight a skill.
  document.addEventListener('skill:show', (event) => {
    active = (event as CustomEvent<string>).detail;
    apply();
    scrollTo(firstMatch);
  });

  backButton?.addEventListener('click', () => {
    const chip = [...chips].find((c) => c.dataset.skill === active) ?? null;
    chip?.focus({ preventScroll: true });
    scrollTo(chip);
  });

  clearButton?.addEventListener('click', () => {
    active = null;
    apply();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && active !== null) {
      active = null;
      apply();
    }
  });
}
