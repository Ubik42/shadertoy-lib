import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

interface UserNotesFile {
  schema_version: 1;
  updated_at: string;
  notes: Record<string, string>;
}

interface UpdateUserNoteRequest {
  id?: string;
  note?: string;
}

const userNotesSource = 'curation/knowledge/user-notes.json';
const userNotesFile = resolve(process.cwd(), userNotesSource);

function emptyUserNotes(): UserNotesFile {
  return {
    schema_version: 1,
    updated_at: '',
    notes: {},
  };
}

function normalizeUserNotes(input: Partial<UserNotesFile> | undefined): UserNotesFile {
  const notes: Record<string, string> = {};
  for (const [id, note] of Object.entries(input?.notes ?? {})) {
    if (typeof note !== 'string') continue;
    const value = note.trim();
    if (id && value) notes[id] = value;
  }
  return {
    schema_version: 1,
    updated_at: typeof input?.updated_at === 'string' ? input.updated_at : '',
    notes,
  };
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

async function readUserNotesFile(): Promise<UserNotesFile> {
  try {
    return normalizeUserNotes(JSON.parse(await readFile(userNotesFile, 'utf8')) as Partial<UserNotesFile>);
  } catch (err) {
    const error = err as NodeJS.ErrnoException;
    if (error.code !== 'ENOENT') throw err;
    return emptyUserNotes();
  }
}

async function writeUserNote(request: UpdateUserNoteRequest): Promise<UserNotesFile> {
  const id = request.id?.trim();
  if (!id) throw new Error('shader id is required');

  const payload = await readUserNotesFile();
  const note = request.note?.trim() ?? '';
  if (note) payload.notes[id] = note;
  else delete payload.notes[id];
  payload.updated_at = new Date().toISOString();

  await mkdir(dirname(userNotesFile), { recursive: true });
  await writeFile(userNotesFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  return payload;
}

function userNotesApi(): Plugin {
  return {
    name: 'shader-user-notes-api',
    configureServer(server) {
      server.middlewares.use('/preview/api/user-notes', async (req, res) => {
        try {
          const pathname = new URL(req.url ?? '/', 'http://localhost').pathname;
          if (pathname === '/' && req.method === 'GET') {
            sendJson(res, 200, await readUserNotesFile());
            return;
          }

          if (pathname === '/' && (req.method === 'PATCH' || req.method === 'POST' || req.method === 'PUT')) {
            sendJson(res, 200, await writeUserNote(await readRequestJson<UpdateUserNoteRequest>(req)));
            return;
          }

          sendJson(res, pathname === '/' ? 405 : 404, { error: pathname === '/' ? 'method_not_allowed' : 'not_found' });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message, source: userNotesSource });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [userNotesApi()],
  build: {
    rollupOptions: {
      input: 'preview/index.html',
    },
  },
});
