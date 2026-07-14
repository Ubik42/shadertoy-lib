import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { chromium } from 'playwright-core';

interface CatalogFile {
  shaders: CatalogEntry[];
}

interface CatalogEntry {
  id: string;
  folder: string;
  name: string;
  likes: number;
  tags: string[];
}

interface MetaFile {
  description?: string;
  passes?: Array<{ type: string; inputs?: Array<{ type: string; filepath?: string }> }>;
}

interface Sample {
  id: string;
  folder: string;
  name: string;
  reason: string;
}

const args = process.argv.slice(2);
const dataDirArg = args.find((arg) => !arg.startsWith('--'));
const dataDir = resolve(process.cwd(), dataDirArg ?? 'assets/love-top-1000');
const outputDir = resolve(process.cwd(), 'artifacts', 'render-samples');
const port = Number.parseInt(process.env.PREVIEW_PORT ?? '5177', 10);
const chromePath = process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const getArgValue = (name: string): string | undefined => {
  const prefix = `${name}=`;
  const found = args.find((arg) => arg.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
};
const requestedIds = (getArgValue('--ids') ?? '')
  .split(',')
  .map((id) => id.trim())
  .filter(Boolean);
const settleMs = Number.parseInt(getArgValue('--settle-ms') ?? process.env.RENDER_SETTLE_MS ?? '2500', 10);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

function slug(value: string): string {
  return value.replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 90);
}

function textOf(entry: CatalogEntry, meta: MetaFile): string {
  return [
    entry.name,
    meta.description,
    entry.tags.join(' '),
    ...(meta.passes ?? []).map((pass) => pass.type),
    ...(meta.passes ?? []).flatMap((pass) => pass.inputs ?? []).map((input) => input.type),
  ].join(' ').toLowerCase();
}

async function loadMetas(entries: CatalogEntry[]): Promise<Array<{ entry: CatalogEntry; meta: MetaFile; text: string }>> {
  const out = [];
  for (const entry of entries) {
    const metaFile = join(dataDir, entry.folder, 'meta.json');
    if (!existsSync(metaFile)) continue;
    const meta = await readJson<MetaFile>(metaFile);
    out.push({ entry, meta, text: textOf(entry, meta) });
  }
  return out;
}

function onlyPreviewable(items: Awaited<ReturnType<typeof loadMetas>>): Awaited<ReturnType<typeof loadMetas>> {
  const unsupported = new Set(['mic', 'webcam']);
  return items.filter(({ meta }) => {
    const passTypes = new Set((meta.passes ?? []).map((pass) => pass.type));
    const inputTypes = new Set((meta.passes ?? []).flatMap((pass) => pass.inputs ?? []).map((input) => input.type));
    if (!passTypes.has('image')) return false;
    return ![...inputTypes].some((type) => unsupported.has(type));
  });
}

function pickSamples(items: Awaited<ReturnType<typeof loadMetas>>): Sample[] {
  if (requestedIds.length > 0) {
    return requestedIds.map((id) => {
      const found = items.find((item) => item.entry.id === id || item.entry.folder === id);
      if (!found) throw new Error(`Requested shader not found: ${id}`);
      return {
        id: found.entry.id,
        folder: found.entry.folder,
        name: found.entry.name,
        reason: 'requested',
      };
    });
  }

  const previewable = onlyPreviewable(items);
  const picks: Sample[] = [];
  const add = (reason: string, predicate: (item: (typeof previewable)[number]) => boolean) => {
    const found = previewable.find((item) => predicate(item));
    if (found && !picks.some((pick) => pick.id === found.entry.id)) {
      picks.push({
        id: found.entry.id,
        folder: found.entry.folder,
        name: found.entry.name,
        reason,
      });
    }
  };

  add('procedural water / no external input', (item) => /water|sea|ocean|wave/.test(item.text));
  add('raymarching / SDF geometry', (item) => /raymarch|sdf|distance field|primitives/.test(item.text));
  add('multi-pass buffer workflow', (item) => (item.meta.passes ?? []).some((pass) => pass.type === 'buffer'));
  add('local texture/media input', (item) => (item.meta.passes ?? []).some((pass) => (pass.inputs ?? []).some((input) => input.type === 'texture')));
  add('fractal or iterative structure', (item) => /fractal|mandel|julia|menger/.test(item.text));
  add('cloud / atmosphere', (item) => /cloud|atmos|fog|volum/.test(item.text));

  return picks.slice(0, 6);
}

