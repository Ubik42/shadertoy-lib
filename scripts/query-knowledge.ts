import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

interface KnowledgeRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  source_url: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
  likes: number | null;
  shadertoy_tags: string[];
  topics: string[];
  preview_capability?: string;
  preview_capability_label?: string;
  preview_capability_notes?: string[];
  missing_media_inputs?: string[];
  unsupported_inputs?: string[];
  rights_flags: string[];
  original_description: string;
  visual_summary: string;
  code_understanding: string;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
  ai_context: string;
}

interface SearchRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  document_path: string;
  topics: string[];
  shadertoy_tags: string[];
  preview_capability?: string;
  summary: string;
}

interface SearchPosting {
  id: string;
  weight: number;
}

interface SearchIndex {
  schema_version: 1;
  records: SearchRecord[];
  terms: Record<string, SearchPosting[]>;
}

interface ScoredRecord {
  record: KnowledgeRecord;
  score: number;
  matched_terms: string[];
}

const repoRoot = resolve(process.cwd());
const args = process.argv.slice(2);
const stopWords = new Set([
  'the',
  'and',
  'for',
  'with',
  'this',
  'that',
  'from',
  'into',
  'using',
  'used',
  'shader',
  'shadertoy',
  'image',
  'pass',
]);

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

function tokenize(text: string): string[] {
  const raw = text.toLowerCase().match(/[a-z0-9][a-z0-9_+.#-]{1,}|[\u4e00-\u9fff]+/g) ?? [];
  const tokens: string[] = [];

  for (const part of raw) {
    if (/^[\u4e00-\u9fff]+$/.test(part)) {
      if (part.length <= 8) tokens.push(part);
      for (const size of [2, 3]) {
        for (let index = 0; index <= part.length - size; index += 1) tokens.push(part.slice(index, index + size));
      }
      continue;
    }

    const token = part.replace(/^[._-]+|[._-]+$/g, '');
    if (token.length >= 2 && !stopWords.has(token)) tokens.push(token);
  }

  return [...new Set(tokens)];
}

function expandToken(token: string): string[] {
  const variants = new Set([token]);

  if (/^transparen/.test(token)) {
    variants.add('transparent');
    variants.add('transparency');
  }
  if (/^refract/.test(token)) {
    variants.add('refraction');
    variants.add('refractive');
    variants.add('refract');
  }
  if (/^reflect/.test(token)) {
    variants.add('reflection');
    variants.add('reflective');
    variants.add('reflect');
  }
  if (/^raymarch/.test(token)) {
    variants.add('raymarch');
    variants.add('raymarching');
  }
  if (/^volum/.test(token)) {
    variants.add('volume');
    variants.add('volumetric');
  }
  if (token === 'music' || token === 'sound' || token === 'audio') {
    variants.add('music');
    variants.add('sound');
    variants.add('audio');
  }
  if (token === 'buffer' || token === 'feedback') {
    variants.add('buffer');
    variants.add('feedback');
    variants.add('multipass');
  }

  return [...variants];
}

function expandTokens(tokens: string[]): string[] {
  return [...new Set(tokens.flatMap(expandToken))];
}

function normalizeText(value: string): string {
  return value.toLowerCase().replace(/\s+/g, ' ').trim();
}

function recordSearchText(record: KnowledgeRecord): string {
  return normalizeText([
    record.id,
    record.name,
    record.zh_subtitle ?? '',
    record.author,
    record.topics.join(' '),
    record.shadertoy_tags.join(' '),
    record.preview_capability ?? '',
    record.preview_capability_label ?? '',
    (record.preview_capability_notes ?? []).join(' '),
    (record.missing_media_inputs ?? []).join(' '),
    (record.unsupported_inputs ?? []).join(' '),
    record.original_description,
    record.rewritten_summary,
    record.visual_summary,
    record.code_understanding,
    record.reusable_tips.join(' '),
    record.limitations.join(' '),
  ].join('\n'));
}

function usage(): string {
  return [
    'Usage:',
    '  npm run knowledge:query -- --q="raymarching tunnel" --limit=8',
    '  npm run knowledge:query -- --topic=raymarching-sdf --limit=12',
    '  npm run knowledge:query -- --id=XtyGWD --json',
    '',
    'Options:',
    '  --q <text>        Keyword query.',
    '  --topic <id>     Filter to a normalized topic.',
    '  --id <shaderId>  Return one shader record.',
    '  --limit <n>      Result count, default 10.',
    '  --json           Print machine-readable JSON.',
  ].join('\n');
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, file), 'utf8')) as T;
}

