import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import type { Page } from 'playwright-core';
import { SHADERTOY_BASE } from './config.js';
import type { CatalogEntry } from './catalog.js';
import type { Shader, ShaderInput } from './types.js';
import { ChallengeDetectedError, detectChallengePage } from './shadertoy.js';

export interface AssetConfig {
  thumbnails: boolean;
  thumbnailFallback: boolean;
  media: boolean;
  mediaDir: string;
  maxBytes: number;
}

interface BinaryFetchResult {
  ok: boolean;
  status: number;
  contentType: string;
  bytesBase64?: string;
  error?: string;
}

export interface SavedAsset {
  source: string;
  type: string;
  file?: string;
  files?: string[];
  status: 'saved' | 'exists' | 'skipped' | 'failed';
  error?: string;
}

interface MediaMapFile {
  updatedAt: string;
  assets: Record<string, string | string[]>;
}

const DOWNLOADABLE_INPUT_TYPES = new Set(['texture', 'cubemap', 'video', 'music', 'volume']);
const BINARY_FETCH_TIMEOUT_MS = 30_000;

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function normalizeSource(source: string): string {
  if (source.startsWith('/media/a//media/')) {
    return source.replace('/media/a//media/', '/media/');
  }
  return source;
}

function isShadertoyHosted(source: string): boolean {
  const normalized = normalizeSource(source);
  if (normalized.startsWith('/media/')) return true;
  if (normalized.startsWith('/presets/')) return true;
  try {
    const url = new URL(normalized);
    return url.origin === SHADERTOY_BASE && (
      url.pathname.startsWith('/media/') ||
      url.pathname.startsWith('/presets/')
    );
  } catch {
    return false;
  }
}

function toAbsoluteUrl(source: string): string {
  const normalized = normalizeSource(source);
  if (/^https?:\/\//i.test(normalized)) return normalized;
  return `${SHADERTOY_BASE}${normalized.startsWith('/') ? normalized : `/${normalized}`}`;
}

function sourcePath(source: string): string {
  const url = new URL(toAbsoluteUrl(source));
  return decodeURIComponent(url.pathname).replace(/^\/+/, '');
}

function localMediaFile(mediaDir: string, source: string): string {
  return join(mediaDir, sourcePath(source)).replace(/\\/g, '/');
}

function contentTypeExt(contentType: string, fallback: string): string {
  if (/image\/jpeg/i.test(contentType)) return '.jpg';
  if (/image\/png/i.test(contentType)) return '.png';
  if (/image\/webp/i.test(contentType)) return '.webp';
  if (/video\/webm/i.test(contentType)) return '.webm';
  if (/audio\/mpeg/i.test(contentType)) return '.mp3';
  if (/octet-stream/i.test(contentType)) return '.bin';
  return fallback;
}

function cubemapSources(source: string): string[] {
  const extMatch = source.match(/\.[^./?#]+(?=$|[?#])/);
  if (!extMatch) return [source];
  const ext = extMatch[0];
  const base = source.slice(0, source.length - ext.length);
  return [source, ...[1, 2, 3, 4, 5].map((n) => `${base}_${n}${ext}`)];
}

async function fetchBinary(
  page: Page,
  source: string,
  maxBytes: number,
): Promise<BinaryFetchResult> {
  const url = toAbsoluteUrl(source);
  return page.evaluate(
    async ({ url, maxBytes, timeoutMs }) => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch(url, { signal: controller.signal });
        const length = Number(res.headers.get('content-length') || 0);
        if (!res.ok) {
          return {
            ok: false,
            status: res.status,
            contentType: res.headers.get('content-type') || '',
            error: `HTTP ${res.status}`,
          };
        }
        if (maxBytes > 0 && length > maxBytes) {
          return {
            ok: false,
            status: res.status,
            contentType: res.headers.get('content-type') || '',
            error: `asset is ${length} bytes, larger than max ${maxBytes}`,
          };
        }

        const buffer = await res.arrayBuffer();
        if (maxBytes > 0 && buffer.byteLength > maxBytes) {
          return {
            ok: false,
            status: res.status,
            contentType: res.headers.get('content-type') || '',
            error: `asset is ${buffer.byteLength} bytes, larger than max ${maxBytes}`,
          };
        }

        const bytes = new Uint8Array(buffer);
        let binary = '';
        const chunk = 0x8000;
        for (let i = 0; i < bytes.length; i += chunk) {
          binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
        }

        return {
          ok: true,
          status: res.status,
          contentType: res.headers.get('content-type') || '',
          bytesBase64: btoa(binary),
        };
      } catch (err) {
        return {
          ok: false,
          status: 0,
          contentType: '',
          error: String(err),
        };
      } finally {
        clearTimeout(timer);
      }
    },
    { url, maxBytes, timeoutMs: BINARY_FETCH_TIMEOUT_MS },
  );
}

async function saveBinary(
  page: Page,
  outDir: string,
  relativeFile: string,
  source: string,
  maxBytes: number,
): Promise<SavedAsset> {
  const target = join(outDir, relativeFile);
  if (existsSync(target)) {
    return { source, type: 'media', file: relativeFile, status: 'exists' };
  }

  const result = await fetchBinary(page, source, maxBytes);
  if (result.status === 403 || result.status === 429) {
    throw new ChallengeDetectedError(`[asset] ${source}: HTTP ${result.status}`);
  }
  if (!result.ok || !result.bytesBase64) {
    return {
      source,
      type: 'media',
      file: relativeFile,
      status: 'failed',
      error: result.error ?? `HTTP ${result.status}`,
    };
  }

  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, Buffer.from(result.bytesBase64, 'base64'));
  return { source, type: 'media', file: relativeFile, status: 'saved' };
}

