import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

interface ObsidianShaderNoteEntry {
  sequence: number;
  title: string;
  main_category_tag: string;
  user_note: string;
}

interface UpdateMainCategoryRequest {
  sequences?: number[];
  tag?: string;
}

interface RenameMainCategoryRequest {
  from?: string;
  to?: string;
}

interface MainCategoryOrderFile {
  schema_version: 1;
  source: string;
  updated_at: string;
  tags: string[];
}

interface UpdateMainCategoryOrderRequest {
  tags?: string[];
}

interface ObsidianShaderNotesFile {
  schema_version: 1;
  source: string;
  updated_at: string;
  total: number;
  entries: ObsidianShaderNoteEntry[];
}

const obsidianShaderToyFile = 'D:/Obsidian/3D/TA/渲染TA/ShaderToy.md';
const mainCategoryOrderSource = 'curation/knowledge/generated/main-category-order.json';
const mainCategoryOrderFile = resolve(process.cwd(), mainCategoryOrderSource);
const mainCategoryMarker = {
  start: '<!-- shadertoy-main-category-tags:start -->',
  end: '<!-- shadertoy-main-category-tags:end -->',
};

function sendJson(res: import('node:http').ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function normalizeMainCategoryTag(tag: string | undefined): string {
  const normalized = (tag ?? '').replace(/&/g, '_').trim();
  if (!normalized) return '';
  if (normalized.startsWith('#shader/')) return normalized;

  const parts = normalized
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts[0] !== '主分类') parts.unshift('主分类');
  return `#shader/${parts.map((part) => part.replace(/\s+/g, '').replace(/[＃#\[\]|^]/g, '')).join('/')}`;
}

function normalizeMainCategoryOrder(tags: string[] | undefined): string[] {
  const seen = new Set<string>();
  const order: string[] = [];
  for (const item of tags ?? []) {
    const tag = normalizeMainCategoryTag(item);
    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    order.push(tag);
  }
  return order;
}

function findMainCategoryBlock(content: string): {
  start: string;
  end: string;
  contentStart: number;
  contentEnd: number;
} {
  const startIndex = content.indexOf(mainCategoryMarker.start);
  const endIndex = content.indexOf(mainCategoryMarker.end);
  if (startIndex >= 0 && endIndex > startIndex) {
    return {
      start: mainCategoryMarker.start,
      end: mainCategoryMarker.end,
      contentStart: startIndex + mainCategoryMarker.start.length,
      contentEnd: endIndex,
    };
  }
  throw new Error('main category block not found in ShaderToy.md');
}

