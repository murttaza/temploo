/**
 * Generates stylized SVG placeholder thumbnails for each template.
 * Each template gets thumb.svg + preview-1.svg, preview-2.svg, preview-3.svg
 * (or the count specified by gallery length).
 */
import { mkdir, writeFile, readFile, readdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const templatesDir = join(root, 'src', 'content', 'templates');
const imagesBase = join(root, 'public', 'images', 'templates');

// Brand palette: navy text, peach/sage/lavender accents, sand/cream base
// Format: [accent, soft, paper]
const PEACH = ['#E99A7A', '#F7D1BF', '#FFF9F0'];
const SAGE = ['#8FA08B', '#C8D2C4', '#FFF9F0'];
const LAVENDER = ['#B9A7D8', '#E0D5ED', '#FFF9F0'];

const CATEGORY_COLORS = {
  dental: SAGE,
  doctors: SAGE,
  legal: SAGE,
  aesthetics: SAGE,
  beauty: PEACH,
  cancer: PEACH,
  restaurants: PEACH,
  wedding: PEACH,
  students: LAVENDER,
  teachers: LAVENDER,
};

function hashFloat(str, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

function svg(w, h, body, bg) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice">
  <rect width="${w}" height="${h}" fill="${bg}"/>
  ${body}
</svg>`;
}

function variantBody(seed, w, h, [accent, soft, paper], title, variant) {
  const r1 = hashFloat(seed, 1);
  const r2 = hashFloat(seed, 2);
  const r3 = hashFloat(seed, 3);

  // Card centerpiece
  const cardW = w * 0.62;
  const cardH = h * 0.78;
  const cardX = (w - cardW) / 2;
  const cardY = (h - cardH) / 2;

  let inner = '';
  if (variant === 'thumb') {
    inner = `
      <rect x="${cardX + 24}" y="${cardY + 24}" width="${cardW * 0.45}" height="14" rx="4" fill="${accent}"/>
      <rect x="${cardX + 24}" y="${cardY + 50}" width="${cardW * 0.7}" height="10" rx="3" fill="${accent}" opacity="0.4"/>
      <rect x="${cardX + 24}" y="${cardY + 70}" width="${cardW * 0.55}" height="10" rx="3" fill="${accent}" opacity="0.4"/>
      <rect x="${cardX + 24}" y="${cardY + 100}" width="${cardW - 48}" height="${cardH * 0.4}" rx="8" fill="${soft}"/>
      <circle cx="${cardX + cardW - 40}" cy="${cardY + 32}" r="6" fill="${accent}"/>
      <rect x="${cardX + 24}" y="${cardY + cardH - 28}" width="60" height="14" rx="7" fill="${accent}"/>
    `;
  } else if (variant === 'preview-1') {
    inner = `
      <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH * 0.45}" fill="${accent}"/>
      <rect x="${cardX + 28}" y="${cardY + 28}" width="${cardW * 0.5}" height="18" rx="4" fill="${paper}"/>
      <rect x="${cardX + 28}" y="${cardY + 56}" width="${cardW * 0.35}" height="10" rx="3" fill="${paper}" opacity="0.7"/>
      <rect x="${cardX + 28}" y="${cardY + cardH * 0.55}" width="${cardW * 0.7}" height="10" rx="3" fill="${accent}" opacity="0.5"/>
      <rect x="${cardX + 28}" y="${cardY + cardH * 0.55 + 22}" width="${cardW * 0.85}" height="10" rx="3" fill="${accent}" opacity="0.3"/>
      <rect x="${cardX + 28}" y="${cardY + cardH * 0.55 + 44}" width="${cardW * 0.6}" height="10" rx="3" fill="${accent}" opacity="0.3"/>
      <rect x="${cardX + 28}" y="${cardY + cardH - 36}" width="80" height="20" rx="10" fill="${accent}"/>
    `;
  } else if (variant === 'preview-2') {
    const dotsX = cardX + 28;
    const dotsY = cardY + 28;
    const grid = Array.from({ length: 9 }, (_, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      return `<rect x="${dotsX + col * 70}" y="${dotsY + row * 70}" width="56" height="56" rx="8" fill="${col + row === Math.round(r1 * 4) ? accent : soft}"/>`;
    }).join('');
    inner = `
      ${grid}
      <rect x="${cardX + 28}" y="${cardY + cardH - 50}" width="${cardW - 56}" height="10" rx="3" fill="${accent}" opacity="0.4"/>
      <rect x="${cardX + 28}" y="${cardY + cardH - 32}" width="${cardW * 0.55}" height="10" rx="3" fill="${accent}" opacity="0.3"/>
    `;
  } else {
    // preview-3 — chart/list style
    const bars = Array.from({ length: 5 }, (_, i) => {
      const barH = 18 + Math.round(hashFloat(seed, i + 10) * 50);
      return `<rect x="${cardX + 28 + i * 36}" y="${cardY + cardH - 60 - barH}" width="22" height="${barH}" rx="4" fill="${i === Math.round(r2 * 4) ? accent : soft}"/>`;
    }).join('');
    inner = `
      <rect x="${cardX + 24}" y="${cardY + 24}" width="${cardW * 0.5}" height="16" rx="4" fill="${accent}"/>
      <rect x="${cardX + 24}" y="${cardY + 48}" width="${cardW * 0.7}" height="10" rx="3" fill="${accent}" opacity="0.4"/>
      ${bars}
      <line x1="${cardX + 28}" y1="${cardY + cardH - 50}" x2="${cardX + cardW - 28}" y2="${cardY + cardH - 50}" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.5"/>
    `;
  }

  // Decorative blobs in the background
  const blob1 = `<circle cx="${w * (0.1 + r1 * 0.1)}" cy="${h * (0.15 + r2 * 0.15)}" r="${40 + r3 * 30}" fill="${accent}" opacity="0.18"/>`;
  const blob2 = `<circle cx="${w * (0.85 + r2 * 0.05)}" cy="${h * (0.75 + r1 * 0.1)}" r="${50 + r1 * 40}" fill="${soft}" opacity="0.5"/>`;

  // Title text in corner (small, decorative)
  const titleText = title.length > 28 ? title.slice(0, 26) + '…' : title;
  const titleSvg = `<text x="${w / 2}" y="${h - 22}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="14" fill="${accent}" opacity="0.6">${titleText}</text>`;

  return `
    ${blob1}
    ${blob2}
    <rect x="${cardX}" y="${cardY}" width="${cardW}" height="${cardH}" rx="12" fill="${paper}" filter="url(#shadow)"/>
    ${inner}
    ${titleSvg}
    <defs>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="6"/>
        <feOffset dx="0" dy="6" result="offsetblur"/>
        <feComponentTransfer><feFuncA type="linear" slope="0.18"/></feComponentTransfer>
        <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
    </defs>
  `;
}

