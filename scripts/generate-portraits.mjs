import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const repoRoot = path.resolve(__dirname, '..')
const sourcePng = path.resolve(repoRoot, '..', 'source-assets-backup', 'my-image.png')
const outDir = path.join(repoRoot, 'public', 'portraits')

await fs.mkdir(outDir, { recursive: true })

// 1. Load source RGBA without touching original file
const { data: srcRaw, info } = await sharp(sourcePng)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true })

const W = info.width // 1199
const H = info.height // 1312
const clean = Buffer.from(srcRaw)

// 2. Remove faint alpha dust & color-decontaminate dark edge halos
// Step 2a: suppress near-zero alpha noise (< 10)
for (let i = 0; i < W * H; i++) {
  const o = i * 4
  if (clean[o + 3] < 10) {
    clean[o] = 0
    clean[o + 1] = 0
    clean[o + 2] = 0
    clean[o + 3] = 0
  }
}

// Step 2b: decontaminate and tighten faint dark fringe around semi-transparent perimeter pixels
const decontaminated = Buffer.from(clean)
for (let y = 1; y < H - 1; y++) {
  for (let x = 1; x < W - 1; x++) {
    const o = (y * W + x) * 4
    const a = clean[o + 3]
    if (a > 0 && a < 235) {
      const lum = 0.299 * clean[o] + 0.587 * clean[o + 1] + 0.114 * clean[o + 2]
      let sumR = 0
      let sumG = 0
      let sumB = 0
      let weightSum = 0
      for (let dy = -3; dy <= 3; dy++) {
        const ny = y + dy
        if (ny < 0 || ny >= H) continue
        for (let dx = -3; dx <= 3; dx++) {
          const nx = x + dx
          if (nx < 0 || nx >= W) continue
          const no = (ny * W + nx) * 4
          const na = clean[no + 3]
          if (na >= 235) {
            const w = na / 255
            sumR += clean[no] * w
            sumG += clean[no + 1] * w
            sumB += clean[no + 2] * w
            weightSum += w
          }
        }
      }
      if (weightSum > 0) {
        const nr = Math.round(sumR / weightSum)
        const ng = Math.round(sumG / weightSum)
        const nb = Math.round(sumB / weightSum)
        const interiorLum = 0.299 * nr + 0.587 * ng + 0.114 * nb
        const blend = Math.min(1, (1 - a / 235) * 1.15)
        decontaminated[o] = Math.round(clean[o] * (1 - blend) + nr * blend)
        decontaminated[o + 1] = Math.round(clean[o + 1] * (1 - blend) + ng * blend)
        decontaminated[o + 2] = Math.round(clean[o + 2] * (1 - blend) + nb * blend)
        // Gently soften residual dark edge halo where interior is light shirt/skin
        if (interiorLum > 120 && lum < 55 && a < 185) {
          decontaminated[o + 3] = Math.round(a * (a / 235))
        }
      }
    }
  }
}

// 3. Extract symmetrical framing covering head, shoulders & crossed arms cleanly (bbox x=150..1083, y=10..1311)
// Crop rectangle: x=104, width=1026, y=0, height=1312 -> ~0.782 portrait aspect
const cropLeft = 104
const cropTop = 0
const cropWidth = 1026
const cropHeight = H

const basePipeline = sharp(decontaminated, {
  raw: { width: W, height: H, channels: 4 },
})
  .extract({ left: cropLeft, top: cropTop, width: cropWidth, height: cropHeight })
  .sharpen({ sigma: 0.75, m1: 0.4, m2: 0.8 })

async function exportStateA(targetW, targetH, stem) {
  const resized = await basePipeline
    .clone()
    .resize(targetW, targetH, { kernel: 'lanczos3' })
    .modulate({ saturation: 1.03, brightness: 1.01 })
    .toBuffer({ resolveWithObject: true })

  await sharp(resized.data, { raw: resized.info })
    .webp({ quality: 85, alphaQuality: 92, effort: 6 })
    .toFile(path.join(outDir, `${stem}.webp`))

  await sharp(resized.data, { raw: resized.info })
    .avif({ quality: 68, effort: 6 })
    .toFile(path.join(outDir, `${stem}.avif`))

  return resized
}

