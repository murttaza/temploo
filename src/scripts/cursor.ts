/**
 * Custom sketch-style cursor.
 * - Wobbly hand-drawn circle in cream + navy stroke
 * - Subtle rotation idle animation (CSS keyframes)
 * - Scales up + fill turns peach when over interactive elements
 * - Hidden on touch devices and when prefers-reduced-motion is set
 *
 * Native cursor is hidden via CSS media query (see BaseLayout style block).
 */
export function initCursor() {
  if (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    document.documentElement.classList.add('tp-cursor-disabled');
    return;
  }

  document.documentElement.classList.add('tp-cursor-on');

  let cursor = document.querySelector<HTMLElement>('.tp-cursor');
  if (!cursor) {
    cursor = document.createElement('div');
    cursor.className = 'tp-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.innerHTML = `
      <svg class="tp-cursor__svg" viewBox="0 0 32 32" width="100%" height="100%">
        <path class="tp-cursor__shape"
          d="M 16 3.5 C 22.5 3 27.5 8.5 27.8 15.2 C 28.2 22.5 22.4 28.2 15.6 28 C 8.8 27.6 3.6 22.6 4 15.4 C 4.3 9 9.5 4 16 3.5 Z"
          fill="var(--bg, #FAF5EC)"
          stroke="var(--text, #10213B)"
          stroke-width="1.7"
          stroke-linejoin="round"
          stroke-linecap="round" />
      </svg>
    `;
    document.body.appendChild(cursor);
  }

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;

  const onMove = (e: MouseEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursor?.classList.add('tp-cursor--visible');
  };

  const onLeave = () => {
    cursor?.classList.remove('tp-cursor--visible');
  };

  const interactiveSelector =
    'a, button, [role="button"], .template-card, .category-card, .showcase__tab, .showcase__list-link, input, textarea, label[for], select';

  const onOver = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest(interactiveSelector)) {
      cursor?.classList.add('tp-cursor--active');
    }
  };

  const onOut = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest(interactiveSelector)) {
      cursor?.classList.remove('tp-cursor--active');
    }
  };

  const onDown = () => cursor?.classList.add('tp-cursor--press');
  const onUp = () => cursor?.classList.remove('tp-cursor--press');

  const tick = () => {
    cursorX += (mouseX - cursorX) * 0.22;
    cursorY += (mouseY - cursorY) * 0.22;
    if (cursor) {
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(tick);
  };

  document.addEventListener('mousemove', onMove, { passive: true });
  document.addEventListener('mouseleave', onLeave);
  document.addEventListener('mouseover', onOver, true);
  document.addEventListener('mouseout', onOut, true);
  document.addEventListener('mousedown', onDown);
  document.addEventListener('mouseup', onUp);
  tick();
}