function scoreQuery(
  query: string,
  index: SearchIndex,
  recordById: Map<string, KnowledgeRecord>,
  topic?: string,
): ScoredRecord[] {
  const tokens = expandTokens(tokenize(query));
  const scores = new Map<string, { score: number; terms: Set<string> }>();

  for (const token of tokens) {
    for (const posting of index.terms[token] ?? []) {
      const current = scores.get(posting.id) ?? { score: 0, terms: new Set<string>() };
      current.score += posting.weight;
      current.terms.add(token);
      scores.set(posting.id, current);
    }
  }

  const phrase = normalizeText(query);
  for (const record of recordById.values()) {
    if (topic && !record.topics.includes(topic)) continue;
    const haystack = recordSearchText(record);
    const current = scores.get(record.id) ?? { score: 0, terms: new Set<string>() };
    let changed = false;

    if (phrase && haystack.includes(phrase)) {
      current.score += record.name.toLowerCase().includes(phrase) ? 80 : 35;
      current.terms.add(phrase);
      changed = true;
    }

    for (const token of tokens) {
      if (!haystack.includes(token)) continue;
      current.score += record.name.toLowerCase().includes(token) ? 8 : 3;
      current.terms.add(token);
      changed = true;
    }

    if (changed) scores.set(record.id, current);
  }

  return [...scores.entries()]
    .map(([id, score]) => {
      const record = recordById.get(id);
      if (!record) return undefined;
      if (topic && !record.topics.includes(topic)) return undefined;
      return { record, score: score.score, matched_terms: [...score.terms].sort() };
    })
    .filter((item): item is ScoredRecord => Boolean(item))
    .sort((a, b) => b.score - a.score || (b.record.likes ?? 0) - (a.record.likes ?? 0) || a.record.sequence - b.record.sequence);
}

function scoreTopic(records: KnowledgeRecord[], topic: string): ScoredRecord[] {
  return records
    .filter((record) => record.topics.includes(topic))
    .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0) || a.sequence - b.sequence)
    .map((record) => ({ record, score: record.likes ?? 0, matched_terms: [topic] }));
}

function formatResult(result: ScoredRecord, index: number): string {
  const record = result.record;
  const likes = record.likes === null ? 'n/a' : String(record.likes);
  const tips = record.reusable_tips.slice(0, 2).map((tip) => `      - ${tip}`).join('\n');
  const limits = record.limitations.slice(0, 1).map((limit) => `      - ${limit}`).join('\n');
  return [
    `${index + 1}. ${record.name} [${record.id}] score=${result.score.toFixed(1)} likes=${likes}`,
    record.zh_subtitle ? `   subtitle: ${record.zh_subtitle}` : '',
    `   author: ${record.author}`,
    `   topics: ${record.topics.join(', ')}`,
    `   tags: ${record.shadertoy_tags.join(', ') || 'n/a'}`,
    record.preview_capability_label ? `   preview: ${record.preview_capability_label}` : '',
    `   doc: ${record.document_path}`,
    `   render: ${record.render_sample || 'n/a'}`,
    `   source: ${record.local_folder}`,
    `   summary: ${record.rewritten_summary || record.visual_summary || 'n/a'}`,
    tips ? `   reusable:\n${tips}` : '',
    limits ? `   limitation:\n${limits}` : '',
    `   matched: ${result.matched_terms.join(', ')}`,
  ].filter(Boolean).join('\n');
}

async function main(): Promise<void> {
  const query = getArgValue('--q') ?? '';
  const topic = getArgValue('--topic');
  const id = getArgValue('--id');
  const limit = Math.max(1, Number(getArgValue('--limit') ?? 10));
  const asJson = hasFlag('--json');

  if (!query && !topic && !id) {
    console.log(usage());
    return;
  }

  const records = await readJson<KnowledgeRecord[]>('curation/knowledge/generated/shader-index.json');
  const index = await readJson<SearchIndex>('curation/knowledge/generated/search-index.json');
  const recordById = new Map(records.map((record) => [record.id, record]));

  let results: ScoredRecord[];
  if (id) {
    const record = recordById.get(id);
    results = record ? [{ record, score: 1000, matched_terms: [id] }] : [];
  } else if (query) {
    results = scoreQuery(query, index, recordById, topic).slice(0, limit);
  } else if (topic) {
    results = scoreTopic(records, topic).slice(0, limit);
  } else {
    results = [];
  }

  if (asJson) {
    console.log(JSON.stringify({
      query: query || undefined,
      topic,
      id,
      count: results.length,
      results,
    }, null, 2));
    return;
  }

  const header = [
    query ? `query="${query}"` : undefined,
    topic ? `topic="${topic}"` : undefined,
    id ? `id="${id}"` : undefined,
  ].filter(Boolean).join(' ');

  console.log(`Knowledge results ${header} count=${results.length}`);
  if (results.length === 0) return;
  console.log('');
  console.log(results.map(formatResult).join('\n\n'));
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
