import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export interface KnowledgeRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  source_url: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
  render_available?: boolean;
  source_available?: boolean;
  source_files?: string[];
  likes: number | null;
  shadertoy_tags: string[];
  topics: string[];
  pass_types?: Record<string, number>;
  input_types?: Record<string, number>;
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

export interface SearchRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  document_path: string;
  topics: string[];
  shadertoy_tags: string[];
  preview_capability?: string;
  summary: string;
}

export interface SearchPosting {
  id: string;
  weight: number;
}

export interface SearchIndex {
  schema_version: 1;
  records: SearchRecord[];
  terms: Record<string, SearchPosting[]>;
}

export interface ScoredRecord {
  record: KnowledgeRecord;
  score: number;
  matched_terms: string[];
}

export interface KnowledgeFilters {
  topic?: string;
  hasSource?: boolean;
  hasRender?: boolean;
  audio?: boolean;
  preview?: string;
  rights?: string[];
}

export interface KnowledgeQuery {
  q?: string;
  topic?: string;
  id?: string;
  limit?: number;
  filters?: KnowledgeFilters;
}

export interface KnowledgeStore {
  records: KnowledgeRecord[];
  index: SearchIndex;
  recordById: Map<string, KnowledgeRecord>;
}

export interface TopicSummary {
  id: string;
  count: number;
}

export interface CompactShaderContext {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  source_url: string;
  topics: string[];
  shadertoy_tags: string[];
  preview_capability?: string;
  preview_capability_label?: string;
  likes: number | null;
  summary: string;
  visual_summary: string;
  code_understanding: string;
  reusable_tips: string[];
  limitations: string[];
  paths: {
    document_path: string;
    local_folder: string;
    render_sample: string;
    source_files: string[];
  };
}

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

async function readJson<T>(repoRoot: string, file: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, file), 'utf8')) as T;
}

export async function loadKnowledgeStore(
  repoRoot = process.cwd(),
  generatedDir = 'curation/knowledge/generated',
): Promise<KnowledgeStore> {
  const records = await readJson<KnowledgeRecord[]>(
    repoRoot,
    `${generatedDir}/shader-index.json`,
  );
  const index = await readJson<SearchIndex>(repoRoot, `${generatedDir}/search-index.json`);
  return {
    records,
    index,
    recordById: new Map(records.map((record) => [record.id, record])),
  };
}

