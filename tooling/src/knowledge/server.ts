import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { URL } from 'node:url';
import {
  type KnowledgeFilters,
  type KnowledgeQuery,
  type KnowledgeRecord,
  type KnowledgeStore,
  type ScoredRecord,
  buildContextPack,
  loadKnowledgeStore,
  matchesFilters,
  queryKnowledge,
  relatedShaders,
  summarizeTopics,
  toCompactContext,
} from './search.js';

export interface KnowledgeServerOptions {
  host?: string;
  port?: number;
  store?: KnowledgeStore;
}

export interface RunningKnowledgeServer {
  server: Server;
  host: string;
  port: number;
  store: KnowledgeStore;
  endpoints: string[];
}

function parseBool(raw: string | null | undefined): boolean | undefined {
  const value = raw?.trim().toLowerCase();
  if (!value) return undefined;
  if (['1', 'true', 'yes', 'y'].includes(value)) return true;
  if (['0', 'false', 'no', 'n'].includes(value)) return false;
  return undefined;
}

function parseIntParam(raw: string | null | undefined, fallback: number): number {
  const parsed = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function stringField(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

function boolField(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') return parseBool(value);
  return undefined;
}

function numberField(value: unknown, fallback: number): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return Math.floor(value);
  if (typeof value === 'string') return parseIntParam(value, fallback);
  return fallback;
}

function parseFilters(url: URL): KnowledgeFilters {
  const rights = url.searchParams.get('rights')
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    topic: url.searchParams.get('topic') ?? undefined,
    hasSource: parseBool(url.searchParams.get('has_source') ?? url.searchParams.get('has-source')),
    hasRender: parseBool(url.searchParams.get('has_render') ?? url.searchParams.get('has-render')),
    audio: parseBool(url.searchParams.get('audio')),
    preview: url.searchParams.get('preview') ?? undefined,
    rights,
  };
}

function filtersFromBody(body: Record<string, unknown>): KnowledgeFilters {
  const rawFilters = typeof body.filters === 'object' && body.filters !== null
    ? body.filters as Record<string, unknown>
    : body;

  const rightsRaw = rawFilters.rights;
  const rights = Array.isArray(rightsRaw)
    ? rightsRaw.filter((item): item is string => typeof item === 'string')
    : typeof rightsRaw === 'string'
      ? rightsRaw.split(',').map((item) => item.trim()).filter(Boolean)
      : undefined;

  return {
    topic: stringField(rawFilters.topic),
    hasSource: boolField(rawFilters.hasSource ?? rawFilters.has_source),
    hasRender: boolField(rawFilters.hasRender ?? rawFilters.has_render),
    audio: boolField(rawFilters.audio),
    preview: stringField(rawFilters.preview),
    rights,
  };
}

function queryFromUrl(url: URL): KnowledgeQuery {
  const topic = url.searchParams.get('topic') ?? undefined;
  return {
    q: url.searchParams.get('q') ?? undefined,
    topic,
    id: url.searchParams.get('id') ?? undefined,
    limit: parseIntParam(url.searchParams.get('limit'), 10),
    filters: parseFilters(url),
  };
}

function queryFromBody(body: Record<string, unknown>): KnowledgeQuery {
  const topic = stringField(body.topic);
  return {
    q: stringField(body.q ?? body.query),
    topic,
    id: stringField(body.id),
    limit: numberField(body.limit, 10),
    filters: {
      ...filtersFromBody(body),
      topic,
    },
  };
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body, null, 2);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(payload);
}

function sendText(res: ServerResponse, status: number, body: string): void {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(body);
}

function sendNotFound(res: ServerResponse): void {
  sendJson(res, 404, { error: 'not_found' });
}

function serializeResult(result: ScoredRecord, full: boolean): unknown {
  return {
    score: result.score,
    matched_terms: result.matched_terms,
    record: full ? result.record : toCompactContext(result.record),
  };
}

function scoredByIds(
  records: Map<string, KnowledgeRecord>,
  ids: string[],
  filters: KnowledgeFilters,
): ScoredRecord[] {
  return ids
    .map((id, index) => {
      const record = records.get(id);
      if (!record || !matchesFilters(record, filters)) return undefined;
      return { record, score: 1000 - index, matched_terms: [id] };
    })
    .filter((item): item is ScoredRecord => Boolean(item));
}

async function readBody(req: IncomingMessage, maxBytes = 1024 * 1024): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;

  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.byteLength;
    if (size > maxBytes) throw new Error('Request body is too large');
    chunks.push(buffer);
  }

  return Buffer.concat(chunks).toString('utf8');
}

function parseJsonBody(raw: string): Record<string, unknown> {
  if (!raw.trim()) return {};
  const parsed = JSON.parse(raw) as unknown;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('JSON body must be an object');
  }
  return parsed as Record<string, unknown>;
}

