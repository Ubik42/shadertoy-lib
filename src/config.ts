import dotenv from 'dotenv';
import { existsSync } from 'node:fs';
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

const projectRoot = findProjectRoot(__dirname);
const envPath = resolve(projectRoot, '.env');

dotenv.config({ path: envPath, override: true });

function parseIntEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  if (!raw) return fallback;
  const n = Number.parseInt(raw, 10);
  return Number.isFinite(n) ? n : fallback;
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
}

export function loadConfig(): Config {
  const sort = (process.env.SHADERTOY_SORT ?? 'love') as Config['sort'];
  const browserCdpUrl = process.env.BROWSER_CDP_URL ?? 'http://127.0.0.1:9222';

  return {
    browserCdpUrl,
    outDir: process.env.OUT_DIR
      ? resolve(projectRoot, process.env.OUT_DIR)
      : resolve(projectRoot, 'assets', 'shaders'),
    sort,
    limit: parseIntEnv('SCRAPE_LIMIT', 24),
    delayMs: parseIntEnv('DELAY_MS', 1200),
    shaderIds: (process.env.SHADER_IDS ?? '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
    reset: process.env.CRAWL_RESET === 'true',
    // Off by default — Shadertoy's /comment endpoint is Cloudflare-rate-limited.
    // Opt in with FETCH_COMMENTS=true to revisit later.
    fetchComments: process.env.FETCH_COMMENTS === 'true',
    manualLogin: process.env.MANUAL_LOGIN === 'true',
  };
}

export const SHADERTOY_BASE = 'https://www.shadertoy.com';
