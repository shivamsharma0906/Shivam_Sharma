/* global process */
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTFOLIO_ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(PORTFOLIO_ROOT, 'public');
const BACKUP_DIR = path.resolve(PORTFOLIO_ROOT, '..', 'source-assets-backup');

/* 1. Move unused raw legacy assets safely outside public/ (zero permanent deletion) */
const UNUSED_PUBLIC_FILES = [
  'my-image.png',
  'cafe.webp',
  'avatar-thumb.webp',
  'icons.svg',
  'image.png',
  'image copy.png',
  'image copy 2.png',
  'image copy 3.png',
  'lindedIn.jpeg',
  'lindedIn.webp',
  'logo4.png',
  'logo4.webp',
  'shivam.jpeg',
  'shivam.webp',
  'shivam2.jpeg',
  'shivam2.webp',
  'favicon-64.png',
  'screenshots/ecommerce.webp',
  'screenshots/juntoz.webp',
  'screenshots/juntoz.jpg',
  'screenshots/liftfit.webp',
  'screenshots/liftfit.jpg',
  'screenshots/upasthiti.webp',
  'screenshots/visionos.webp',
  'screenshots/visionos.jpg',
];

async function archiveUnusedAssets() {
  let moved = 0;
  for (const rel of UNUSED_PUBLIC_FILES) {
    const src = path.join(PUBLIC_DIR, rel);
    const dst = path.join(BACKUP_DIR, rel);
    if (fs.existsSync(src)) {
      await fsp.mkdir(path.dirname(dst), { recursive: true });
      await fsp.rename(src, dst);
      moved++;
    }
  }
  console.log(`[assets] Archived ${moved} unreferenced source assets to ${BACKUP_DIR}`);
}

/* 2. Generate Custom SS Monogram SVG & Multi-size Favicons + Web Manifest */
const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect x="2" y="2" width="60" height="60" rx="14" fill="#03050A" stroke="#182235" stroke-width="2"/>
  <path d="M2 16V8C2 4.686 4.686 2 8 2H16" stroke="#00F0FF" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M48 62H56C59.314 62 62 59.314 62 56V48" stroke="#7957FF" stroke-width="3.2" stroke-linecap="round"/>
  <g fill="#F5F7FF">
    <path d="M27.6 22.8c-1.1-1.3-2.9-2-5.1-2-2.9 0-4.9 1.3-4.9 3.2 0 1.8 1.5 2.6 4.7 3.2l2.1.4c4.7.9 7.1 2.7 7.1 6.3 0 4.3-3.6 7.1-9.1 7.1-4.1 0-7.4-1.4-9.5-3.9l2.9-3c1.5 1.9 3.8 2.9 6.6 2.9 3.1 0 5.1-1.2 5.1-3.1 0-1.7-1.3-2.6-4.5-3.2l-2.2-.4c-4.5-.9-7.1-2.8-7.1-6.2 0-4.2 3.5-7 8.8-7 3.6 0 6.5 1.1 8.4 3.1l-3.3 2.6z"/>
    <path fill="#00F0FF" d="M46.6 22.8c-1.1-1.3-2.9-2-5.1-2-2.9 0-4.9 1.3-4.9 3.2 0 1.8 1.5 2.6 4.7 3.2l2.1.4c4.7.9 7.1 2.7 7.1 6.3 0 4.3-3.6 7.1-9.1 7.1-4.1 0-7.4-1.4-9.5-3.9l2.9-3c1.5 1.9 3.8 2.9 6.6 2.9 3.1 0 5.1-1.2 5.1-3.1 0-1.7-1.3-2.6-4.5-3.2l-2.2-.4c-4.5-.9-7.1-2.8-7.1-6.2 0-4.2 3.5-7 8.8-7 3.6 0 6.5 1.1 8.4 3.1l-3.3 2.6z"/>
  </g>
