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
  deep_status?: string;
  rights_flags: string[];
  original_description: string;
  visual_summary: string;
  code_understanding: string;
  code_explanation_sections?: Array<{ heading: string; content: string }>;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
  second_pass_review?: string;
  quality_audit?: string;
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

export interface RelatedQuery {
  id: string;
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
  second_pass_review?: string;
  quality_audit?: string;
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

const relatedChineseTerms = new Set([
  '海面',
  '水面',
  '海洋',
  '水体',
  '液体',
  '波浪',
  '泡沫',
  '岸线',
  '折射',
  '反射',
  '玻璃',
  '棱镜',
  '多面体',
  '透明',
  '云层',
  '体积云',
  '体积',
  '散射',
  '烟雾',
  '火焰',
  '地形',
  '高度场',
  '分形',
  '反馈',
  '音频',
  '噪声',
  '法线',
  '距离场',
  '路径追踪',
  '光照',
  '材质',
  '后期',
  '色散',
]);

const relatedChineseStopWords = new Set([
  '一个',
  '这个',
  '截图',
  '本地',
  '画面',
  '适合',
  '学习',
  '程序',
  '它用',
  '再用',
  '通过',
  '形成',
  '不是',
  '没有',
  '可信',
  '明显',
]);

const domainTokenExpansions: Record<string, string[]> = {
  '体积光': ['volumetric', 'volume', 'scattering', 'godrays', 'lighting-materials', 'volumetric-clouds'],
  '云海': ['cloud', 'clouds', 'volumetric', 'volumetric-clouds', 'scattering'],
  '云层': ['cloud', 'clouds', 'volumetric-clouds'],
  '体积云': ['cloud', 'clouds', 'volumetric', 'volumetric-clouds'],
  '散射': ['scattering', 'subsurface', 'volumetric', 'lighting-materials'],
  '雾': ['fog', 'mist', 'volumetric'],
  '烟': ['smoke', 'volumetric'],
  '火': ['fire', 'flame', 'energy', 'space-energy'],
  '火焰': ['fire', 'flame', 'smoke', 'volumetric'],
  '海': ['sea', 'ocean', 'water'],
  '海面': ['sea', 'ocean', 'water', 'waves', 'water-terrain-nature'],
  '水面': ['water', 'waves', 'reflection', 'refraction'],
  '水体': ['water', 'liquid', 'refraction', 'subsurface'],
  '液体': ['liquid', 'water', 'fluid', 'refraction'],
  '流体': ['fluid', 'simulation', 'simulation-fluid', 'water'],
  '玻璃': ['glass', 'transparent', 'transparency', 'refraction', 'reflection'],
  '液态玻璃': ['liquid', 'glass', 'refraction', 'transparent', 'dispersion'],
  '磨砂玻璃': ['frosted', 'glass', 'blur', 'masking'],
  '折射': ['refraction', 'refractive', 'refract', 'transparent', 'glass'],
  '反射': ['reflection', 'reflective', 'reflect', 'mirror', 'fresnel'],
  '色散': ['dispersion', 'chromatic', 'aberration', 'refraction'],
  '角色': ['character', 'girl', 'human', 'face', 'body', 'creature-character'],
  '人物': ['character', 'girl', 'human', 'face', 'body', 'creature-character'],
  '卡通': ['cartoon', 'toon', 'stylized', 'character', 'girl'],
  '可爱': ['cartoon', 'character', 'creature', 'girl'],
  '地形': ['terrain', 'landscape', 'heightfield', 'height-field', 'water-terrain-nature'],
  '山': ['mountain', 'terrain', 'landscape'],
  '森林': ['forest', 'tree', 'terrain', 'water-terrain-nature'],
  '分形': ['fractal', 'folding', 'fractal-folding'],
  '反馈': ['feedback', 'buffer', 'multipass', 'multi-pass-feedback'],
  '音频': ['audio', 'sound', 'music', 'audio-sound'],
  toon: ['cartoon', 'stylized', 'character', 'girl', 'creature-character'],
  cartoon: ['toon', 'stylized', 'character', 'girl', 'creature-character'],
  character: ['girl', 'human', 'face', 'body', 'creature-character', 'cartoon'],
  creature: ['character', 'creature-character', 'body'],
  terrain: ['heightfield', 'height-field', 'landscape', 'mountain', 'water-terrain-nature'],
  ocean: ['sea', 'water', 'waves', 'seascape', 'water-terrain-nature'],
  sea: ['ocean', 'water', 'waves', 'seascape', 'water-terrain-nature'],
  water: ['ocean', 'sea', 'waves', 'liquid', 'fluid', 'water-terrain-nature'],
  cloud: ['clouds', 'volumetric', 'volumetric-clouds', 'scattering'],
  clouds: ['cloud', 'volumetric', 'volumetric-clouds', 'scattering'],
  fire: ['flame', 'smoke', 'volumetric', 'space-energy'],
  flame: ['fire', 'smoke', 'volumetric', 'space-energy'],
  glass: ['transparent', 'transparency', 'refraction', 'reflection', 'frosted'],
  liquid: ['water', 'fluid', 'refraction'],
  fluid: ['liquid', 'water', 'simulation-fluid'],
};

async function readJson<T>(repoRoot: string, file: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, file), 'utf8')) as T;
}

