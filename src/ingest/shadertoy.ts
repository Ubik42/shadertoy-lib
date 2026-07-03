import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'playwright-core';
import { SHADERTOY_BASE } from './config.js';
import type { Shader, ShaderRenderPass } from './types.js';
import type { CatalogEntry } from './catalog.js';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BROWSER_FETCH_TIMEOUT_MS = 30_000;
export type SessionProbeResult = 'usable' | 'challenge' | 'unavailable';

export class ChallengeDetectedError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ChallengeDetectedError';
  }
}

export function isChallengeDetectedError(err: unknown): err is ChallengeDetectedError {
  return err instanceof ChallengeDetectedError;
}

export async function detectChallengePage(page: Page): Promise<string | null> {
  const url = page.url();
  const title = await page.title().catch(() => '');
  const body = await page
    .locator('body')
    .innerText({ timeout: 2000 })
    .catch(() => '');
  const haystack = `${url}\n${title}\n${body}`;
  if (/cloudflare|checking your browser|just a moment|attention required|verify you are human/i.test(haystack)) {
    return `title="${title}" url=${url}`;
  }
  return null;
}

export async function waitForManualClearance(
  page: Page,
  reason: string,
  timeoutMs = 10 * 60_000,
  isUsable: () => Promise<boolean> = () => isSignedIn(page),
): Promise<void> {
  console.log(`[challenge] ${reason}`);
  console.log('[challenge] waiting for manual Cloudflare/sign-in completion in the browser...');

  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const challenge = await detectChallengePage(page);
    const usable = !challenge && await isUsable().catch(() => false);
    if (usable) {
      console.log('[challenge] browser session looks usable again');
      return;
    }
    await sleep(1000);
  }

  throw new Error(
    'Timed out waiting for manual Cloudflare/sign-in completion in the browser window.',
  );
}

/**
 * page.goto with retries — the network/proxy here can drop connections
 * (ERR_CONNECTION_CLOSED) or Cloudflare can briefly 5xx. Retries with backoff.
 */
async function gotoWithRetry(
  page: Page,
  url: string,
  retries = 4,
): Promise<void> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      return;
    } catch (err) {
      lastErr = err;
      console.warn(
        `[goto] ${url} failed (attempt ${attempt}/${retries}): ` +
          `${err instanceof Error ? err.message.split('\n')[0] : err}`,
      );
      await sleep(2000 * attempt);
    }
  }
  throw lastErr;
}

async function isSignedIn(page: Page): Promise<boolean> {
  const cookies = await page.context().cookies(SHADERTOY_BASE).catch(() => []);
  if (cookies.some((c) => c.name === 'sdtd' && c.value.length > 0)) {
    return true;
  }

  const signedIn = await page
    .locator('a[href="/signout"]')
    .count()
    .catch(() => 0);
  return signedIn > 0;
}

async function probeShaderApi(page: Page): Promise<{ ok: boolean; status: number }> {
  return page.evaluate(async () => {
    try {
      const body =
        's=' +
        encodeURIComponent(JSON.stringify({ shaders: ['Ms2SD1'] })) +
        '&nt=1&nl=1&np=1';
      const res = await fetch('/shadertoy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Referer: 'https://www.shadertoy.com/view/Ms2SD1',
        },
        body,
      });
      if (!res.ok) return { ok: false, status: res.status };
      const json = await res.json();
      return { ok: Array.isArray(json), status: res.status };
    } catch {
      return { ok: false, status: 0 };
    }
  });
}

export async function probeExistingSession(page: Page): Promise<SessionProbeResult> {
  const url = `${SHADERTOY_BASE}/results?sort=love&from=0&num=1`;
  console.log('[login] probing existing Shadertoy session...');
  await gotoWithRetry(page, url, 2);

  const challenge = await detectChallengePage(page);
  if (challenge) {
    console.warn(`[login] existing session probe hit challenge (${challenge})`);
    return 'challenge';
  }

  const result = await probeShaderApi(page);

  if (result.ok) {
    console.log('[login] existing browser session can access /shadertoy');
    return 'usable';
  }

  console.warn(`[login] existing session probe failed (status=${result.status})`);
  return result.status === 403 || result.status === 429 ? 'challenge' : 'unavailable';
}

export async function ensureSignedIn(
  page: Page,
  manualLogin = false,
): Promise<void> {
  const existing = await probeExistingSession(page).catch((err) => {
    console.warn(`[login] existing session probe failed: ${err instanceof Error ? err.message : err}`);
    return 'unavailable' as const;
  });

  if (existing === 'usable') return;
  if (existing === 'challenge') {
    if (manualLogin) {
      await waitForManualClearance(
        page,
        'existing session challenge detected',
        10 * 60_000,
        async () => await isSignedIn(page) || (await probeShaderApi(page)).ok,
      );
      return;
    }
    throw new ChallengeDetectedError('existing session challenge detected');
  }

  console.log('[login] navigating to signin page…');
  await gotoWithRetry(page, `${SHADERTOY_BASE}/signin`);

  const challenge = await detectChallengePage(page);
  if (challenge && manualLogin) {
    await waitForManualClearance(page, `login challenge detected (${challenge})`);
  } else if (challenge) {
    throw new ChallengeDetectedError(`login challenge detected (${challenge})`);
  }

  if (await isSignedIn(page)) {
    console.log('[login] existing authenticated session detected');
    return;
  }

  if (manualLogin) {
    await waitForManualClearance(page, 'login required');
    console.log('[login] manual sign-in confirmed');
    return;
  }

  throw new Error(
    'No authenticated Shadertoy session found in the attached browser. ' +
      'Open /signin in that browser, complete Cloudflare and sign in, or set MANUAL_LOGIN=true.',
  );
}

