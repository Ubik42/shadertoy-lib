import type { Browser, Page } from 'playwright-core';

export interface BrowserSession {
  page: Page;
  close: () => Promise<void>;
}

async function launchCdpSession(cdpUrl: string): Promise<BrowserSession> {
  const { chromium } = await import('playwright-core');
  const browser = await chromium.connectOverCDP(cdpUrl);
  const context = browser.contexts()[0];

  if (!context) {
    throw new Error(
      `No browser context available via CDP at ${cdpUrl}. ` +
        'Start Chrome/Edge with --remote-debugging-port and an open profile.',
    );
  }

  context.setDefaultTimeout(45_000);
  const page = await context.newPage();
  return {
    page,
    close: async () => {
      try {
        await page.close();
      } catch {
        /* page may already be closed */
      }
      await closeBrowserConnection(browser);
    },
  };
}

async function closeBrowserConnection(browser: Browser): Promise<void> {
  try {
    await browser.close();
  } catch {
    /* keep the external browser alive if the CDP close is refused */
  }
}

export async function createSession(cdpUrl: string): Promise<BrowserSession> {
  if (!cdpUrl) {
    throw new Error('BROWSER_CDP_URL is required');
  }
  console.log(`[browser] attaching to real browser via CDP ${cdpUrl}`);
  return await launchCdpSession(cdpUrl);
}
