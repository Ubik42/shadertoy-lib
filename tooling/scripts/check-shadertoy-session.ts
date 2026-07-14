import { loadConfig } from '../src/ingest/config.js';
import { createSession } from '../src/ingest/browser.js';
import { probeExistingSession } from '../src/ingest/shadertoy.js';

async function main(): Promise<void> {
  const cfg = loadConfig();
  const session = await createSession(cfg.browserCdpUrl);

  try {
    const result = await probeExistingSession(session.page);
    if (result === 'usable') {
      console.log('[session] Shadertoy session is usable for crawling');
      return;
    }

    if (result === 'challenge') {
      console.warn('[session] Shadertoy session is blocked by Cloudflare or HTTP 403/429');
      process.exitCode = 2;
      return;
    }

    console.warn('[session] Shadertoy session is unavailable');
    process.exitCode = 1;
  } finally {
    await session.close();
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.stack ?? err.message : err);
  process.exit(1);
});