export const BROWSE_PAGE_SIZE = 12;

/**
 * Fetch one page of shader IDs from the results listing, preserving the site's
 * ordering (important for "love" sort + resumable, ordered crawling). IDs are
 * the codes in `/view/<id>` links.
 */
export async function browsePage(
  page: Page,
  sort: string,
  from: number,
  num = BROWSE_PAGE_SIZE,
): Promise<string[]> {
  const url = `${SHADERTOY_BASE}/results?sort=${sort}&from=${from}&num=${num}`;
  console.log(`[browse] ${url}`);
  await gotoWithRetry(page, url);
  // Thumbnails are injected via AJAX after DOMContentLoaded; wait for them.
  await page.waitForSelector('a[href*="/view/"]', { timeout: 15_000 }).catch(() => {});

  const challenge = await detectChallengePage(page);
  if (challenge) {
    throw new ChallengeDetectedError(`Cloudflare or browser challenge detected on browse page: ${challenge}`);
  }

  const ids = await page.evaluate(() => {
    const ordered: string[] = [];
    const seen = new Set<string>();
    document.querySelectorAll('a[href*="/view/"]').forEach((a) => {
      const m = (a as HTMLAnchorElement)
        .getAttribute('href')
        ?.match(/\/view\/([A-Za-z0-9]{6})/);
      if (m && !seen.has(m[1])) {
        seen.add(m[1]);
        ordered.push(m[1]);
      }
    });
    return ordered;
  });

  if (ids.length === 0) {
    const emptyChallenge = await detectChallengePage(page);
    if (emptyChallenge) {
      throw new ChallengeDetectedError(
        `Cloudflare or browser challenge detected on browse page: ${emptyChallenge}`,
      );
    }
  }

  return ids;
}

/**
 * Best-effort comment count via the internal `/comment` endpoint. Returns null
 * if the endpoint shape is unexpected or the request fails (never throws).
 */
export async function fetchCommentCount(
  page: Page,
  id: string,
): Promise<number | null> {
  return page.evaluate(async (shaderId: string) => {
    try {
      // The site sends the bare id as `s=<id>` (not JSON-wrapped).
      const res = await fetch('/comment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Referer: `https://www.shadertoy.com/view/${shaderId}`,
        },
        body: `s=${encodeURIComponent(shaderId)}`,
      });
      if (!res.ok) return null; // 403/429 = Cloudflare/rate-limit
      const j = await res.json();
      // Response may be a flat array of comments, or parallel-array shapes.
      if (Array.isArray(j)) {
        const first = j[0] as { text?: unknown } | undefined;
        if (first && Array.isArray(first.text)) return first.text.length;
        return j.length;
      }
      if (j && Array.isArray(j.text)) return j.text.length;
      if (j && Array.isArray(j.comments)) return j.comments.length;
      if (j && typeof j.count === 'number') return j.count;
      return null;
    } catch {
      return null;
    }
  }, id);
}

/**
 * Fetch a single shader's JSON via the internal `POST /shadertoy` endpoint.
 * The request runs inside the page so it carries the auth cookies and a
 * same-origin Referer, which the endpoint requires.
 */
export async function fetchShader(
  page: Page,
  id: string,
  retries = 3,
): Promise<Shader | null> {
  type FetchShaderResult =
    | { data: unknown }
    | { error: string; retry: boolean; challenge?: boolean };

  for (let attempt = 1; attempt <= retries; attempt++) {
    const result = await page.evaluate(async ({ shaderId, timeoutMs }) => {
      const body =
        's=' +
        encodeURIComponent(JSON.stringify({ shaders: [shaderId] })) +
        '&nt=1&nl=1&np=1';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await fetch('/shadertoy', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Referer: `https://www.shadertoy.com/view/${shaderId}`,
          },
          body,
          signal: controller.signal,
        });
        if (!res.ok) {
          return {
            error: `HTTP ${res.status}`,
            retry: res.status >= 500 || res.status === 429,
            challenge: res.status === 403 || res.status === 429,
          };
        }
        const json = await res.json();
        return { data: json };
      } catch (e) {
        // Network failure (e.g. "Failed to fetch") — transient, worth retrying.
        return { error: String(e), retry: true };
      } finally {
        clearTimeout(timer);
      }
    }, { shaderId: id, timeoutMs: BROWSER_FETCH_TIMEOUT_MS }) as FetchShaderResult;

    if ('data' in result) {
      const arr = result.data as Shader[];
      if (!Array.isArray(arr) || arr.length === 0 || !arr[0]?.info) {
        console.warn(`[fetch] ${id}: empty/unexpected payload`);
        return null;
      }
      return arr[0];
    }

    const canRetry = result.retry && attempt < retries;
    if (result.challenge && !canRetry) {
      throw new ChallengeDetectedError(`[fetch] ${id}: ${result.error}`);
    }

    console.warn(
      `[fetch] ${id}: ${result.error}${canRetry ? ` - retry ${attempt}/${retries - 1}` : ''}`,
    );
    if (!canRetry) return null;
    await sleep(1500 * attempt); // linear backoff
  }
  return null;
}

