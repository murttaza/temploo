/**
 * Type "temploo" anywhere on the site to trigger a confetti burst.
 */
const SECRET = 'temploo';
const COLORS = [
  '#E99A7A', '#8FA08B', '#B9A7D8', '#F1B36D', '#10213B',
  '#F7D1BF', '#C8D2C4', '#E0D5ED', '#EFE4D2',
];

export function initEasterEgg() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let buffer = '';

  document.addEventListener('keydown', (e) => {
    // Ignore typing inside form fields
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
      return;
    }
    if (e.key.length !== 1) return;
    buffer = (buffer + e.key.toLowerCase()).slice(-SECRET.length);
    if (buffer === SECRET) {
      burst();
      buffer = '';
    }
  });
}

function burst() {
  const layer = document.createElement('div');
  layer.className = 'tp-confetti-layer';
  document.body.appendChild(layer);

  const count = 80;
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'tp-confetti';
    const color = COLORS[i % COLORS.length];
    const angle = Math.random() * Math.PI * 2;
    const dist = 200 + Math.random() * 400;
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist - 100;
    const rot = (Math.random() - 0.5) * 1080;
    piece.style.setProperty('--tx', `${tx}px`);
    piece.style.setProperty('--ty', `${ty}px`);
    piece.style.setProperty('--rot', `${rot}deg`);
    piece.style.background = color;
    piece.style.left = '50%';
    piece.style.top = '50%';
    layer.appendChild(piece);
  }

  setTimeout(() => layer.remove(), 1800);
}
