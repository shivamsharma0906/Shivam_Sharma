import { spawn } from 'node:child_process';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

sharp.cache(false);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTFOLIO_ROOT = path.resolve(__dirname, '..');
const PUBLIC_SCREENSHOTS_DIR = path.join(PORTFOLIO_ROOT, 'public', 'screenshots');
const DEFAULT_RAW_DIR = path.resolve(PORTFOLIO_ROOT, '..', '.raw-captures');

const VIEWPORTS = {
  main: { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false, outWidth: 1600, quality: 88 },
  secondary: { width: 1920, height: 1080, deviceScaleFactor: 2, mobile: false, outWidth: 1200, quality: 87 },
  tablet: { width: 1024, height: 768, deviceScaleFactor: 1, mobile: false, outWidth: 1024, quality: 86 },
  mobile: { width: 390, height: 844, deviceScaleFactor: 2, mobile: true, outWidth: 780, quality: 88 },
};

const MAX_TARGET_BYTES = 300 * 1024;

function parseArgs(argv) {
  const args = {
    projects: null,
    rawDir: DEFAULT_RAW_DIR,
    upasthitiUrl: process.env.UPASTHITI_CAPTURE_URL || 'http://127.0.0.1:5199',
    includeTablet: false,
  };
  for (const token of argv) {
    if (token.startsWith('--project=')) {
      args.projects = token.slice('--project='.length).split(',').map((s) => s.trim()).filter(Boolean);
    } else if (token.startsWith('--raw-dir=')) {
      args.rawDir = path.resolve(token.slice('--raw-dir='.length));
    } else if (token.startsWith('--upasthiti-url=')) {
      args.upasthitiUrl = token.slice('--upasthiti-url='.length);
    } else if (token === '--tablet') {
      args.includeTablet = true;
    }
  }
  return args;
}