export async function loadKnowledgeStore(
  repoRoot = process.cwd(),
  generatedDir = 'curation/02-知识系统/机器索引',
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

  for (const alias of domainTokenExpansions[token] ?? []) variants.add(alias);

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
    (record.code_explanation_sections ?? []).map((section) => `${section.heading}\n${section.content}`).join('\n'),
    record.code_understanding,
    record.reusable_tips.join(' '),
    record.limitations.join(' '),
    record.second_pass_review ?? '',
    record.quality_audit ?? '',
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

function incrementScore(
  current: { score: number; terms: Set<string> },
  term: string,
  weight: number,
): void {
  current.score += weight;
  current.terms.add(term);
}

function countMapOverlap(
  seed: Record<string, number> | undefined,
  candidate: Record<string, number> | undefined,
  prefix: string,
  weight: number,
  current: { score: number; terms: Set<string> },
): void {
  if (!seed || !candidate) return;
  for (const key of Object.keys(seed)) {
    if (!candidate[key]) continue;
    incrementScore(current, `${prefix}:${key}`, weight * Math.min(seed[key] ?? 1, candidate[key] ?? 1));
  }
}

function semanticTokens(record: KnowledgeRecord): Set<string> {
  const tokens = tokenize([
    record.name,
    record.zh_subtitle ?? '',
    record.shadertoy_tags.join(' '),
    record.rewritten_summary,
    record.visual_summary,
  ].join('\n'));

  return new Set(tokens.filter((token) => {
    if (!/^[\u4e00-\u9fff]+$/.test(token)) return token.length >= 4;
    return !relatedChineseStopWords.has(token) && relatedChineseTerms.has(token);
  }));
}

export function relatedShaders(store: KnowledgeStore, options: RelatedQuery): ScoredRecord[] {
  const seed = store.recordById.get(options.id);
  if (!seed) return [];

  const limit = Math.max(1, options.limit ?? 10);
  const filters = options.filters ?? {};
  const scored: ScoredRecord[] = [];
  const seedTokens = semanticTokens(seed);

  for (const candidate of store.records) {
    if (candidate.id === seed.id || !matchesFilters(candidate, filters)) continue;

    const current = { score: 0, terms: new Set<string>() };

    for (const topic of seed.topics) {
      if (candidate.topics.includes(topic)) incrementScore(current, `topic:${topic}`, 8);
    }

    for (const tag of seed.shadertoy_tags) {
      if (candidate.shadertoy_tags.includes(tag)) incrementScore(current, `tag:${tag}`, 30);
    }

    const candidateTokens = semanticTokens(candidate);
    for (const token of seedTokens) {
      if (!candidateTokens.has(token)) continue;
      incrementScore(current, `term:${token}`, 2);
    }

    countMapOverlap(seed.pass_types, candidate.pass_types, 'pass', 3, current);
    countMapOverlap(seed.input_types, candidate.input_types, 'input', 3, current);

    if (seed.preview_capability && seed.preview_capability === candidate.preview_capability) {
      incrementScore(current, `preview:${seed.preview_capability}`, 3);
    }
    if (seed.author && seed.author === candidate.author) {
      incrementScore(current, `author:${seed.author}`, 6);
    }
    if (seed.deep_status && seed.deep_status === candidate.deep_status) {
      incrementScore(current, `status:${seed.deep_status}`, 2);
    }

    const likesBoost = Math.log10(Math.max(1, (candidate.likes ?? 0) + 1));
    current.score += likesBoost;

    if (current.terms.size > 0) {
      scored.push({
        record: candidate,
        score: current.score,
        matched_terms: [...current.terms].sort(),
      });
    }
  }

  return scored.sort(sortScoredRecords).slice(0, limit);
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
    second_pass_review: record.second_pass_review,
    quality_audit: record.quality_audit,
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
      record.second_pass_review ? `second_pass_review: ${record.second_pass_review}` : undefined,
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
