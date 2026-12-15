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

/* 2. Restore avatar-thumb.webp & generate photo-based favicons + Web Manifest */
const AVATAR_SRC = path.join(BACKUP_DIR, 'avatar-thumb.webp');
const AVATAR_PUBLIC = path.join(PUBLIC_DIR, 'avatar-thumb.webp');

async function restoreAvatarThumb() {
  const srcPath = fs.existsSync(AVATAR_SRC) ? AVATAR_SRC : AVATAR_PUBLIC;
  if (fs.existsSync(AVATAR_SRC)) {
    await fsp.copyFile(AVATAR_SRC, AVATAR_PUBLIC);
    const stat = await fsp.stat(AVATAR_PUBLIC);
    console.log(`[avatar] Restored avatar-thumb.webp -> ${(stat.size / 1024).toFixed(1)}KB`);
  }
  if (fs.existsSync(srcPath)) {
    const thumb68Path = path.join(PUBLIC_DIR, 'avatar-thumb-68.webp');
    const buf68 = await sharp(srcPath).resize(68, 68, { fit: 'cover', position: 'top' }).webp({ quality: 84, effort: 6 }).toBuffer();
    await fsp.writeFile(thumb68Path, buf68);
    console.log(`[avatar] avatar-thumb-68.webp (68x68) -> ${(buf68.length / 1024).toFixed(1)}KB`);
  }
}

async function renderAvatarFaviconPng(size) {
  const srcPath = fs.existsSync(AVATAR_PUBLIC) ? AVATAR_PUBLIC : AVATAR_SRC;
  const rx = Math.round(size * 0.22);
  const strokeW = Math.max(1.2, +(size * 0.045).toFixed(2));
  const inset = +(strokeW / 2).toFixed(2);
  const inner = +(size - strokeW).toFixed(2);
  const cornerLen = Math.round(size * 0.24);

  const backdropSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <defs>
        <radialGradient id="g" cx="50%" cy="35%" r="65%">
          <stop offset="0%" stop-color="#0C2236"/>
          <stop offset="100%" stop-color="#050811"/>
        </radialGradient>
      </defs>
      <rect x="${inset}" y="${inset}" width="${inner}" height="${inner}" rx="${rx}" fill="url(#g)"/>
    </svg>`
  );

  const maskSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
      <rect x="${inset}" y="${inset}" width="${inner}" height="${inner}" rx="${rx}" fill="#fff"/>
    </svg>`
  );

  const frameSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none">
      <rect x="${inset}" y="${inset}" width="${inner}" height="${inner}" rx="${rx}" stroke="#00F0FF" stroke-opacity="0.45" stroke-width="${strokeW}"/>
      <path d="M${inset} ${cornerLen}V${rx + inset}A${rx} ${rx} 0 0 1 ${rx + inset} ${inset}H${cornerLen}" stroke="#00F0FF" stroke-width="${strokeW * 1.15}" stroke-linecap="round"/>
      <path d="M${size - cornerLen} ${size - inset}H${size - rx - inset}A${rx} ${rx} 0 0 0 ${size - inset} ${size - rx - inset}V${size - cornerLen}" stroke="#7957FF" stroke-width="${strokeW * 1.15}" stroke-linecap="round"/>
    </svg>`
  );

  const portraitBuf = await sharp(srcPath)
    .extract({ left: 22, top: 0, width: 116, height: 116 })
    .resize(size, size, { fit: 'cover', position: 'top' })
    .png()
    .toBuffer();

  return sharp(backdropSvg)
    .composite([
      { input: portraitBuf, blend: 'over' },
      { input: maskSvg, blend: 'dest-in' },
      { input: frameSvg, blend: 'over' },
    ])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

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
  const sizes = [
    { name: 'favicon-16x16.png', size: 16 },
    { name: 'favicon-32x32.png', size: 32 },
    { name: 'apple-touch-icon.png', size: 180 },
    { name: 'android-chrome-192x192.png', size: 192 },
    { name: 'android-chrome-512x512.png', size: 512 },
  ];

  const icoEntries = [];
  let svgIconBase64 = '';
  for (const s of sizes) {
    const png = await renderAvatarFaviconPng(s.size);
    await fsp.writeFile(path.join(PUBLIC_DIR, s.name), png);
    if (s.size === 16 || s.size === 32) {
      icoEntries.push({ size: s.size, buffer: png });
    }
    if (s.size === 192) {
      svgIconBase64 = png.toString('base64');
    }
    console.log(`[favicon] ${s.name} (${s.size}x${s.size}) -> ${(png.length / 1024).toFixed(1)}KB`);
  }

  const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <image href="data:image/png;base64,${svgIconBase64}" width="192" height="192"/>
</svg>
`;
  await fsp.writeFile(path.join(PUBLIC_DIR, 'favicon.svg'), faviconSvg);

  const ico = createIcoFromPngs(icoEntries);
  await fsp.writeFile(path.join(PUBLIC_DIR, 'favicon.ico'), ico);
  console.log(`[favicon] favicon.ico (16+32) -> ${(ico.length / 1024).toFixed(1)}KB`);

  const manifest = {
    name: 'Shivam Builds | Shivam Sharma – AI/ML & Full-Stack Developer',
    short_name: 'Shivam Builds',
    description: 'Explore Shivam Builds, the portfolio of Shivam Sharma, an AI/ML and full-stack developer from Kolkata, India.',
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
    <rect x="68" y="88" width="332" height="36" rx="18" fill="#0A0C16" stroke="#00F0FF" stroke-opacity="0.35"/>
    <circle cx="90" cy="106" r="5" fill="#00F5A0"/>
    <text x="106" y="111" fill="#B4B9CC" font-family="Consolas, 'Courier New', monospace" font-size="14" font-weight="700" letter-spacing="0.6">SHIVAM BUILDS · KOLKATA, INDIA</text>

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
await restoreAvatarThumb();
await generateFavicons();
await generateResponsiveScreenshots();
await generateOgImage();
