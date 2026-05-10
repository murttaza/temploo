/**
 * Custom cursor: small white circle with mix-blend-mode: difference.
 * Scales up over interactive elements.
 * Disabled on touch devices and when prefers-reduced-motion is set.
 */
export function initCursor() {
  if (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return;
  }

  let cursor = document.querySelector<HTMLElement>('.tp-cursor');
  if (!cursor) {
    cursor = document.createElement('div');
    cursor.className = 'tp-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cursor);
  }

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;

  const onMove = (e: MouseEvent) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  };

  const interactiveSelector = 'a, button, [role="button"], .template-card, .category-card, input, textarea, label[for]';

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

  const tick = () => {
    cursorX += (mouseX - cursorX) * 0.18;
    cursorY += (mouseY - cursorY) * 0.18;
    if (cursor) {
      cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    }
    requestAnimationFrame(tick);
  };

  document.addEventListener('mousemove', onMove, { passive: true });
  document.addEventListener('mouseover', onOver, true);
  document.addEventListener('mouseout', onOut, true);
  tick();
}
