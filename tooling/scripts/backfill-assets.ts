import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadConfig } from '../src/ingest/config.js';
import { createSession } from '../src/ingest/browser.js';
import { ensureSignedIn } from '../src/ingest/shadertoy.js';
import { enrichShaderAssets } from '../src/ingest/assets.js';
import type { CatalogEntry } from '../src/ingest/catalog.js';
import type { Shader } from '../src/ingest/types.js';

async function main(): Promise<void> {
  const cfg = loadConfig();
  const targetDir = resolve(process.cwd(), process.argv[2] ?? cfg.outDir);
  const limit = Number.parseInt(process.env.ASSET_BACKFILL_LIMIT ?? '0', 10);
  const dryRun = process.env.ASSET_DRY_RUN === 'true';

  const session = await createSession(cfg.browserCdpUrl);
  const page = session.page;
  let processed = 0;

  try {
    await ensureSignedIn(page, cfg.manualLogin);
    const dirents = await readdir(targetDir, { withFileTypes: true });

    for (const dirent of dirents) {
      if (!dirent.isDirectory()) continue;
      if (limit > 0 && processed >= limit) break;

      const shaderDir = join(targetDir, dirent.name);
      let shader: Shader;
      try {
        shader = JSON.parse(await readFile(join(shaderDir, 'shader.json'), 'utf8')) as Shader;
      } catch {
        continue;
      }

      const entry: CatalogEntry = {
        id: shader.info.id,
        folder: dirent.name,
        name: shader.info.name,
        views: shader.info.viewed ?? 0,
        likes: shader.info.likes ?? 0,
        author: shader.info.username ?? '',
        published: shader.info.date ? new Date(Number(shader.info.date) * 1000).toISOString().slice(0, 10) : '',
        tags: shader.info.tags ?? [],
        url: `https://www.shadertoy.com/view/${shader.info.id}`,
        shaderFile: 'shader.json',
      };

      console.log(`[assets] ${entry.id} ${entry.name}`);
      if (!dryRun) {
        await enrichShaderAssets(page, targetDir, entry, shader, {
          thumbnails: cfg.fetchThumbnails,
          thumbnailFallback: cfg.thumbnailFallback,
          media: cfg.fetchMedia,
          mediaDir: cfg.mediaDir,
          maxBytes: cfg.maxAssetBytes,
        });
      }
      processed++;
    }
  } finally {
    await session.close();
  }

  console.log(`[assets] processed=${processed} dir=${targetDir}`);
}

main().catch((err) => {
  console.error('[assets:fatal]', err);
  process.exit(1);
});