</svg>
`;

/* Build clean multi-size PNG-backed ICO container (valid in all browsers & Windows) */
function createIcoFromPngs(entries) {
  const count = entries.length;
  const headerSize = 6 + count * 16;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type: Icon
  header.writeUInt16LE(count, 4);

  let offset = headerSize;
  const chunks = [header];
  entries.forEach(({ size, buffer }, idx) => {
    const dirOffset = 6 + idx * 16;
    header.writeUInt8(size === 256 ? 0 : size, dirOffset);
    header.writeUInt8(size === 256 ? 0 : size, dirOffset + 1);
    header.writeUInt8(0, dirOffset + 2); // palette
    header.writeUInt8(0, dirOffset + 3); // reserved
    header.writeUInt16LE(1, dirOffset + 4); // color planes
    header.writeUInt16LE(32, dirOffset + 6); // bpp
    header.writeUInt32LE(buffer.length, dirOffset + 8);
    header.writeUInt32LE(offset, dirOffset + 12);
    offset += buffer.length;
    chunks.push(buffer);
  });
  return Buffer.concat(chunks);
}

async function generateFavicons() {
  const svgBuf = Buffer.from(FAVICON_SVG);
  await fsp.writeFile(path.join(PUBLIC_DIR, 'favicon.svg'), FAVICON_SVG);

  const sizes = [
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
  ];

  const icoEntries = [];
  for (const s of sizes) {
    const png = await sharp(svgBuf, { density: 400 }).resize(s.size, s.size).png({ compressionLevel: 9 }).toBuffer();
    await fsp.writeFile(path.join(PUBLIC_DIR, s.name), png);
    if (s.size === 16 || s.size === 32) {
      icoEntries.push({ size: s.size, buffer: png });
    }
    console.log(`[favicon] ${s.name} (${s.size}x${s.size}) -> ${(png.length / 1024).toFixed(1)}KB`);
  }

  const ico = createIcoFromPngs(icoEntries);
  await fsp.writeFile(path.join(PUBLIC_DIR, 'favicon.ico'), ico);
  console.log(`[favicon] favicon.ico (16+32) -> ${(ico.length / 1024).toFixed(1)}KB`);

  const manifest = {
    name: 'Shivam Sharma | AI/ML & Full-Stack Developer',
    short_name: 'Shivam Sharma',
    description: 'Portfolio of Shivam Sharma — AI/ML student at Techno Main Salt Lake & Full-Stack Developer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#03050A',
    theme_color: '#03050A',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  };
  await fsp.writeFile(path.join(PUBLIC_DIR, 'site.webmanifest'), JSON.stringify(manifest, null, 2));
}

/* 3. Generate responsive 480w and 768w WebP project thumbnails for mobile/tablet srcset */
async function generateResponsiveScreenshots() {
  const primaries = [
    'screenshots/upasthiti/dashboard.webp',
    'screenshots/juntoz/homepage.webp',
    'screenshots/navya/homepage.webp',
    'screenshots/liftfit/homepage.webp',
  ];

  for (const rel of primaries) {
    const full = path.join(PUBLIC_DIR, rel);
    if (!fs.existsSync(full)) continue;
    const buf = await fsp.readFile(full);
    const parsed = path.parse(full);
    for (const w of [480, 768]) {
      const outPath = path.join(parsed.dir, `${parsed.name}-${w}w.webp`);
      const outBuf = await sharp(buf).resize({ width: w, withoutEnlargement: true }).webp({ quality: 84, effort: 6 }).toBuffer();
      await fsp.writeFile(outPath, outBuf);
      console.log(`[responsive-img] ${path.relative(PUBLIC_DIR, outPath)} -> ${(outBuf.length / 1024).toFixed(1)}KB`);
    }
  }
}

/* 4. Generate 1200x630 Open Graph Social Image (public/og-image.png) */
async function generateOgImage() {
  const portraitPath = path.join(PUBLIC_DIR, 'portraits', 'shivam-portrait-desktop.webp');
  let portraitLayer = null;

  if (fs.existsSync(portraitPath)) {
    const pBuf = await fsp.readFile(portraitPath);
    // Round rectangle portrait card with dark vignette & cyan corner border
    const roundedMask = Buffer.from(
      `<svg width="340" height="425"><rect x="0" y="0" width="340" height="425" rx="18" fill="#fff"/></svg>`
    );
    portraitLayer = await sharp(pBuf)
      .resize(340, 425, { fit: 'cover', position: 'top' })
      .composite([{ input: roundedMask, blend: 'dest-in' }])
      .png()
      .toBuffer();
  }

  // Background + futuristic typography & wireframe node accents in clean vector SVG
  const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <radialGradient id="cyanGlow" cx="20%" cy="25%" r="55%">
        <stop offset="0%" stop-color="#00F0FF" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#03050A" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="violetGlow" cx="82%" cy="75%" r="55%">
        <stop offset="0%" stop-color="#7957FF" stop-opacity="0.22"/>
        <stop offset="100%" stop-color="#03050A" stop-opacity="0"/>
      </radialGradient>
      <pattern id="grid" width="44" height="44" patternUnits="userSpaceOnUse">
        <circle cx="1" cy="1" r="1" fill="#ffffff" fill-opacity="0.06"/>
      </pattern>
    </defs>

    <rect width="1200" height="630" fill="#03050A"/>
    <rect width="1200" height="630" fill="url(#grid)"/>
    <rect width="1200" height="630" fill="url(#cyanGlow)"/>
    <rect width="1200" height="630" fill="url(#violetGlow)"/>

    <!-- Subtle wireframe globe ring right -->
    <g opacity="0.24" stroke="#00F0FF" fill="none">
      <circle cx="965" cy="315" r="245" stroke-width="1.2"/>
      <ellipse cx="965" cy="315" rx="245" ry="96" stroke-width="1" transform="rotate(-14 965 315)"/>
      <ellipse cx="965" cy="315" rx="110" ry="245" stroke-width="1" transform="rotate(18 965 315)"/>
    </g>

    <!-- Portrait frame outline -->
    <rect x="786" y="100" width="348" height="433" rx="20" fill="#0A0C16" stroke="#00F0FF" stroke-opacity="0.4" stroke-width="1.5"/>

    <!-- Top brand pill -->
    <rect x="68" y="88" width="290" height="36" rx="18" fill="#0A0C16" stroke="#00F0FF" stroke-opacity="0.35"/>
    <circle cx="90" cy="106" r="5" fill="#00F5A0"/>
    <text x="106" y="111" fill="#B4B9CC" font-family="Consolas, 'Courier New', monospace" font-size="14" letter-spacing="0.5">OPEN TO INTERNSHIPS · KOLKATA</text>

    <!-- Main Name -->
    <text x="68" y="232" fill="#F5F7FF" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="84" letter-spacing="-2">Shivam</text>
    <text x="68" y="324" fill="none" stroke="#00F0FF" stroke-width="2.4" font-family="'Segoe UI', Arial, sans-serif" font-weight="800" font-size="84" letter-spacing="-2">Sharma.</text>

    <!-- Title & Subtitle -->
    <text x="70" y="388" fill="#00F0FF" font-family="'Segoe UI', Arial, sans-serif" font-weight="700" font-size="28">AI/ML &amp; Full-Stack Developer</text>
    <text x="70" y="430" fill="#B4B9CC" font-family="'Segoe UI', Arial, sans-serif" font-size="20">B.Tech CSE (AI &amp; ML) · AWS AI &amp; ML Scholar 2026</text>

    <!-- Bottom domain & SS badge -->
    <line x1="70" y1="486" x2="710" y2="486" stroke="#ffffff" stroke-opacity="0.1"/>
    <text x="70" y="532" fill="#F5F7FF" font-family="Consolas, 'Courier New', monospace" font-weight="700" font-size="22">www.shivambuilds.tech</text>
    <text x="410" y="532" fill="#7957FF" font-family="Consolas, 'Courier New', monospace" font-size="16">React · TypeScript · FastAPI · ML</text>
  </svg>`;

  const layers = [];
  if (portraitLayer) {
    layers.push({ input: portraitLayer, left: 790, top: 104 });
  }

  const outPath = path.join(PUBLIC_DIR, 'og-image.png');
  const ogBuf = await sharp(Buffer.from(bgSvg))
    .composite(layers)
    .png({ compressionLevel: 9, palette: true, quality: 92 })
    .toBuffer();
  await fsp.writeFile(outPath, ogBuf);
  console.log(`[og-image] og-image.png (1200x630) -> ${(ogBuf.length / 1024).toFixed(1)}KB`);
}

await archiveUnusedAssets();
await generateFavicons();
await generateResponsiveScreenshots();
await generateOgImage();