async function main() {
  const categories = await readdir(templatesDir);
  let total = 0;

  for (const cat of categories) {
    const colors = CATEGORY_COLORS[cat];
    if (!colors) continue;
    const dir = join(templatesDir, cat);
    const files = (await readdir(dir)).filter((f) => f.endsWith('.md'));

    for (const file of files) {
      const slug = file.replace(/\.md$/, '');
      const md = await readFile(join(dir, file), 'utf8');
      const titleMatch = md.match(/^title:\s*(.+)$/m);
      const galleryMatch = md.match(/^gallery:([\s\S]*?)(?=^[a-z_]+:|^---)/m);
      const title = titleMatch ? titleMatch[1].trim().replace(/^['"]|['"]$/g, '') : slug;
      const galleryCount = galleryMatch
        ? (galleryMatch[1].match(/^\s*-\s+/gm) || []).length
        : 3;

      const folder = join(imagesBase, cat, slug);
      await mkdir(folder, { recursive: true });

      const seed = `${cat}/${slug}`;
      // thumb (600x375 — 16:10)
      await writeFile(
        join(folder, 'thumb.svg'),
        svg(600, 375, variantBody(seed + 'thumb', 600, 375, colors, title, 'thumb'), colors[2])
      );
      // previews (1200x900 — 4:3)
      for (let i = 0; i < galleryCount; i++) {
        const variant = i === 0 ? 'preview-1' : i === 1 ? 'preview-2' : 'preview-3';
        await writeFile(
          join(folder, `preview-${i + 1}.svg`),
          svg(1200, 900, variantBody(seed + i, 1200, 900, colors, title, variant), colors[2])
        );
      }
      total += 1 + galleryCount;
    }
  }

  console.log(`Generated ${total} placeholder SVGs.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
