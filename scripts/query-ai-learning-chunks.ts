import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import { tokenize } from '../src/knowledge/search.js';

type ChunkType = 'concept' | 'case' | 'comparison' | 'risk';

interface AiLearningChunk {
  schema_version: 1;
  chunk_id: string;
  chunk_type: ChunkType;
  title: string;
  language: 'zh';
  source_paths: string[];
  shader_ids: string[];
  source_urls: string[];
  topics: string[];
  learning_stage?: string;
  primary_chapter?: string;
  difficulty?: number;
  role?: string;
  preview_capability?: string;
  retrieval_intent: string[];
  searchable_text: string;
  payload: Record<string, unknown>;
}

interface ChunkFilters {
  type?: ChunkType;
  shader?: string;
  chapter?: string;
  stage?: string;
  preview?: string;
}

interface ScoredChunk {
  chunk: AiLearningChunk;
  score: number;
  matched_terms: string[];
}

const args = process.argv.slice(2);
const repoRoot = resolve(process.cwd());
const defaultChunkFile = 'curation/knowledge/generated/ai-learning-chunks.jsonl';

function getArgValue(name: string): string | undefined {
  const exactIndex = args.indexOf(name);
  if (exactIndex >= 0) return args[exactIndex + 1];

  const prefix = `${name}=`;
  const value = args.find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : undefined;
}

function hasFlag(name: string): boolean {
  return args.includes(name);
}

function parseChunkType(value: string | undefined): ChunkType | undefined {
  if (!value) return undefined;
  if (['concept', 'case', 'comparison', 'risk'].includes(value)) return value as ChunkType;
  throw new Error(`Invalid --type "${value}". Expected concept, case, comparison or risk.`);
}

function usage(): string {
  return [
    'Usage:',
    '  npm run knowledge:chunk-query -- --q="液态玻璃 折射" --limit=8',
    '  npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context',
    '  npm run knowledge:chunk-query -- --shader=Ms2SD1 --type=comparison --json',
    '  npm run knowledge:chunk-query -- --chapter=natural.water-ocean --type=case --limit=12',
    '',
    'Options:',
    '  --q <text>          Keyword query against chunk text, title, intent, topics and paths.',
    '  --type <type>       concept, case, comparison or risk.',
    '  --shader <id>       Filter chunks that reference a shader id.',
    '  --id <id>           Alias for --shader unless it matches a chunk_id.',
    '  --chunk-id <id>     Return one exact chunk id, e.g. case:Ms2SD1.',
    '  --chapter <id>      Filter by primary learning chapter, e.g. natural.water-ocean.',
    '  --stage <id>        Filter by learning stage.',
    '  --preview <status>  Filter by preview capability.',
    '  --limit <n>         Result count, default 10.',
    '  --context           Print a compact AI context pack.',
    '  --json              Print machine-readable JSON.',
    '  --file <path>       Override chunk JSONL file.',
  ].join('\n');
}

async function loadChunks(file = defaultChunkFile): Promise<AiLearningChunk[]> {
  const text = await readFile(resolve(repoRoot, file), 'utf8');
  return text
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => JSON.parse(line) as AiLearningChunk);
}