function parseMainCategoryEntries(content: string): Array<{
  sequence: number;
  title: string;
  tag: string;
  user_note: string;
}> {
  const blockRange = findMainCategoryBlock(content);
  const block = content.slice(blockRange.contentStart, blockRange.contentEnd);

  const entries: Array<{
    sequence: number;
    title: string;
    tag: string;
    user_note: string;
  }> = [];
  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const noteMatch = line.match(/\s+备注[:：]\s*(.*)$/u);
    const entryText = noteMatch?.index === undefined ? line : line.slice(0, noteMatch.index).trimEnd();
    const match = entryText.match(/^(\d+)\.\s+(.+?)(?:\s+(#shader\/\S+))?$/u);
    if (!match) continue;

    entries.push({
      sequence: Number(match[1]),
      title: match[2].trim(),
      tag: normalizeMainCategoryTag(match[3]),
      user_note: noteMatch?.[1]?.trim() ?? '',
    });
  }

  return entries;
}

function parseObsidianShaderNotes(content: string, updatedAt: string): ObsidianShaderNotesFile {
  const entries = parseMainCategoryEntries(content);

  return {
    schema_version: 1,
    source: obsidianShaderToyFile,
    updated_at: updatedAt,
    total: entries.length,
    entries: entries.map((entry) => ({
      sequence: entry.sequence,
      title: entry.title,
      main_category_tag: entry.tag,
      user_note: entry.user_note,
    })),
  };
}

function readRequestJson<T>(req: import('node:http').IncomingMessage): Promise<T> {
  return new Promise((resolveRequest, rejectRequest) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
    req.on('end', () => {
      try {
        resolveRequest(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') as T);
      } catch (error) {
        rejectRequest(error);
      }
    });
    req.on('error', rejectRequest);
  });
}

function formatMainCategoryLine(entry: { sequence: number; title: string; tag: string; user_note: string }): string {
  const tag = normalizeMainCategoryTag(entry.tag);
  const note = entry.user_note ? ` 备注：${entry.user_note}` : ' 备注：';
  return `${entry.sequence}. ${entry.title}${tag ? ` ${tag}` : ''}${note}`;
}

function updateMainCategoryBlock(content: string, request: UpdateMainCategoryRequest): string {
  const sequences = new Set((request.sequences ?? []).filter((sequence) => Number.isSafeInteger(sequence) && sequence > 0));
  if (sequences.size === 0) throw new Error('no shader sequences provided');

  const tag = normalizeMainCategoryTag(request.tag);
  const entries = parseMainCategoryEntries(content);
  let touched = 0;
  for (const entry of entries) {
    if (!sequences.has(entry.sequence)) continue;
    entry.tag = tag;
    touched += 1;
  }
  if (touched === 0) throw new Error('no matching shader entries found');

  const blockRange = findMainCategoryBlock(content);
  const nextBlock = `\n${entries.map(formatMainCategoryLine).join('\n')}\n`;
  return `${content.slice(0, blockRange.contentStart)}${nextBlock}${content.slice(blockRange.contentEnd)}`;
}

function renameMainCategoryInBlock(content: string, request: RenameMainCategoryRequest): string {
  const from = normalizeMainCategoryTag(request.from);
  const to = normalizeMainCategoryTag(request.to);
  if (!from) throw new Error('source main category is required');
  if (!to) throw new Error('target main category is required');
  if (from === to) throw new Error('source and target categories are identical');

  const entries = parseMainCategoryEntries(content);
  let touched = 0;
  for (const entry of entries) {
    if (normalizeMainCategoryTag(entry.tag) !== from) continue;
    entry.tag = to;
    touched += 1;
  }
  if (touched === 0) throw new Error('no matching main category entries found');

  const blockRange = findMainCategoryBlock(content);
  const nextBlock = `\n${entries.map(formatMainCategoryLine).join('\n')}\n`;
  return `${content.slice(0, blockRange.contentStart)}${nextBlock}${content.slice(blockRange.contentEnd)}`;
}

async function readMainCategoryOrderFile(): Promise<MainCategoryOrderFile> {
  try {
    const content = await readFile(mainCategoryOrderFile, 'utf8');
    const parsed = JSON.parse(content) as Partial<MainCategoryOrderFile>;
    return {
      schema_version: 1,
      source: mainCategoryOrderSource,
      updated_at: parsed.updated_at ?? '',
      tags: normalizeMainCategoryOrder(parsed.tags),
    };
  } catch (err) {
    const error = err as NodeJS.ErrnoException;
    if (error.code !== 'ENOENT') throw err;
    return {
      schema_version: 1,
      source: mainCategoryOrderSource,
      updated_at: '',
      tags: [],
    };
  }
}

async function writeMainCategoryOrderFile(request: UpdateMainCategoryOrderRequest): Promise<MainCategoryOrderFile> {
  const payload: MainCategoryOrderFile = {
    schema_version: 1,
    source: mainCategoryOrderSource,
    updated_at: new Date().toISOString(),
    tags: normalizeMainCategoryOrder(request.tags),
  };
  await mkdir(dirname(mainCategoryOrderFile), { recursive: true });
  await writeFile(mainCategoryOrderFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

function obsidianShaderNotesApi(): Plugin {
  return {
    name: 'shader-obsidian-notes-api',
    configureServer(server) {
      server.middlewares.use('/preview/api/main-category-order', async (req, res) => {
        try {
          const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
          if (pathname === '/' && req.method === 'GET') {
            sendJson(res, 200, await readMainCategoryOrderFile());
            return;
          }

          if (pathname === '/' && (req.method === 'PATCH' || req.method === 'POST' || req.method === 'PUT')) {
            const request = await readRequestJson<UpdateMainCategoryOrderRequest>(req);
            sendJson(res, 200, await writeMainCategoryOrderFile(request));
            return;
          }

          sendJson(res, pathname === '/' ? 405 : 404, { error: pathname === '/' ? 'method_not_allowed' : 'not_found' });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message, source: mainCategoryOrderFile });
        }
      });

      server.middlewares.use('/preview/api/obsidian-shader-notes', async (req, res) => {
        try {
          const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
          if (pathname === '/' && req.method === 'GET') {
            const [content, fileStat] = await Promise.all([
              readFile(obsidianShaderToyFile, 'utf8'),
              stat(obsidianShaderToyFile),
            ]);
            sendJson(res, 200, parseObsidianShaderNotes(content, fileStat.mtime.toISOString()));
            return;
          }

          if (pathname === '/main-category/rename' && (req.method === 'PATCH' || req.method === 'POST' || req.method === 'PUT')) {
            const request = await readRequestJson<RenameMainCategoryRequest>(req);
            const content = await readFile(obsidianShaderToyFile, 'utf8');
            const nextContent = renameMainCategoryInBlock(content, request);
            await writeFile(obsidianShaderToyFile, nextContent, 'utf8');
            const fileStat = await stat(obsidianShaderToyFile);
            sendJson(res, 200, parseObsidianShaderNotes(nextContent, fileStat.mtime.toISOString()));
            return;
          }

          if (pathname === '/main-category' && (req.method === 'PATCH' || req.method === 'POST' || req.method === 'PUT')) {
            const request = await readRequestJson<UpdateMainCategoryRequest>(req);
            const content = await readFile(obsidianShaderToyFile, 'utf8');
            const nextContent = updateMainCategoryBlock(content, request);
            await writeFile(obsidianShaderToyFile, nextContent, 'utf8');
            const fileStat = await stat(obsidianShaderToyFile);
            sendJson(res, 200, parseObsidianShaderNotes(nextContent, fileStat.mtime.toISOString()));
            return;
          }

          if (pathname !== '/' && pathname !== '/main-category' && pathname !== '/main-category/rename') {
            sendJson(res, 404, { error: 'not_found' });
            return;
          }

          if (req.method !== 'GET') {
            sendJson(res, 405, { error: 'method_not_allowed' });
            return;
          }
          sendJson(res, 405, { error: 'method_not_allowed' });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message, source: obsidianShaderToyFile });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [obsidianShaderNotesApi()],
});
