import { loadConfig } from './config.js';
import { createSession } from './browser.js';
import { Catalog } from './catalog.js';
import { loadState, saveState, resetState } from './state.js';
import {
  ensureSignedIn,
  browsePage,
  fetchShader,
  fetchCommentCount,
  saveShader,
  politeDelay,
  BROWSE_PAGE_SIZE,
  isChallengeDetectedError,
  waitForManualClearance,
} from './shadertoy.js';
import { enrichShaderAssets } from './assets.js';
import type { Page } from 'playwright-core';
import type { Config } from './config.js';

/** Fetch a single shader (+ comment count) and persist it. Returns true if saved. */
async function scrapeOne(
  page: Page,
  outDir: string,
  catalog: Catalog,
  id: string,
  cfg: Config,
): Promise<boolean> {
  if (catalog.has(id)) {
    console.log(`[skip] ${id} already indexed`);
    return false;
  }
  try {
    const shader = await fetchShader(page, id);
    if (!shader) return false;

    const comments = cfg.fetchComments ? await fetchCommentCount(page, id) : null;
    const entry = await saveShader(outDir, shader, comments);
    const enriched = await enrichShaderAssets(page, outDir, entry, shader, {
      thumbnails: cfg.fetchThumbnails,
      thumbnailFallback: cfg.thumbnailFallback,
      media: cfg.fetchMedia,
      mediaDir: cfg.mediaDir,
      maxBytes: cfg.maxAssetBytes,
    });
    await catalog.add(enriched);
    await politeDelay(cfg.delayMs);
    return true;
  } catch (err) {
    if (isChallengeDetectedError(err)) throw err;
    // Never let one bad shader kill the whole crawl — log and move on.
    console.warn(`[error] ${id}: ${err instanceof Error ? err.message : err}`);
    return false;
  }
}

async function withChallengeRecovery<T>(
  page: Page,
  cfg: Config,
  label: string,
  task: () => Promise<T>,
): Promise<T> {
  let challengeRecoveries = 0;
  let rateLimitRecoveries = 0;

  while (true) {
    try {
      return await task();
    } catch (err) {
      if (!isChallengeDetectedError(err)) throw err;

      if (err.message.includes('HTTP 429')) {
        if (rateLimitRecoveries >= cfg.rateLimitMaxRecoveries) throw err;

        rateLimitRecoveries++;
        const waitMs = Math.min(
          cfg.rateLimitBackoffMs * rateLimitRecoveries,
          5 * 60_000,
        );
        console.warn(
          `[rate-limit] ${label}: HTTP 429; waiting ${Math.round(waitMs / 1000)}s ` +
            `before retry ${rateLimitRecoveries}/${cfg.rateLimitMaxRecoveries}`,
        );
        await politeDelay(waitMs);
        continue;
      }

      if (!cfg.manualLogin || challengeRecoveries >= cfg.challengeMaxRecoveries) throw err;

      challengeRecoveries++;
      await waitForManualClearance(
        page,
        `${label}: ${err.message} ` +
          `(manual recovery ${challengeRecoveries}/${cfg.challengeMaxRecoveries})`,
      );
      await politeDelay(1000 * challengeRecoveries);
    }
  }
}

function inferResumeOffset(indexedCount: number): number {
  if (indexedCount <= 0) return 0;
  const nearestPage = Math.floor(indexedCount / BROWSE_PAGE_SIZE) * BROWSE_PAGE_SIZE;
  return Math.max(0, nearestPage - BROWSE_PAGE_SIZE);
}

async function main(): Promise<void> {
  const cfg = loadConfig();
  console.log(
    `[start] cdp=${cfg.browserCdpUrl} sort=${cfg.sort} ` +
      `limit=${cfg.limit} out=${cfg.outDir}`,
  );

  const catalog = new Catalog(cfg.outDir);
  await catalog.load();

  const session = await createSession(cfg.browserCdpUrl);
  const page = session.page;
  let saved = 0;

  try {
    await ensureSignedIn(page, cfg.manualLogin);

    if (cfg.shaderIds.length) {
      // Explicit-ID mode: scrape exactly these, dedup via catalog.
      console.log(`[scrape] ${cfg.shaderIds.length} explicit shader id(s)`);
      for (const id of cfg.shaderIds) {
        if (await withChallengeRecovery(
          page,
          cfg,
          `shader ${id}`,
          () => scrapeOne(page, cfg.outDir, catalog, id, cfg),
        )) {
          saved++;
        }
      }
    } else {
      // Browse mode: ordered, resumable per sort type.
      if (cfg.reset) {
        await resetState(cfg.outDir, cfg.sort);
        console.log(`[state] reset crawl progress for "${cfg.sort}"`);
      }
      const state = await loadState(cfg.outDir, cfg.sort);
      let from = state.from;
      const baseSaved = Math.max(state.saved, catalog.size);
      const inferredFrom = inferResumeOffset(catalog.size);
      if (inferredFrom > from) {
        console.log(
          `[state] advancing stale offset ${from} -> ${inferredFrom} ` +
            `from catalog size ${catalog.size}`,
        );
        from = inferredFrom;
      }
      console.log(
        `[state] "${cfg.sort}" resuming from page offset ${from} ` +
          `(prev saved ${baseSaved}, target ${cfg.limit})`,
      );

      let browseFailures = 0;
      let stoppedByBrowseFailure = false;
      while (catalog.size < cfg.limit) {
        let ids: string[];
        try {
          ids = await withChallengeRecovery(
            page,
            cfg,
            `browse page offset ${from}`,
            () => browsePage(page, cfg.sort, from),
          );
        } catch (err) {
          if (isChallengeDetectedError(err)) {
            console.warn('[browse] blocked by Cloudflare/challenge:', err.message);
            stoppedByBrowseFailure = true;
            break;
          }
          if (++browseFailures > 3) {
            console.warn('[browse] repeated failures, stopping:', err);
            stoppedByBrowseFailure = true;
            break;
          }
          console.warn(`[browse] page ${from} failed, retrying…`);
          await politeDelay(2000 * browseFailures);
          continue;
        }
        browseFailures = 0;
        if (ids.length === 0) {
          console.log('[browse] no more results — reached end of listing');
          break;
        }

        let processedInPage = 0;
        for (const id of ids) {
          if (catalog.size >= cfg.limit) break;
          processedInPage++;
          if (await withChallengeRecovery(
            page,
            cfg,
            `shader ${id}`,
            () => scrapeOne(page, cfg.outDir, catalog, id, cfg),
          )) {
            saved++;
          }
        }

        // Only advance past a page once it's fully processed; if we stopped
        // mid-page at the limit, keep `from` so resume re-checks it (dedup
        // skips the already-saved ones).
        if (processedInPage === ids.length) {
          from += BROWSE_PAGE_SIZE;
        }
        await saveState(cfg.outDir, cfg.sort, {
          from,
          saved: catalog.size,
          updatedAt: '',
        });
      }
      if (stoppedByBrowseFailure) process.exitCode = 2;
    }
  } finally {
    await session.close();
  }

  console.log(
    `[done] saved=${saved} this run | catalog total=${catalog.size} -> ${cfg.outDir}`,
  );
  if (saved === 0 && cfg.shaderIds.length === 0 && process.exitCode === undefined) process.exitCode = 1;
}

main().catch((err) => {
  if (isChallengeDetectedError(err)) {
    console.error('[challenge:fatal]', err.message);
    process.exit(2);
  }
  console.error('[fatal]', err);
  process.exit(1);
});