async function loadMediaMap(outDir: string): Promise<MediaMapFile> {
  try {
    return JSON.parse(await readFile(join(outDir, 'media-map.json'), 'utf8')) as MediaMapFile;
  } catch {
    return { updatedAt: '', assets: {} };
  }
}

async function saveMediaMap(outDir: string, map: MediaMapFile): Promise<void> {
  map.updatedAt = new Date().toISOString();
  await writeFile(join(outDir, 'media-map.json'), JSON.stringify(map, null, 2), 'utf8');
}

function collectInputs(shader: Shader): ShaderInput[] {
  return shader.renderpass.flatMap((pass) => pass.inputs ?? []);
}

export async function downloadThumbnail(
  page: Page,
  outDir: string,
  entry: CatalogEntry,
  maxBytes: number,
  fallbackScreenshot: boolean,
): Promise<string | undefined> {
  const existingJpg = join(outDir, entry.folder, 'thumbnail.jpg');
  const existingPng = join(outDir, entry.folder, 'thumbnail.png');
  if (existsSync(existingJpg)) return 'thumbnail.jpg';
  if (existsSync(existingPng)) return 'thumbnail.png';

  const candidates = [
    `/media/shaders/${entry.id}.jpg`,
    `/media/shaders/${entry.id}.png`,
  ];

  for (const source of candidates) {
    const result = await fetchBinary(page, source, maxBytes);
    if (result.status === 403 || result.status === 429) {
      throw new ChallengeDetectedError(`[thumbnail] ${entry.id}: HTTP ${result.status}`);
    }
    if (!result.ok || !result.bytesBase64) continue;

    const ext = contentTypeExt(result.contentType, source.endsWith('.png') ? '.png' : '.jpg');
    const relativeFile = `thumbnail${ext}`;
    await writeFile(
      join(outDir, entry.folder, relativeFile),
      Buffer.from(result.bytesBase64, 'base64'),
    );
    return relativeFile;
  }

  if (!fallbackScreenshot) return undefined;

  try {
    await page.goto(`${SHADERTOY_BASE}/view/${entry.id}`, { waitUntil: 'domcontentloaded' });
    const challenge = await detectChallengePage(page);
    if (challenge) {
      throw new ChallengeDetectedError(`[thumbnail] ${entry.id}: ${challenge}`);
    }
    const canvas = page.locator('canvas#demogl');
    await canvas.waitFor({ timeout: 15_000 });
    await page.waitForTimeout(3000);
    await canvas.screenshot({ path: join(outDir, entry.folder, 'thumbnail.png') });
    return 'thumbnail.png';
  } catch (err) {
    if (err instanceof ChallengeDetectedError) throw err;
    console.warn(
      `[thumbnail] ${entry.id}: fallback screenshot failed: ${
        err instanceof Error ? err.message.split('\n')[0] : err
      }`,
    );
    return undefined;
  }
}

export async function mirrorShaderMedia(
  page: Page,
  outDir: string,
  shader: Shader,
  cfg: AssetConfig,
): Promise<SavedAsset[]> {
  if (!cfg.media) return [];

  const mediaMap = await loadMediaMap(outDir);
  const saved: SavedAsset[] = [];
  const inputs = collectInputs(shader).filter((input) => {
    return input.filepath &&
      DOWNLOADABLE_INPUT_TYPES.has(input.type) &&
      isShadertoyHosted(input.filepath);
  });

  for (const input of inputs) {
    const source = normalizeSource(input.filepath!);
    const sources = input.type === 'cubemap' ? cubemapSources(source) : [source];
    const files: string[] = [];

    for (const cubemapSource of unique(sources)) {
      const relativeFile = localMediaFile(cfg.mediaDir, cubemapSource);
      const result = await saveBinary(page, outDir, relativeFile, cubemapSource, cfg.maxBytes);
      saved.push({ ...result, type: input.type });
      if (result.status === 'saved' || result.status === 'exists') {
        files.push(relativeFile);
      }
    }

    if (files.length === 1) {
      mediaMap.assets[source] = files[0];
    } else if (files.length > 1) {
      mediaMap.assets[source] = files;
    }
  }

  await saveMediaMap(outDir, mediaMap);
  return saved;
}

export async function enrichShaderAssets(
  page: Page,
  outDir: string,
  entry: CatalogEntry,
  shader: Shader,
  cfg: AssetConfig,
): Promise<CatalogEntry> {
  const metaFile = join(outDir, entry.folder, 'meta.json');
  const meta = JSON.parse(await readFile(metaFile, 'utf8'));
  let nextEntry = entry;

  if (cfg.thumbnails) {
    const thumbnail = await downloadThumbnail(
      page,
      outDir,
      entry,
      cfg.maxBytes,
      cfg.thumbnailFallback,
    );
    if (thumbnail) {
      meta.thumbnail = thumbnail;
      nextEntry = { ...nextEntry, thumbnail };
    }
  }

  const assets = await mirrorShaderMedia(page, outDir, shader, cfg);
  if (assets.length > 0) {
    meta.assets = assets;
    meta.mediaMapFile = '../media-map.json';
  }

  await writeFile(metaFile, JSON.stringify(meta, null, 2), 'utf8');
  return nextEntry;
}
