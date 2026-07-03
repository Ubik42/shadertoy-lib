import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

interface TopicOverride {
  add?: string[];
  remove?: string[];
}

interface TopicOverrideFile {
  schema_version: 1;
  updated_at: string;
  overrides: Record<string, TopicOverride>;
}

const overridesFile = resolve(process.cwd(), 'curation/knowledge/generated/topic-overrides.json');
const emptyOverrides: TopicOverrideFile = {
  schema_version: 1,
  updated_at: '',
  overrides: {},
};

function sendJson(res: import('node:http').ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function normalizeTopics(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0))].sort();
}

function normalizeOverrides(input: Partial<TopicOverrideFile> | undefined): TopicOverrideFile {
  const overrides: Record<string, TopicOverride> = {};
  for (const [id, override] of Object.entries(input?.overrides ?? {})) {
    if (!id) continue;
    const add = normalizeTopics(override?.add);
    const remove = normalizeTopics(override?.remove);
    if (add.length || remove.length) overrides[id] = { add, remove };
  }

  return {
    schema_version: 1,
    updated_at: typeof input?.updated_at === 'string' ? input.updated_at : new Date().toISOString(),
    overrides,
  };
}

function topicOverrideApi(): Plugin {
  return {
    name: 'shader-topic-override-api',
    configureServer(server) {
      server.middlewares.use('/preview/api/topic-overrides', async (req, res) => {
        try {
          if (req.method === 'GET') {
            try {
              sendJson(res, 200, JSON.parse(await readFile(overridesFile, 'utf8')) as TopicOverrideFile);
            } catch {
              sendJson(res, 200, emptyOverrides);
            }
            return;
          }

          if (req.method !== 'POST') {
            sendJson(res, 405, { error: 'method_not_allowed' });
            return;
          }

          let body = '';
          req.setEncoding('utf8');
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', async () => {
            try {
              const payload = normalizeOverrides(JSON.parse(body) as Partial<TopicOverrideFile>);
              await mkdir(dirname(overridesFile), { recursive: true });
              await writeFile(overridesFile, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
              sendJson(res, 200, payload);
            } catch (err) {
              const message = err instanceof Error ? err.message : String(err);
              sendJson(res, 400, { error: message });
            }
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [topicOverrideApi()],
});