export function tokenize(text: string): string[] {
  const raw = text.toLowerCase().match(/[a-z0-9][a-z0-9_+.#-]{1,}|[\u4e00-\u9fff]+/g) ?? [];
  const tokens: string[] = [];

  for (const part of raw) {
    if (/^[\u4e00-\u9fff]+$/.test(part)) {
      if (part.length <= 8) tokens.push(part);
      for (const size of [2, 3]) {
        for (let index = 0; index <= part.length - size; index += 1) {
          tokens.push(part.slice(index, index + size));
        }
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

function hasAudio(record: KnowledgeRecord): boolean {
  const passTypes = record.pass_types ?? {};
  const inputTypes = record.input_types ?? {};
  return Boolean(
    (passTypes.sound ?? 0) > 0 ||
      (inputTypes.music ?? 0) > 0 ||
      (inputTypes.musicstream ?? 0) > 0 ||
      (inputTypes.mic ?? 0) > 0 ||
      record.topics.includes('audio-sound'),
  );
}

export function matchesFilters(record: KnowledgeRecord, filters: KnowledgeFilters = {}): boolean {
  if (filters.topic && !record.topics.includes(filters.topic)) return false;
  if (filters.hasSource === true && record.source_available === false) return false;
  if (filters.hasRender === true && record.render_available === false) return false;
  if (filters.audio === true && !hasAudio(record)) return false;
  if (filters.preview && record.preview_capability !== filters.preview) return false;
  if (filters.rights?.length && !filters.rights.every((flag) => record.rights_flags.includes(flag))) {
    return false;
  }
  return true;
}

export function scoreQuery(
  query: string,
  store: KnowledgeStore,
  filters: KnowledgeFilters = {},
): ScoredRecord[] {
  const tokens = expandTokens(tokenize(query));
  const scores = new Map<string, { score: number; terms: Set<string> }>();

  for (const token of tokens) {
    for (const posting of store.index.terms[token] ?? []) {
      const current = scores.get(posting.id) ?? { score: 0, terms: new Set<string>() };
      current.score += posting.weight;
      current.terms.add(token);
      scores.set(posting.id, current);
    }
  }

  const phrase = normalizeText(query);
  for (const record of store.records) {
    if (!matchesFilters(record, filters)) continue;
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
      const record = store.recordById.get(id);
      if (!record || !matchesFilters(record, filters)) return undefined;
      return { record, score: score.score, matched_terms: [...score.terms].sort() };
    })
    .filter((item): item is ScoredRecord => Boolean(item))
    .sort(sortScoredRecords);
}

export function scoreTopic(
  records: KnowledgeRecord[],
  topic: string,
  filters: KnowledgeFilters = {},
): ScoredRecord[] {
  return records
    .filter((record) => record.topics.includes(topic))
    .filter((record) => matchesFilters(record, { ...filters, topic: undefined }))
    .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0) || a.sequence - b.sequence)
    .map((record) => ({ record, score: record.likes ?? 0, matched_terms: [topic] }));
}

export function queryKnowledge(store: KnowledgeStore, options: KnowledgeQuery): ScoredRecord[] {
  const limit = Math.max(1, options.limit ?? 10);
  const filters = {
    ...options.filters,
    topic: options.topic ?? options.filters?.topic,
  };

  if (options.id) {
    const record = store.recordById.get(options.id);
    return record && matchesFilters(record, filters)
      ? [{ record, score: 1000, matched_terms: [options.id] }]
      : [];
  }

  if (options.q) return scoreQuery(options.q, store, filters).slice(0, limit);
  if (options.topic) return scoreTopic(store.records, options.topic, filters).slice(0, limit);

  return store.records
    .filter((record) => matchesFilters(record, filters))
    .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0) || a.sequence - b.sequence)
    .slice(0, limit)
    .map((record) => ({ record, score: record.likes ?? 0, matched_terms: [] }));
}

function sortScoredRecords(a: ScoredRecord, b: ScoredRecord): number {
  return b.score - a.score || (b.record.likes ?? 0) - (a.record.likes ?? 0) || a.record.sequence - b.record.sequence;
}

export function summarizeTopics(records: KnowledgeRecord[]): TopicSummary[] {
  const counts = new Map<string, number>();
  for (const record of records) {
    for (const topic of record.topics) counts.set(topic, (counts.get(topic) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([id, count]) => ({ id, count }))
    .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
}

export function toCompactContext(record: KnowledgeRecord): CompactShaderContext {
  return {
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    author: record.author,
    source_url: record.source_url,
    topics: record.topics,
    shadertoy_tags: record.shadertoy_tags,
    preview_capability: record.preview_capability,
    preview_capability_label: record.preview_capability_label,
    likes: record.likes,
    summary: record.rewritten_summary || record.visual_summary || record.original_description,
    visual_summary: record.visual_summary,
    code_understanding: record.code_understanding,
    reusable_tips: record.reusable_tips,
    limitations: record.limitations,
    paths: {
      document_path: record.document_path,
      local_folder: record.local_folder,
      render_sample: record.render_sample,
      source_files: record.source_files ?? [],
    },
  };
}

export function buildContextPack(results: ScoredRecord[], maxChars = 16_000): string {
  const chunks: string[] = [];
  let total = 0;

  for (const result of results) {
    const record = result.record;
    const chunk = [
      `# ${record.name} (${record.id})`,
      record.zh_subtitle ? `subtitle: ${record.zh_subtitle}` : undefined,
      `url: ${record.source_url}`,
      `topics: ${record.topics.join(', ')}`,
      `preview: ${record.preview_capability_label ?? record.preview_capability ?? 'unknown'}`,
      `summary: ${record.rewritten_summary || record.visual_summary || record.original_description}`,
      record.reusable_tips.length ? `tips: ${record.reusable_tips.join(' | ')}` : undefined,
      record.limitations.length ? `limitations: ${record.limitations.join(' | ')}` : undefined,
      `doc: ${record.document_path}`,
      record.source_files?.length ? `source: ${record.source_files.join(', ')}` : `source: ${record.local_folder}`,
      record.render_sample ? `render: ${record.render_sample}` : undefined,
    ].filter(Boolean).join('\n');

    if (total + chunk.length > maxChars && chunks.length > 0) break;
    chunks.push(chunk);
    total += chunk.length;
  }

  return chunks.join('\n\n---\n\n');
}
