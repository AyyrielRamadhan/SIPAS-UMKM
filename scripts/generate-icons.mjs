import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(root, 'public');

const markSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop stop-color="#3157D5"/>
      <stop offset="1" stop-color="#14213D"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="15" fill="url(#bg)"/>
  <path d="M13.5 23.5h37l-3.4-8.2A4 4 0 0 0 43.4 13H20.6a4 4 0 0 0-3.7 2.3l-3.4 8.2Z" fill="#E9B44C"/>
  <rect x="15" y="25.5" width="34" height="24" rx="4.5" fill="#FFFFFF"/>
  <rect x="21" y="36" width="5.5" height="8" rx="1.6" fill="#3157D5"/>
  <rect x="29.25" y="32" width="5.5" height="12" rx="1.6" fill="#3157D5"/>
  <rect x="37.5" y="27.5" width="5.5" height="16.5" rx="1.6" fill="#3157D5"/>
  <rect x="19" y="44.5" width="26" height="2.6" rx="1.3" fill="#E9B44C"/>
</svg>`;

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop stop-color="#3157D5"/>
      <stop offset="1" stop-color="#14213D"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#bg)"/>
  <path d="M13.5 23.5h37l-3.4-8.2A4 4 0 0 0 43.4 13H20.6a4 4 0 0 0-3.7 2.3l-3.4 8.2Z" fill="#E9B44C"/>
  <rect x="15" y="25.5" width="34" height="24" rx="4.5" fill="#FFFFFF"/>
  <rect x="21" y="36" width="5.5" height="8" rx="1.6" fill="#3157D5"/>
  <rect x="29.25" y="32" width="5.5" height="12" rx="1.6" fill="#3157D5"/>
  <rect x="37.5" y="27.5" width="5.5" height="16.5" rx="1.6" fill="#3157D5"/>
  <rect x="19" y="44.5" width="26" height="2.6" rx="1.3" fill="#E9B44C"/>
</svg>`;

await mkdir(publicDir, { recursive: true });
await writeFile(path.join(publicDir, 'favicon.svg'), faviconSvg, 'utf8');

for (const size of [192, 512, 180]) {
  const name = size === 180 ? 'apple-touch-icon.png' : `pwa-${size}.png`;
  await sharp(Buffer.from(markSvg)).resize(size, size).png().toFile(path.join(publicDir, name));
}

console.log('Icons generated in public/');
