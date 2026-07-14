import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';

const maxRestarts = Number.parseInt(process.env.SUPERVISOR_MAX_RESTARTS ?? '20', 10);
const restartDelayMs = Number.parseInt(process.env.SUPERVISOR_RESTART_DELAY_MS ?? '30000', 10);
const isWindows = process.platform === 'win32';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function runScrapeOnce(run: number): Promise<number | null> {
  console.log(`[supervisor] run ${run} starting`);
  return new Promise((resolve) => {
    let child: ChildProcess;
    if (isWindows) {
      child = spawn('cmd.exe', ['/d', '/s', '/c', 'npm --prefix tooling run scrape'], {
        cwd: process.cwd(),
        env: process.env,
        stdio: 'inherit',
      });
    } else {
      child = spawn('npm', ['--prefix', 'tooling', 'run', 'scrape'], {
        cwd: process.cwd(),
        env: process.env,
        stdio: 'inherit',
      });
    }

    child.on('exit', (code, signal) => {
      if (signal) {
        console.warn(`[supervisor] run ${run} stopped by signal ${signal}`);
        resolve(130);
        return;
      }
      console.log(`[supervisor] run ${run} exited code=${code}`);
      resolve(code);
    });

    child.on('error', (err) => {
      console.error(`[supervisor] failed to start run ${run}:`, err);
      resolve(1);
    });
  });
}

async function main(): Promise<void> {
  let restarts = 0;

  while (true) {
    const code = await runScrapeOnce(restarts + 1);
    if (code === 0) {
      console.log('[supervisor] scrape completed cleanly');
      return;
    }

    restarts++;
    if (restarts > maxRestarts) {
      console.error(`[supervisor] max restarts reached (${maxRestarts})`);
      process.exit(code ?? 1);
    }

    console.warn(
      `[supervisor] scrape failed; restarting in ${Math.round(restartDelayMs / 1000)}s ` +
        `(restart ${restarts}/${maxRestarts})`,
    );
    await sleep(restartDelayMs);
  }
}

main().catch((err) => {
  console.error('[supervisor:fatal]', err);
  process.exit(1);
});
