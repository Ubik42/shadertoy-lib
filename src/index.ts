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
} from './shadertoy.js';
import type { Page } from 'playwright-core';

/** Fetch a single shader (+ comment count) and persist it. Returns true if saved. */
async function scrapeOne(
  page: Page,
  outDir: string,
  catalog: Catalog,
  id: string,
  delayMs: number,
  withComments: boolean,
): Promise<boolean> {
  if (catalog.has(id)) {
    console.log(`[skip] ${id} already indexed`);
    return false;
  }
  try {
    const shader = await fetchShader(page, id);
    if (!shader) return false;

    const comments = withComments ? await fetchCommentCount(page, id) : null;
    const entry = await saveShader(outDir, shader, comments);
    await catalog.add(entry);
    await politeDelay(delayMs);
    return true;
  } catch (err) {
    // Never let one bad shader kill the whole crawl — log and move on.
    console.warn(`[error] ${id}: ${err instanceof Error ? err.message : err}`);
    return false;
  }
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
        if (await scrapeOne(page, cfg.outDir, catalog, id, cfg.delayMs, cfg.fetchComments)) {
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
      console.log(
        `[state] "${cfg.sort}" resuming from page offset ${from} ` +
          `(prev saved ${state.saved})`,
      );

      let browseFailures = 0;
      while (saved < cfg.limit) {
        let ids: string[];
        try {
          ids = await browsePage(page, cfg.sort, from);
        } catch (err) {
          if (++browseFailures > 3) {
            console.warn('[browse] repeated failures, stopping:', err);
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

        let reachedLimit = false;
        for (const id of ids) {
          if (await scrapeOne(page, cfg.outDir, catalog, id, cfg.delayMs, cfg.fetchComments)) {
            saved++;
          }
          if (saved >= cfg.limit) {
            reachedLimit = true;
            break;
          }
        }

        // Only advance past a page once it's fully processed; if we stopped
        // mid-page at the limit, keep `from` so resume re-checks it (dedup
        // skips the already-saved ones).
        if (!reachedLimit) {
          from += BROWSE_PAGE_SIZE;
        }
        await saveState(cfg.outDir, cfg.sort, {
          from,
          saved: state.saved + saved,
          updatedAt: '',
        });
      }
    }
  } finally {
    await session.close();
  }

  console.log(
    `[done] saved=${saved} this run | catalog total=${catalog.size} -> ${cfg.outDir}`,
  );
  if (saved === 0 && cfg.shaderIds.length === 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error('[fatal]', err);
  process.exit(1);
});
