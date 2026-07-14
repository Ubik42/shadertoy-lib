import { readFile, writeFile } from 'node:fs/promises';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

interface KnowledgeRecord {
  id?: string;
  document_path?: string;
}

interface UpdateUserNoteRequest {
  id?: string;
  note?: string;
}

interface UserNoteResponse {
  id: string;
  note: string;
  document_path: string;
}

const shaderIndexSource = 'curation/02-知识系统/机器索引/shader-index.json';
const deepAnalysisSource = 'curation/01-深读源文档/逐篇分析';
const frontendDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(frontendDir, '..');
const shaderIndexFile = resolve(repoRoot, shaderIndexSource);
const deepAnalysisDir = resolve(repoRoot, deepAnalysisSource);

function getSectionEnd(lines: string[], sectionStart: number): number {
  const nextSection = lines.findIndex((line, index) => index > sectionStart && /^##\s+/.test(line));
  return nextSection === -1 ? lines.length : nextSection;
}

function findUserNoteRange(lines: string[]): { introEnd: number; noteStart: number; noteEnd: number } {
  const introStart = lines.findIndex((line) => line.trim() === '## 简介');
  if (introStart === -1) {
    throw new Error('deep analysis is missing a ## 简介 section');
  }

  const introEnd = getSectionEnd(lines, introStart);
  const noteStart = lines.findIndex((line, index) => index > introStart && index < introEnd && line.trim() === '### 用户笔记');
  if (noteStart === -1) return { introEnd, noteStart, noteEnd: noteStart };

  const noteEnd = lines.findIndex((line, index) => index > noteStart && index < introEnd && /^#{1,3}\s+/.test(line));
  return { introEnd, noteStart, noteEnd: noteEnd === -1 ? introEnd : noteEnd };
}

function sendJson(res: import('node:http').ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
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

async function resolveDeepAnalysis(id: string): Promise<{ documentPath: string; file: string }> {
  const records = JSON.parse(await readFile(shaderIndexFile, 'utf8')) as KnowledgeRecord[];
  const documentPath = records.find((record) => record.id === id)?.document_path;
  if (!documentPath) {
    throw new Error(`deep analysis was not found for shader ${id}`);
  }

  const normalizedPath = documentPath.replace(/\\/g, '/');
  if (!normalizedPath.startsWith(`${deepAnalysisSource}/`)) {
    throw new Error(`deep analysis path is outside ${deepAnalysisSource}`);
  }

  const file = resolve(repoRoot, normalizedPath);
  if (relative(deepAnalysisDir, file).startsWith('..')) {
    throw new Error('deep analysis path escapes the allowed directory');
  }
  return { documentPath: normalizedPath, file };
}

function readUserNote(markdown: string): string {
  const lines = markdown.split(/\r?\n/);
  const { noteStart, noteEnd } = findUserNoteRange(lines);
  if (noteStart === -1) return '';
  return lines.slice(noteStart + 1, noteEnd).join('\n').trim();
}

function writeUserNote(markdown: string, note: string): string {
  const newline = markdown.includes('\r\n') ? '\r\n' : '\n';
  const lines = markdown.split(/\r?\n/);
  const { introEnd, noteStart, noteEnd } = findUserNoteRange(lines);
  const noteLines = note ? ['### 用户笔记', '', ...note.split(/\r?\n/), ''] : [];

  if (noteStart !== -1) {
    lines.splice(noteStart, noteEnd - noteStart, ...noteLines);
  } else if (noteLines.length > 0) {
    if (introEnd > 0 && lines[introEnd - 1] !== '') noteLines.unshift('');
    lines.splice(introEnd, 0, ...noteLines);
  }
  return lines.join(newline);
}

async function getUserNote(id: string): Promise<UserNoteResponse> {
  const { documentPath, file } = await resolveDeepAnalysis(id);
  return {
    id,
    note: readUserNote(await readFile(file, 'utf8')),
    document_path: documentPath,
  };
}

async function updateUserNote(request: UpdateUserNoteRequest): Promise<UserNoteResponse> {
  const id = request.id?.trim();
  if (!id) throw new Error('shader id is required');

  const { documentPath, file } = await resolveDeepAnalysis(id);
  const note = request.note?.trim() ?? '';
  const current = await readFile(file, 'utf8');
  const updated = writeUserNote(current, note);
  if (updated !== current) await writeFile(file, updated, 'utf8');

  return { id, note, document_path: documentPath };
}

function userNotesApi(): Plugin {
  return {
    name: 'shader-user-notes-api',
    configureServer(server) {
      server.middlewares.use('/preview/api/user-notes', async (req, res) => {
        try {
          const requestUrl = new URL(req.url ?? '/', 'http://localhost');
          if (requestUrl.pathname === '/' && req.method === 'GET') {
            const id = requestUrl.searchParams.get('id')?.trim();
            if (!id) throw new Error('shader id is required');
            sendJson(res, 200, await getUserNote(id));
            return;
          }

          if (requestUrl.pathname === '/' && (req.method === 'PATCH' || req.method === 'POST' || req.method === 'PUT')) {
            sendJson(res, 200, await updateUserNote(await readRequestJson<UpdateUserNoteRequest>(req)));
            return;
          }

          sendJson(res, requestUrl.pathname === '/' ? 405 : 404, { error: requestUrl.pathname === '/' ? 'method_not_allowed' : 'not_found' });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message, source: deepAnalysisSource });
        }
      });
    },
  };
}

// Keep the established public URL while the source files live under frontend/.
function previewRouteAlias(): Plugin {
  return {
    name: 'preview-route-alias',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const requestUrl = new URL(req.url ?? '/', 'http://localhost');
        const { pathname } = requestUrl;

        if (pathname === '/preview' || pathname === '/preview/') {
          requestUrl.pathname = '/frontend/preview/';
        } else if (pathname.startsWith('/preview/') && !pathname.startsWith('/preview/api/')) {
          requestUrl.pathname = `/frontend/preview/${pathname.slice('/preview/'.length)}`;
        } else {
          next();
          return;
        }

        req.url = `${requestUrl.pathname}${requestUrl.search}`;
        next();
      });
    },
  };
}

export default defineConfig({
  root: repoRoot,
  cacheDir: resolve(frontendDir, 'node_modules/.vite'),
  plugins: [previewRouteAlias(), userNotesApi()],
  build: {
    outDir: resolve(frontendDir, 'dist'),
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(repoRoot, 'frontend/preview/index.html'),
    },
  },
});
