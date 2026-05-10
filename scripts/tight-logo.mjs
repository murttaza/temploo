import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';

const src = 'logo.png';
const dest = 'public/logo.png';

const meta = await sharp(src).metadata();
console.log('original:', meta.width, 'x', meta.height);

// Trim auto-removes uniform border (the cream background padding around the mark).
// Then add a small breathing buffer so it doesn't feel cramped.
const trimmed = await sharp(src)
  .trim({ threshold: 8 })
  .toBuffer({ resolveWithObject: true });

console.log('trimmed:', trimmed.info.width, 'x', trimmed.info.height);

const buffer = await sharp(trimmed.data)
  .extend({
    top: 12, bottom: 12, left: 16, right: 16,
    background: { r: 250, g: 245, b: 236, alpha: 1 } // brand cream
  })
  .png()
  .toBuffer();

await writeFile(dest, buffer);
const finalMeta = await sharp(buffer).metadata();
console.log('final:', finalMeta.width, 'x', finalMeta.height, '→', dest);