export function knowledgeEndpoints(host: string, port: number): string[] {
  const base = `http://${host}:${port}`;
  return [
    `${base}/health`,
    `${base}/search?q=liquid%20glass%20refraction&limit=8`,
    `${base}/search?topic=raymarching-sdf&has_render=true&limit=12`,
    `${base}/shader/Ms2SD1`,
    `${base}/related/Ms2SD1?limit=8&context=true`,
    `${base}/topics`,
    `${base}/context?q=ocean%20water&limit=5`,
  ];
}

export function createKnowledgeRequestHandler(
  store: KnowledgeStore,
  host: string,
  getPort: () => number,
): (req: IncomingMessage, res: ServerResponse) => Promise<void> {
  const topics = summarizeTopics(store.records);

  return async (req: IncomingMessage, res: ServerResponse): Promise<void> => {
    try {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        });
        res.end();
        return;
      }

      const url = new URL(req.url ?? '/', `http://${req.headers.host ?? `${host}:${getPort()}`}`);
      const postContext = req.method === 'POST' && url.pathname === '/context';

      if (req.method !== 'GET' && !postContext) {
        sendJson(res, 405, { error: 'method_not_allowed' });
        return;
      }

      if (url.pathname === '/' || url.pathname === '/health') {
        sendJson(res, 200, {
          ok: true,
          records: store.records.length,
          search_records: store.index.records.length,
          topics: topics.length,
          endpoints: knowledgeEndpoints(host, getPort()),
        });
        return;
      }

      if (url.pathname === '/topics') {
        sendJson(res, 200, { count: topics.length, topics });
        return;
      }

      if (url.pathname.startsWith('/shader/')) {
        const id = decodeURIComponent(url.pathname.slice('/shader/'.length));
        const record = store.recordById.get(id);
        if (!record) {
          sendNotFound(res);
          return;
        }

        const full = parseBool(url.searchParams.get('full')) === true;
        sendJson(res, 200, {
          id,
          record: full ? record : toCompactContext(record),
        });
        return;
      }

      if (url.pathname.startsWith('/related/')) {
        const id = decodeURIComponent(url.pathname.slice('/related/'.length));
        const full = parseBool(url.searchParams.get('full')) === true;
        const includeContext = parseBool(url.searchParams.get('context')) === true;
        const results = relatedShaders(store, {
          id,
          limit: parseIntParam(url.searchParams.get('limit'), 10),
          filters: parseFilters(url),
        });
        sendJson(res, 200, {
          id,
          filters: parseFilters(url),
          count: results.length,
          results: results.map((result) => serializeResult(result, full)),
          context_pack: includeContext ? buildContextPack(results) : undefined,
        });
        return;
      }

      if (url.pathname === '/search') {
        const full = parseBool(url.searchParams.get('full')) === true;
        const includeContext = parseBool(url.searchParams.get('context')) === true;
        const query = queryFromUrl(url);
        const results = queryKnowledge(store, query);
        sendJson(res, 200, {
          query: query.q,
          topic: query.topic,
          id: query.id,
          filters: query.filters,
          count: results.length,
          results: results.map((result) => serializeResult(result, full)),
          context_pack: includeContext ? buildContextPack(results) : undefined,
        });
        return;
      }

      if (url.pathname === '/context') {
        if (req.method === 'POST') {
          const body = parseJsonBody(await readBody(req));
          const ids = Array.isArray(body.ids)
            ? body.ids.filter((item): item is string => typeof item === 'string')
            : [];
          const filters = filtersFromBody(body);
          const results = ids.length
            ? scoredByIds(store.recordById, ids, filters)
            : queryKnowledge(store, queryFromBody(body));
          const maxChars = numberField(body.max_chars ?? body.maxChars, 16_000);
          sendJson(res, 200, {
            task: stringField(body.task),
            count: results.length,
            results: results.map((result) => serializeResult(result, false)),
            context_pack: buildContextPack(results, maxChars),
          });
          return;
        }

        const maxChars = parseIntParam(url.searchParams.get('max_chars'), 16_000);
        const results = queryKnowledge(store, queryFromUrl(url));
        sendText(res, 200, buildContextPack(results, maxChars));
        return;
      }

      sendNotFound(res);
    } catch (error) {
      sendJson(res, 500, {
        error: 'internal_error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  };
}

export async function startKnowledgeServer(
  options: KnowledgeServerOptions = {},
): Promise<RunningKnowledgeServer> {
  const host = options.host ?? '127.0.0.1';
  const requestedPort = options.port ?? 8765;
  const store = options.store ?? await loadKnowledgeStore();
  let actualPort = requestedPort;
  const server = createServer(createKnowledgeRequestHandler(store, host, () => actualPort));

  await new Promise<void>((resolve) => {
    server.listen(requestedPort, host, resolve);
  });

  const address = server.address();
  if (address && typeof address === 'object') actualPort = address.port;

  return {
    server,
    host,
    port: actualPort,
    store,
    endpoints: knowledgeEndpoints(host, actualPort),
  };
}