function findBrowserExecutable() {
  const candidates = [
    process.env.CAPTURE_BROWSER_PATH,
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium-1223', 'chrome-win64', 'chrome.exe'),
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright', 'chromium_headless_shell-1223', 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('No Chromium/Chrome executable found. Set CAPTURE_BROWSER_PATH or install Playwright Chromium.');
}

async function isReachable(url, timeoutMs = 3500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    return res.ok || res.status < 500;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

class CdpSession {
  constructor(browserPath, port = 9333) {
    this.browserPath = browserPath;
    this.port = port;
    this.proc = null;
    this.ws = null;
    this.seq = 1;
    this.pending = new Map();
    this.userDataDir = null;
  }

  async launch() {
    this.userDataDir = fs.mkdtempSync(path.join(process.env.TEMP || '.', 'portfolio-capture-'));
    this.proc = spawn(
      this.browserPath,
      [
        `--remote-debugging-port=${this.port}`,
        `--user-data-dir=${this.userDataDir}`,
        '--headless=new',
        '--hide-scrollbars',
        '--no-first-run',
        '--no-default-browser-check',
        'about:blank',
      ],
      { stdio: 'ignore' }
    );

    let wsUrl = null;
    for (let i = 0; i < 60; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${this.port}/json/list`);
        const pages = await res.json();
        const page = pages.find((p) => p.type === 'page') || pages[0];
        if (page?.webSocketDebuggerUrl) {
          wsUrl = page.webSocketDebuggerUrl;
          break;
        }
      } catch {}
      await delay(200);
    }
    if (!wsUrl) throw new Error('Timed out waiting for headless Chromium CDP endpoint.');

    this.ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });

    this.ws.addEventListener('message', (event) => {
      const msg = JSON.parse(event.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });

    await this.send('Page.enable');
    await this.send('Runtime.enable');
    await this.send('DOM.enable');
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.seq++;
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async eval(expression) {
    const { result, exceptionDetails } = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (exceptionDetails) {
      throw new Error(exceptionDetails.exception?.description || exceptionDetails.text || 'Runtime evaluate error');
    }
    return result?.value;
  }

  async setViewport(spec) {
    await this.send('Emulation.setDeviceMetricsOverride', {
      width: spec.width,
      height: spec.height,
      deviceScaleFactor: spec.deviceScaleFactor,
      mobile: spec.mobile,
    });
    await this.send('Emulation.setTouchEmulationEnabled', { enabled: Boolean(spec.mobile) });
  }

  async navigateAndReady(url, options = {}) {
    const minTextLen = options.minTextLen ?? 60;
    const waitMs = options.waitMs ?? 12000;
    await this.send('Page.navigate', { url });
    await this.waitForReady(minTextLen, waitMs);
  }

  async waitForReady(minTextLen = 60, maxWaitMs = 12000) {
    const started = Date.now();
    while (Date.now() - started < maxWaitMs) {
      const ready = await this.eval(`(async () => {
        if (document.readyState !== 'complete') return false;
        try { await document.fonts.ready; } catch {}
        const text = (document.body?.innerText || '').trim();
        if (text.length < ${minTextLen}) return false;
        const spinners = Array.from(document.querySelectorAll('[class*="preloader"], [class*="Preloader"], [class*="loading-screen"], [data-loading="true"], .animate-spin'));
        const blockingSpinner = spinners.some((el) => {
          const r = el.getBoundingClientRect();
          const st = getComputedStyle(el);
          return r.width > 120 && r.height > 120 && st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0.1;
        });
        if (blockingSpinner) return false;
        const imgs = Array.from(document.querySelectorAll('img')).filter((img) => {
          const r = img.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && r.top < window.innerHeight * 1.5;
        });
        const brokenOrPending = imgs.some((img) => !img.complete);
        return !brokenOrPending;
      })()`);
      if (ready) break;
      await delay(350);
    }
    await delay(700);
  }

  async scrollSweep() {
    await this.eval(`(async () => {
      const total = Math.max(document.body.scrollHeight, document.documentElement.scrollHeight);
      const step = Math.max(420, Math.floor(window.innerHeight * 0.72));
      for (let y = 0; y <= total; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 220));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 450));
    })()`);
  }

  async dismissPopups() {
    await this.eval(`(() => {
      const selectors = [
        'button[aria-label*="close" i]',
        'button[aria-label*="dismiss" i]',
        '[data-dismiss]',
      ];
      for (const sel of selectors) {
        for (const btn of document.querySelectorAll(sel)) {
          const text = (btn.innerText || btn.getAttribute('aria-label') || '').toLowerCase();
          if (text.includes('cookie') || text.includes('close') || text.includes('dismiss')) {
            const rect = btn.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && !btn.closest('header, nav')) {
              try { btn.click(); } catch {}
            }
          }
        }
      }
      if (document.activeElement && document.activeElement !== document.body) {
        try { document.activeElement.blur(); } catch {}
      }
    })()`);
  }

  async capturePng(outPath) {
    const { data } = await this.send('Page.captureScreenshot', {
      format: 'png',
      fromSurface: true,
    });
    await fsp.mkdir(path.dirname(outPath), { recursive: true });
    await fsp.writeFile(outPath, Buffer.from(data, 'base64'));
  }

  async close() {
    try { this.ws?.close(); } catch {}
    try { this.proc?.kill('SIGKILL'); } catch {}
    if (this.userDataDir) {
      await delay(200);
      try { fs.rmSync(this.userDataDir, { recursive: true, force: true }); } catch {}
    }
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function clickButtonByText(cdp, patternList) {
  const clicked = await cdp.eval(`(() => {
    const patterns = ${JSON.stringify(patternList)}.map((p) => p.toLowerCase());
    const els = Array.from(document.querySelectorAll('button, a'));
    for (const pattern of patterns) {
      const target = els.find((el) => {
        const text = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && text.includes(pattern);
      });
      if (target) {
        target.scrollIntoView({ block: 'center', behavior: 'instant' });
        target.click();
        return (target.innerText || '').trim();
      }
    }
    return null;
  })()`);
  return clicked;
}

async function scrollToSection(cdp, spec) {
  await cdp.eval(`(async () => {
    const cfg = ${JSON.stringify(spec)};
    let target = null;
    if (cfg.selector) {
      target = document.querySelector(cfg.selector);
    }
    if (!target && Array.isArray(cfg.headingMatch) && cfg.headingMatch.length > 0) {
      const needles = cfg.headingMatch.map((s) => s.toLowerCase());
      const candidates = Array.from(document.querySelectorAll('section, h1, h2, h3'));
      target = candidates.find((el) => {
        const txt = (el.innerText || '').replace(/\\s+/g, ' ').trim().toLowerCase();
        return needles.some((n) => txt.includes(n));
      });
      if (target && target.closest('section')) {
        target = target.closest('section');
      }
    }
    if (target) {
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - (cfg.offsetTop || 84));
      window.scrollTo(0, y);
    } else if (typeof cfg.scrollRatio === 'number') {
      const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo(0, Math.round(maxY * cfg.scrollRatio));
    } else {
      window.scrollTo(0, 0);
    }
    await new Promise((r) => setTimeout(r, 950));
  })()`);
}

async function optimizeCapture(rawPngPath, destWebpPath, spec) {
  const rawBuffer = await fsp.readFile(rawPngPath);
  const meta = await sharp(rawBuffer).metadata();
  await fsp.mkdir(path.dirname(destWebpPath), { recursive: true });

  let quality = spec.quality;
  let outBuffer = null;
  let outMeta = null;

  for (const q of [quality, 84, 80]) {
    const pipeline = sharp(rawBuffer)
      .resize({ width: spec.outWidth, withoutEnlargement: true })
      .webp({ quality: q, effort: 6 });
    const buf = await pipeline.toBuffer();
    outBuffer = buf;
    outMeta = await sharp(buf).metadata();
    quality = q;
    if (buf.length <= MAX_TARGET_BYTES || q === 80) break;
  }

  await fsp.writeFile(destWebpPath, outBuffer);
  return {
    rawWidth: meta.width,
    rawHeight: meta.height,
    rawBytes: rawBuffer.length,
    width: outMeta.width,
    height: outMeta.height,
    optimizedBytes: outBuffer.length,
    quality,
  };
}

function buildCaptureConfig(args) {
  return [
    {
      id: 'upasthiti',
      name: 'Upasthiti',
      baseUrl: args.upasthitiUrl,
      setup: async (cdp, project) => {
        const up = await isReachable(`${project.baseUrl}/login`);
        if (!up) {
          throw new Error(`Upasthiti local showcase unavailable at ${project.baseUrl}`);
        }
        await cdp.setViewport(VIEWPORTS.main);
        await cdp.navigateAndReady(`${project.baseUrl}/login`, { minTextLen: 60 });
        // Click synthetic student demo user ('Aarav Mukherjee') if quick-demo button exists, otherwise submit synthetic demo credentials
        const clicked = await clickButtonByText(cdp, ['aarav mukherjee', 'student • sem 5']);
        if (!clicked) {
          await cdp.eval(`(() => {
            const emailInput = document.querySelector('input[type="email"], input[name*="email" i]');
            const passInput = document.querySelector('input[type="password"]');
            if (emailInput && passInput) {
              const setVal = (el, val) => {
                const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
                setter.call(el, val);
                el.dispatchEvent(new Event('input', { bubbles: true }));
              };
              setVal(emailInput, 'aarav.mukherjee24@students.ait.example');
              setVal(passInput, 'student123');
            }
          })()`);
          await clickButtonByText(cdp, ['sign in']);
        }
        await delay(2600);
        await cdp.waitForReady(80, 12000);
      },
      screens: [
        {
          id: 'dashboard',
          route: '/student',
          viewportKey: 'main',
          label: 'Student Dashboard',
          waitMs: 12000,
        },
        {
          id: 'attendance',
          route: '/student/attendance',
          viewportKey: 'secondary',
          label: 'Attendance Records & Compliance',
          waitMs: 12000,
        },
        {
          id: 'analytics',
          route: '/student/performance',
          viewportKey: 'secondary',
          label: 'Academic Performance & Analytics',
          waitMs: 12000,
        },
        {
          id: 'ai-assistant',
          route: '/ai',
          viewportKey: 'secondary',
          label: 'Upasthiti AI Workspace',
          waitMs: 12000,
        },
        {
          id: 'mobile',
          route: '/student',
          viewportKey: 'mobile',
          label: 'Mobile Dashboard',
          waitMs: 12000,
        },
      ],
    },
    {
      id: 'juntoz',
      name: 'Juntoz',
      baseUrl: 'https://juntoz-phi.vercel.app',
      screens: [
        {
          id: 'homepage',
          route: '/',
          viewportKey: 'main',
          label: 'Homepage Hero',
          skipScrollSweep: true,
        },
        {
          id: 'services',
          route: '/services',
          viewportKey: 'secondary',
          label: 'Growth Services',
        },
        {
          id: 'portfolio',
          route: '/work',
          viewportKey: 'secondary',
          label: 'Client Work & Showcase',
        },
        {
          id: 'mobile',
          route: '/',
          viewportKey: 'mobile',
          label: 'Mobile Homepage',
          skipScrollSweep: true,
        },
      ],
    },
    {
      id: 'navya',
      name: 'Navya',
      baseUrl: 'https://navya-kohl.vercel.app',
      screens: [
        {
          id: 'homepage',
          route: '/',
          viewportKey: 'main',
          label: 'Homepage Hero & Storefront',
        },
        {
          id: 'products',
          route: '/shop',
          viewportKey: 'secondary',
          label: 'Product Catalog',
        },
        {
          id: 'product-details',
          route: '/product/2',
          viewportKey: 'secondary',
          label: 'Product Detail View',
        },
        {
          id: 'cart',
          route: '/product/2',
          viewportKey: 'secondary',
          label: 'Cart Drawer with Item',
          beforeCapture: async (cdp) => {
            await clickButtonByText(cdp, ['add to cart']);
            await delay(4600);
          },
        },
        {
          id: 'mobile',
          route: '/',
          viewportKey: 'mobile',
          label: 'Mobile Storefront',
        },
      ],
    },
    {
      id: 'liftfit',
      name: 'Lift & Fit',
      baseUrl: 'https://liftandfit.vercel.app',
      screens: [
        {
          id: 'homepage',
          route: '/',
          viewportKey: 'main',
          label: 'Homepage Hero',
          waitMs: 14000,
          skipScrollSweep: true,
        },
        {
          id: 'programs',
          route: '/',
          viewportKey: 'secondary',
          label: 'Training Programs',
          waitMs: 14000,
          scrollTo: {
            selector: '#programs',
            scrollRatio: 0.34,
            offsetTop: 72,
          },
        },
        {
          id: 'membership',
          route: '/',
          viewportKey: 'secondary',
          label: 'Membership Plans',
          waitMs: 14000,
          scrollTo: {
            selector: '#pricing',
            scrollRatio: 0.78,
            offsetTop: 72,
          },
        },
        {
          id: 'mobile',
          route: '/',
          viewportKey: 'mobile',
          label: 'Mobile Homepage',
          waitMs: 14000,
          skipScrollSweep: true,
        },
      ],
    },
  ];
}

async function run() {
  const args = parseArgs(process.argv.slice(2));
  const browserPath = findBrowserExecutable();
  const configs = buildCaptureConfig(args).filter((p) => !args.projects || args.projects.includes(p.id));
  if (configs.length === 0) {
    console.error('No matching projects for filter:', args.projects);
    process.exit(1);
  }

  console.log(`Browser: ${browserPath}`);
  console.log(`Raw captures dir (outside public): ${args.rawDir}`);
  console.log(`Optimized WebP output: ${PUBLIC_SCREENSHOTS_DIR}`);

  const manifest = {
    generatedAt: new Date().toISOString(),
    projects: {},
  };

  const cdp = new CdpSession(browserPath);
  await cdp.launch();

  try {
    for (const project of configs) {
      console.log(`\n=== Capturing ${project.name} (${project.baseUrl}) ===`);
      manifest.projects[project.id] = { baseUrl: project.baseUrl, screens: [], errors: [] };

      try {
        if (project.setup) {
          await project.setup(cdp, project);
        }
      } catch (err) {
        console.error(`[${project.id}] Setup failed: ${err.message}`);
        manifest.projects[project.id].errors.push({ stage: 'setup', message: err.message });
        continue;
      }

      for (const screen of project.screens) {
        const vp = VIEWPORTS[screen.viewportKey];
        const targetUrl = `${project.baseUrl}${screen.route}`;
        const rawPngPath = path.join(args.rawDir, project.id, `${screen.id}.png`);
        const destWebpPath = path.join(PUBLIC_SCREENSHOTS_DIR, project.id, `${screen.id}.webp`);

        try {
          await cdp.setViewport(vp);
          await cdp.navigateAndReady(targetUrl, { minTextLen: 60, waitMs: screen.waitMs || 12000 });
          if (!screen.skipScrollSweep) {
            await cdp.scrollSweep();
          }
          if (screen.beforeCapture) {
            await screen.beforeCapture(cdp, project);
          }
          if (screen.scrollTo) {
            await scrollToSection(cdp, screen.scrollTo);
          }
          await delay(650);

          const hasErrorText = await cdp.eval(`(() => {
            const t = (document.body?.innerText || '').toUpperCase();
            return t.includes('SOMETHING WENT WRONG') || t.includes('404 NOT_FOUND');
          })()`);
          if (hasErrorText) {
            throw new Error('Detected error boundary or 404 screen during verification');
          }

          await cdp.capturePng(rawPngPath);
          const stats = await optimizeCapture(rawPngPath, destWebpPath, vp);

          const entry = {
            id: screen.id,
            label: screen.label,
            viewport: `${vp.width}x${vp.height}@${vp.deviceScaleFactor}x`,
            url: targetUrl,
            rawPath: rawPngPath,
            webpPath: `/screenshots/${project.id}/${screen.id}.webp`,
            ...stats,
          };
          manifest.projects[project.id].screens.push(entry);
          console.log(
            `  [OK] ${project.id}/${screen.id}.webp — ${stats.width}x${stats.height} ` +
            `(${(stats.rawBytes / 1024).toFixed(1)}KB PNG -> ${(stats.optimizedBytes / 1024).toFixed(1)}KB WebP, Q=${stats.quality})`
          );

          if (args.includeTablet && screen.viewportKey === 'main') {
            const tabletRawPath = path.join(args.rawDir, '_tablet', `${project.id}-${screen.id}.png`);
            await cdp.setViewport(VIEWPORTS.tablet);
            await cdp.navigateAndReady(targetUrl, { minTextLen: 60, waitMs: screen.waitMs || 12000 });
            await delay(500);
            await cdp.capturePng(tabletRawPath);
            console.log(`  [QA] tablet capture saved -> ${tabletRawPath}`);
          }
        } catch (err) {
          console.error(`  [ERR] ${project.id}/${screen.id}: ${err.message}`);
          manifest.projects[project.id].errors.push({ screen: screen.id, message: err.message });
        }
      }
    }
  } finally {
    await cdp.close();
  }

  await fsp.mkdir(args.rawDir, { recursive: true });
  const manifestPath = path.join(args.rawDir, 'capture-manifest.json');
  await fsp.writeFile(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`\nCapture manifest saved -> ${manifestPath}`);
}

run().catch((err) => {
  console.error('Fatal capture error:', err);
  process.exit(1);
});
