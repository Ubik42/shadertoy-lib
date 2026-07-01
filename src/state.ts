import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Per-sort-type crawl progress, enabling resume. `from` is the next browse
 * page offset to fetch for that sort category; `saved` is the cumulative count
 * of shaders persisted under that category across runs.
 */
export interface CrawlState {
  from: number;
  saved: number;
  updatedAt: string;
}

type StateFile = Record<string, CrawlState>;

const STATE_FILE = '.crawl-state.json';

function emptyState(): CrawlState {
  return { from: 0, saved: 0, updatedAt: '' };
}

async function readAll(dir: string): Promise<StateFile> {
  try {
    return JSON.parse(await readFile(join(dir, STATE_FILE), 'utf8')) as StateFile;
  } catch {
    return {};
  }
}

export async function loadState(dir: string, sort: string): Promise<CrawlState> {
  const all = await readAll(dir);
  return all[sort] ?? emptyState();
}

export async function saveState(
  dir: string,
  sort: string,
  state: CrawlState,
): Promise<void> {
  await mkdir(dir, { recursive: true });
  const all = await readAll(dir);
  all[sort] = { ...state, updatedAt: new Date().toISOString() };
  await writeFile(join(dir, STATE_FILE), JSON.stringify(all, null, 2), 'utf8');
}

export async function resetState(dir: string, sort: string): Promise<void> {
  await saveState(dir, sort, emptyState());
}