const safe = (s: string) => {
  const cleaned = s.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/[. ]+$/g, '').slice(0, 80);
  return cleaned || 'shader';
};

/**
 * Map a render pass to its `.glsl` filename based on its role:
 *   common -> common.glsl   image -> image.glsl   sound -> sound.glsl
 *   cubemap -> cubemap.glsl  buffer -> buffer_a.glsl … buffer_d.glsl
 * Buffer letters come from the pass name (e.g. "Buf A"); if absent they are
 * assigned in order via `bufferSeq`.
 */
function passFileName(pass: ShaderRenderPass, bufferSeq: { n: number }): string {
  switch (pass.type) {
    case 'common':
      return 'common.glsl';
    case 'image':
      return 'image.glsl';
    case 'sound':
      return 'sound.glsl';
    case 'cubemap':
      return 'cubemap.glsl';
    case 'buffer': {
      const m = pass.name.match(/([A-D])\s*$/i);
      const letter = m
        ? m[1].toLowerCase()
        : String.fromCharCode(97 + bufferSeq.n++);
      return `buffer_${letter}.glsl`;
    }
    default:
      return `${safe(pass.type || pass.name || 'pass')}.glsl`;
  }
}

/**
 * Persist a shader as its own folder `<likes>-<id>-<name>/` containing:
 *   - shader.json : original Shadertoy-shaped JSON for frontend renderers
 *   - meta.json : full metadata (title, dates, views, likes, comments, author,
 *                 tags, description) + per-pass inputs/outputs referencing files
 *   - one .glsl per render pass (common / image / buffer_a… / sound / cubemap)
 * Returns a catalog entry for the index.
 */
export async function saveShader(
  outDir: string,
  shader: Shader,
  commentCount: number | null,
): Promise<CatalogEntry> {
  const info = shader.info;
  const id = info.id;
  const likes = info.likes ?? 0;
  const views = info.viewed ?? 0;
  const folder = `${String(likes).padStart(6, '0')}-${id}-${safe(info.name)}`;
  const dir = join(outDir, folder);
  await mkdir(dir, { recursive: true });

  const bufferSeq = { n: 0 };
  const used = new Set<string>();

  const passes = [];
  for (const pass of shader.renderpass) {
    let file = passFileName(pass, bufferSeq);
    // Guard against duplicate filenames (e.g. two passes of the same role).
    if (used.has(file)) {
      const [name, ext] = file.split(/(?=\.glsl$)/);
      let i = 2;
      while (used.has(`${name}_${i}${ext}`)) i++;
      file = `${name}_${i}${ext}`;
    }
    used.add(file);

    const header =
      `// ${pass.name} (${pass.type}) - ${info.name} by ${info.username}\n` +
      `// https://www.shadertoy.com/view/${id}\n\n`;
    await writeFile(join(dir, file), header + pass.code, 'utf8');

    passes.push({
      type: pass.type,
      name: pass.name,
      file,
      inputs: pass.inputs,
      outputs: pass.outputs,
    });
  }

  const ts = Number(info.date) || 0;
  const publishedAt = ts ? new Date(ts * 1000).toISOString() : '';

  const meta = {
    id,
    name: info.name,
    author: info.username,
    description: info.description,
    tags: info.tags ?? [],
    publishedAt, // Shadertoy exposes a single publish/creation date
    publishedTimestamp: ts,
    views,
    likes, // Shadertoy's only social metric (the heart) — no separate favorites
    comments: commentCount,
    publishStatus: info.published,
    flags: info.flags,
    ver: shader.ver,
    url: `${SHADERTOY_BASE}/view/${id}`,
    shaderFile: 'shader.json',
    passes,
  };
  await writeFile(join(dir, 'shader.json'), JSON.stringify(shader, null, 2), 'utf8');
  await writeFile(join(dir, 'meta.json'), JSON.stringify(meta, null, 2), 'utf8');

  console.log(`[save] ${folder}/ (${passes.length} pass, ${likes} likes)`);

  return {
    id,
    folder,
    name: info.name,
    views,
    likes,
    author: info.username,
    published: publishedAt.slice(0, 10),
    tags: info.tags ?? [],
    url: `${SHADERTOY_BASE}/view/${id}`,
    shaderFile: 'shader.json',
  };
}

export async function politeDelay(ms: number): Promise<void> {
  if (ms > 0) await sleep(ms);
}