function normalize(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

function chunkHaystacks(chunk: AiLearningChunk): {
  title: string;
  strong: string;
  body: string;
} {
  return {
    title: normalize(chunk.title),
    strong: normalize([
      chunk.chunk_id,
      chunk.chunk_type,
      chunk.title,
      chunk.shader_ids.join(' '),
      chunk.topics.join(' '),
      chunk.primary_chapter ?? '',
      chunk.learning_stage ?? '',
      chunk.role ?? '',
      chunk.preview_capability ?? '',
      chunk.retrieval_intent.join(' '),
      chunk.source_paths.join(' '),
      chunk.source_urls.join(' '),
    ].join('\n')),
    body: normalize(chunk.searchable_text),
  };
}

function matchesFilters(chunk: AiLearningChunk, filters: ChunkFilters): boolean {
  if (filters.type && chunk.chunk_type !== filters.type) return false;
  if (filters.shader && !chunk.shader_ids.includes(filters.shader)) return false;
  if (filters.chapter && chunk.primary_chapter !== filters.chapter) return false;
  if (filters.stage && chunk.learning_stage !== filters.stage) return false;
  if (filters.preview && chunk.preview_capability !== filters.preview) return false;
  return true;
}

function scoreChunk(chunk: AiLearningChunk, query: string): ScoredChunk | undefined {
  const phrase = normalize(query);
  const tokens = tokenize(query);
  const matched = new Set<string>();
  let score = 0;
  const haystack = chunkHaystacks(chunk);

  if (phrase) {
    if (haystack.title.includes(phrase)) {
      score += 120;
      matched.add(phrase);
    }
    if (haystack.strong.includes(phrase)) {
      score += 80;
      matched.add(phrase);
    }
    if (haystack.body.includes(phrase)) {
      score += 35;
      matched.add(phrase);
    }
  }

  for (const token of tokens) {
    if (haystack.title.includes(token)) {
      score += 24;
      matched.add(token);
    }
    if (haystack.strong.includes(token)) {
      score += 14;
      matched.add(token);
    }
    if (haystack.body.includes(token)) {
      score += 5;
      matched.add(token);
    }
  }

  if (chunk.chunk_type === 'concept') score += 2;
  if (chunk.chunk_type === 'case') score += 1;
  if (matched.size === 0 && query) return undefined;

  return {
    chunk,
    score,
    matched_terms: [...matched].sort(),
  };
}

function queryChunks(
  chunks: AiLearningChunk[],
  options: {
    query?: string;
    chunkId?: string;
    filters: ChunkFilters;
    limit: number;
  },
): ScoredChunk[] {
  if (options.chunkId) {
    const chunkId = options.chunkId;
    return chunks
      .filter((chunk) => chunk.chunk_id === chunkId)
      .filter((chunk) => matchesFilters(chunk, options.filters))
      .map((chunk) => ({ chunk, score: 1000, matched_terms: [chunkId] }));
  }

  const filtered = chunks.filter((chunk) => matchesFilters(chunk, options.filters));
  const scored = options.query
    ? filtered
      .map((chunk) => scoreChunk(chunk, options.query ?? ''))
      .filter((item): item is ScoredChunk => Boolean(item))
    : filtered.map((chunk) => {
      let score = 1;
      const matched: string[] = [];
      if (options.filters.shader) {
        const shader = options.filters.shader;
        if (chunk.chunk_id === `${chunk.chunk_type}:${shader}`) {
          score += 200;
          matched.push(`chunk:${shader}`);
        }
        if (chunk.shader_ids[0] === shader) {
          score += 80;
          matched.push(`seed:${shader}`);
        } else if (chunk.shader_ids.includes(shader)) {
          score += 20;
          matched.push(`shader:${shader}`);
        }
      }
      return { chunk, score, matched_terms: matched };
    });

  return scored
    .sort((a, b) => b.score - a.score || a.chunk.chunk_type.localeCompare(b.chunk.chunk_type) || a.chunk.chunk_id.localeCompare(b.chunk.chunk_id))
    .slice(0, options.limit);
}

function compactPayloadSummary(chunk: AiLearningChunk): string | undefined {
  const payload = chunk.payload as {
    identity?: { zh_subtitle?: string; name?: string };
    implementation?: { summary?: string };
    learning?: { why_learn?: string };
    seed?: { summary?: string };
    preview?: { label?: string; notes?: string[] };
    document_kind?: string;
    excerpt?: string;
  };

  return payload.implementation?.summary
    ?? payload.learning?.why_learn
    ?? payload.seed?.summary
    ?? payload.preview?.notes?.[0]
    ?? payload.excerpt
    ?? payload.identity?.zh_subtitle;
}

function formatResult(result: ScoredChunk, index: number): string {
  const chunk = result.chunk;
  const shaderIds = chunk.shader_ids.slice(0, 8).join(', ') || 'n/a';
  const summary = compactPayloadSummary(chunk) ?? chunk.searchable_text;
  return [
    `${index + 1}. ${chunk.title} [${chunk.chunk_id}] score=${result.score.toFixed(1)}`,
    `   type: ${chunk.chunk_type}`,
    `   intent: ${chunk.retrieval_intent.join(' / ')}`,
    `   shaders: ${shaderIds}`,
    chunk.primary_chapter ? `   chapter: ${chunk.primary_chapter}` : '',
    chunk.preview_capability ? `   preview: ${chunk.preview_capability}` : '',
    `   paths: ${chunk.source_paths.slice(0, 3).join(', ') || 'n/a'}`,
    `   urls: ${chunk.source_urls.slice(0, 3).join(', ') || 'n/a'}`,
    `   summary: ${summary}`,
    `   matched: ${result.matched_terms.join(', ') || 'n/a'}`,
  ].filter(Boolean).join('\n');
}

function buildContextPack(results: ScoredChunk[], maxChars = 18_000): string {
  const parts: string[] = [];
  let total = 0;

  for (const result of results) {
    const chunk = result.chunk;
    const block = [
      `# ${chunk.title}`,
      `chunk_id: ${chunk.chunk_id}`,
      `type: ${chunk.chunk_type}`,
      chunk.primary_chapter ? `chapter: ${chunk.primary_chapter}` : undefined,
      chunk.learning_stage ? `stage: ${chunk.learning_stage}` : undefined,
      chunk.preview_capability ? `preview: ${chunk.preview_capability}` : undefined,
      `intent: ${chunk.retrieval_intent.join(' | ')}`,
      `shader_ids: ${chunk.shader_ids.join(', ') || 'n/a'}`,
      `source_paths: ${chunk.source_paths.join(', ') || 'n/a'}`,
      `source_urls: ${chunk.source_urls.join(', ') || 'n/a'}`,
      `summary: ${compactPayloadSummary(chunk) ?? chunk.searchable_text}`,
      `matched: ${result.matched_terms.join(', ') || 'n/a'}`,
    ].filter(Boolean).join('\n');

    if (total + block.length > maxChars && parts.length > 0) break;
    parts.push(block);
    total += block.length;
  }

  return parts.join('\n\n---\n\n');
}

async function main(): Promise<void> {
  const query = getArgValue('--q') ?? '';
  const rawId = getArgValue('--id');
  const explicitChunkId = getArgValue('--chunk-id');
  const chunks = await loadChunks(getArgValue('--file') ?? defaultChunkFile);
  const chunkId = explicitChunkId ?? (rawId?.includes(':') ? rawId : undefined);
  const shader = getArgValue('--shader') ?? (chunkId ? undefined : rawId);
  const limit = Math.max(1, Number(getArgValue('--limit') ?? 10));
  const filters: ChunkFilters = {
    type: parseChunkType(getArgValue('--type')),
    shader,
    chapter: getArgValue('--chapter'),
    stage: getArgValue('--stage'),
    preview: getArgValue('--preview'),
  };
  const asJson = hasFlag('--json');
  const asContext = hasFlag('--context');

  if (!query && !chunkId && !Object.values(filters).some(Boolean)) {
    console.log(usage());
    return;
  }

  const results = queryChunks(chunks, { query, chunkId, filters, limit });

  if (asJson) {
    console.log(JSON.stringify({
      query: query || undefined,
      chunk_id: chunkId,
      filters,
      count: results.length,
      results,
      context_pack: asContext ? buildContextPack(results) : undefined,
    }, null, 2));
    return;
  }

  if (asContext) {
    console.log(buildContextPack(results));
    return;
  }

  const header = [
    query ? `query="${query}"` : undefined,
    chunkId ? `chunk_id="${chunkId}"` : undefined,
    filters.type ? `type="${filters.type}"` : undefined,
    filters.shader ? `shader="${filters.shader}"` : undefined,
    filters.chapter ? `chapter="${filters.chapter}"` : undefined,
  ].filter(Boolean).join(' ');

  console.log(`AI learning chunk results ${header} count=${results.length}`);
  if (results.length === 0) return;
  console.log('');
  console.log(results.map(formatResult).join('\n\n'));
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