// State B: MONS Crimson & Deep Charcoal Duotone with preserved micro-detail & subtle tech scan/contour texture
async function exportStateB(stateAResized, stem) {
  const { data: buf, info: inf } = await sharp(stateAResized.data, { raw: stateAResized.info })
    .raw()
    .toBuffer({ resolveWithObject: true })

  const w = inf.width
  const h = inf.height

  // Precompute luminance buffer for local high-pass detail enhancement
  const lumArr = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const o = i * 4
    lumArr[i] = (0.299 * buf[o] + 0.587 * buf[o + 1] + 0.114 * buf[o + 2]) / 255
  }

  const out = Buffer.alloc(w * h * 4)

  const lerp = (a, b, t) => a + (b - a) * t
  const smoothstep = (e0, e1, x) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)))
    return t * t * (3 - 2 * t)
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = y * w + x
      const o = idx * 4
      const alpha = buf[o + 3]

      if (alpha === 0) {
        out[o] = 0
        out[o + 1] = 0
        out[o + 2] = 0
        out[o + 3] = 0
        continue
      }

      // Local high-frequency detail boost (hair strands, eyes, beard, shirt weave, watch dial)
      let localAvg = lumArr[idx]
      if (x > 1 && x < w - 2 && y > 1 && y < h - 2) {
        localAvg =
          (lumArr[idx - 1] +
            lumArr[idx + 1] +
            lumArr[idx - w] +
            lumArr[idx + w] +
            lumArr[idx - w - 1] +
            lumArr[idx + w + 1]) /
          6
      }
      const detail = (lumArr[idx] - localAvg) * 1.45

      // Contrast S-curve: stronger tonal separation so shirt & skin read as dramatic crimson/obsidian
      let L = lumArr[idx] + detail * 1.15
      L = Math.max(0, Math.min(1, L))
      L = smoothstep(0.08, 0.94, L)
      L = Math.pow(L, 1.18)

      // Subtle diagonal micro-tech grain & fine contour scanline
      const diag = Math.sin((x * 0.72 + y * 0.72) * 0.95) * 0.025
      const contour = Math.abs((L * 10) % 1 - 0.5) < 0.042 ? -0.05 : 0
      const shade = Math.max(0, Math.min(1, L + diag + contour))

      // Cinematic Crimson & Deep Black Duotone Ramp:
      // 0.00 -> #050203 (pure obsidian shadow)
      // 0.42 -> #4A070F (deep blood shadow)
      // 0.78 -> #D92332 (vivid MONS crimson)
      // 1.00 -> #FF7480 (intense fiery highlight without pastel washout)
      let r, g, b
      if (shade < 0.42) {
        const t = shade / 0.42
        r = lerp(5, 74, t)
        g = lerp(2, 7, t)
        b = lerp(3, 15, t)
      } else if (shade < 0.78) {
        const t = (shade - 0.42) / 0.36
        r = lerp(74, 217, t)
        g = lerp(7, 35, t)
        b = lerp(15, 50, t)
      } else {
        const t = (shade - 0.78) / 0.22
        r = lerp(217, 255, t)
        g = lerp(35, 116, t)
        b = lerp(50, 128, t)
      }

      out[o] = Math.max(0, Math.min(255, Math.round(r)))
      out[o + 1] = Math.max(0, Math.min(255, Math.round(g)))
      out[o + 2] = Math.max(0, Math.min(255, Math.round(b)))
      out[o + 3] = alpha // Exact alpha match with State A
    }
  }

  await sharp(out, { raw: { width: w, height: h, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 92, effort: 6 })
    .toFile(path.join(outDir, `${stem}.webp`))
}

const deskA = await exportStateA(864, 1104, 'shivam-portrait-desktop')
await exportStateB(deskA, 'shivam-portrait-desktop-alt')

const mobA = await exportStateA(560, 716, 'shivam-portrait-mobile')
await exportStateB(mobA, 'shivam-portrait-mobile-alt')

const files = await fs.readdir(outDir)
for (const f of files.sort()) {
  const st = await fs.stat(path.join(outDir, f))
  console.log(`${f}: ${(st.size / 1024).toFixed(1)} KB`)
}