function startVite(): ChildProcess {
  const frontendDir = resolve(process.cwd(), 'frontend');
  const viteBin = join(frontendDir, 'node_modules', 'vite', 'bin', 'vite.js');
  return spawn(process.execPath, [
    viteBin,
    '--config',
    join(frontendDir, 'vite.config.ts'),
    '--host',
    '127.0.0.1',
    '--port',
    String(port),
    '--strictPort',
  ], {
    cwd: process.cwd(),
    env: process.env,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

async function isPreviewServer(url: string): Promise<boolean> {
  try {
    const res = await fetch(url);
    if (!res.ok) return false;
    const html = await res.text();
    return html.includes('Shader 知识库预览') && html.includes('id="stage"');
  } catch {
    return false;
  }
}

async function waitForServer(url: string, timeoutMs = 30_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPreviewServer(url)) return;
    await sleep(500);
  }
  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function readCanvasInfo(page: import('playwright-core').Page): Promise<{ canvas: boolean; width: number; height: number }> {
  return page.evaluate(() => {
    const canvas = document.querySelector('canvas') as HTMLCanvasElement | null;
    if (!canvas) return { canvas: false, width: 0, height: 0 };
    return { canvas: true, width: canvas.width, height: canvas.height };
  });
}

async function main(): Promise<void> {
  const catalog = await readJson<CatalogFile>(join(dataDir, 'index.json'));
  const items = await loadMetas(catalog.shaders);
  const samples = pickSamples(items);
  if (samples.length === 0) throw new Error('No previewable samples found');

  await mkdir(outputDir, { recursive: true });
  const report = [];
  const baseUrl = `http://127.0.0.1:${port}/preview/`;
  let server: ChildProcess | null = null;

  try {
    if (await isPreviewServer(baseUrl)) {
      console.log(`[render] using existing preview server at ${baseUrl}`);
    } else {
      server = startVite();
      server.stdout?.on('data', (chunk) => process.stdout.write(`[vite] ${chunk}`));
      server.stderr?.on('data', (chunk) => process.stderr.write(`[vite] ${chunk}`));
      await waitForServer(baseUrl);
    }

    const browser = await chromium.launch({
      executablePath: chromePath,
      headless: true,
      args: ['--disable-gpu-sandbox', '--allow-file-access-from-files'],
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });

    for (const sample of samples) {
      const url = `${baseUrl}?id=${encodeURIComponent(sample.id)}`;
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 20_000 });
      await page.waitForLoadState('networkidle', { timeout: 5_000 }).catch(() => undefined);
      await page.waitForSelector('canvas', { timeout: 20_000 });
      await page.waitForFunction(
        (id) => (window as typeof window & {
          __shaderPreviewReady?: { id: string; ok: boolean; message: string };
        }).__shaderPreviewReady?.id === id,
        sample.id,
        { timeout: 20_000 },
      ).catch(() => undefined);
      await page.waitForTimeout(settleMs);

      const canvas = await readCanvasInfo(page);
      const file = `${slug(`${sample.id}-${sample.name}`)}.png`;
      const screenshot = await page.locator('#stage').screenshot({ path: join(outputDir, file) });
      report.push({ ...sample, file, canvas, screenshotBytes: screenshot.length, url });
      console.log(`[render] ${sample.id} ${sample.name} -> ${file} bytes=${screenshot.length}`);
    }

    await browser.close();
  } finally {
    if (server) {
      server.kill('SIGTERM');
      await sleep(500);
      if (!server.killed) server.kill('SIGKILL');
    }
  }

  await writeFile(join(outputDir, 'render-report.json'), JSON.stringify({
    generatedAt: new Date().toISOString(),
    dataDir,
    samples: report,
  }, null, 2) + '\n', 'utf8');
  console.log(`[render] wrote ${join(outputDir, 'render-report.json')}`);
}

main().catch((err) => {
  console.error('[render:fatal]', err);
  process.exit(1);
});
