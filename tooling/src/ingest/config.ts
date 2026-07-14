import dotenv from 'dotenv';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

function findProjectRoot(startDir: string): string {
  let current = startDir;
  while (true) {
    if (existsSync(join(current, 'package.json'))) {
      return current;
    }
    const parent = dirname(current);
    if (parent === current) {
      throw new Error(`Could not locate project root from ${startDir}`);
    }
    current = parent;
  }
}

const toolingRoot = findProjectRoot(__dirname);
const repoRoot = resolve(toolingRoot, '..');
const envPath = resolve(toolingRoot, '.env');

function parseBoolRaw(raw: string | undefined, fallback = false): boolean {
  const value = raw?.trim().toLowerCase();
  if (!value) return fallback;
  if (['1', 'true', 'yes', 'y'].includes(value)) return true;
  if (['0', 'false', 'no', 'n'].includes(value)) return false;
  return fallback;
}

function shouldEnvOverride(): boolean {
  if (process.env.ENV_OVERRIDE) {
    return parseBoolRaw(process.env.ENV_OVERRIDE);
  }
  if (!existsSync(envPath)) return false;
  const parsed = dotenv.parse(readFileSync(envPath));
  return parseBoolRaw(parsed.ENV_OVERRIDE);
}

dotenv.config({ path: envPath, override: shouldEnvOverride() });

function parseIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function parseBoolEnv(name: string, fallback = false): boolean {
  return parseBoolRaw(process.env[name], fallback);
}

export interface Config {
  /** CDP endpoint for attaching to an already-running Chrome/Edge session. */
  browserCdpUrl: string;
  /** Where scraped shaders are written. */
  outDir: string;
  /** Shadertoy sort order for the browse/results page. */
  sort: 'popular' | 'newest' | 'love' | 'hot';
  /** How many shaders to scrape in total. */
  limit: number;
  /** Milliseconds to wait between shader fetches (be polite). */
  delayMs: number;
  /** Explicit shader IDs to scrape; when set, browsing is skipped. */
  shaderIds: string[];
  /** Restart this sort type's crawl progress from the beginning. */
  reset: boolean;
  /** Also fetch per-shader comment counts (extra request; can hit rate limits). */
  fetchComments: boolean;
  /** Let the user finish Cloudflare + signin manually in the opened browser window. */
  manualLogin: boolean;
  /** Fetch `/media/shaders/<id>` preview images into each shader folder. */
  fetchThumbnails: boolean;
  /** Capture the Shadertoy canvas when no static thumbnail exists. */
  thumbnailFallback: boolean;
  /** Mirror Shadertoy-hosted texture/audio/video/volume inputs into `_media`. */
  fetchMedia: boolean;
  /** Directory below `outDir` for mirrored media files. */
  mediaDir: string;
  /** Skip single media files larger than this size. 0 disables the check. */
  maxAssetBytes: number;
  /** Manual Cloudflare recovery attempts per current browse/shader operation. */
  challengeMaxRecoveries: number;
  /** HTTP 429 recovery attempts per current browse/shader operation. */
  rateLimitMaxRecoveries: number;
  /** Base delay before retrying after HTTP 429. */
  rateLimitBackoffMs: number;
}

export function loadConfig(): Config {
  const allowedSorts = new Set<Config['sort']>(['popular', 'newest', 'love', 'hot']);
  const sortRaw = (process.env.SHADERTOY_SORT ?? 'love').trim();
  if (!allowedSorts.has(sortRaw as Config['sort'])) {
    throw new Error(
      `Invalid SHADERTOY_SORT="${sortRaw}". Use popular, newest, love, or hot.`,
    );
  }
  const sort = sortRaw as Config['sort'];
  const browserCdpUrl = process.env.BROWSER_CDP_URL ?? 'http://127.0.0.1:9222';

  return {
    browserCdpUrl,
    outDir: process.env.OUT_DIR
      ? resolve(repoRoot, process.env.OUT_DIR)
      : resolve(repoRoot, 'assets', 'shaders'),
    sort,
    limit: parseIntEnv('SCRAPE_LIMIT', 24),
    delayMs: parseIntEnv('DELAY_MS', 1200),
    shaderIds: (process.env.SHADER_IDS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    reset: parseBoolEnv('CRAWL_RESET'),
    // Off by default; Shadertoy's /comment endpoint is Cloudflare-rate-limited.
    // Opt in with FETCH_COMMENTS=true to revisit later.
    fetchComments: parseBoolEnv('FETCH_COMMENTS'),
    manualLogin: parseBoolEnv('MANUAL_LOGIN'),
    fetchThumbnails: parseBoolEnv('FETCH_THUMBNAILS', true),
    thumbnailFallback: parseBoolEnv('THUMBNAIL_FALLBACK_SCREENSHOT', true),
    fetchMedia: parseBoolEnv('FETCH_MEDIA'),
    mediaDir: process.env.MEDIA_DIR ?? '_media',
    maxAssetBytes: parseIntEnv('MAX_ASSET_BYTES', 50 * 1024 * 1024),
    challengeMaxRecoveries: parseIntEnv('CHALLENGE_MAX_RECOVERIES', 3),
    rateLimitMaxRecoveries: parseIntEnv('RATE_LIMIT_MAX_RECOVERIES', 10),
    rateLimitBackoffMs: parseIntEnv('RATE_LIMIT_BACKOFF_MS', 60_000),
  };
}

export const SHADERTOY_BASE = 'https://www.shadertoy.com';
