import { ShadertoyRenderer } from '@reindernijhoff/shadertoy';
import type { RuntimeMediaStatus, ShadertoyShader } from '@reindernijhoff/shadertoy';
import { ShaderSoundPlayer } from './sound-player';

interface CatalogFile {
  total: number;
  shaders: CatalogEntry[];
}

interface CatalogEntry {
  id: string;
  folder: string;
  name: string;
  likes: number;
  views: number;
  author: string;
  tags: string[];
  url?: string;
  thumbnail?: string;
}

interface MetaFile {
  description?: string;
  passes?: Array<{ type: string; inputs?: Array<{ type: string }> }>;
}

interface KnowledgeRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  source_url: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
  source_files: string[];
  topics: string[];
  shadertoy_tags: string[];
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  pass_names: string[];
  preview_capability?: PreviewCapabilityStatus;
  preview_capability_label?: string;
  preview_capability_notes?: string[];
  missing_media_inputs?: string[];
  unsupported_inputs?: string[];
  deep_status: string;
  rights_flags: string[];
  original_description: string;
  visual_summary: string;
  code_understanding: string;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
}

interface SubtitleFile {
  total: number;
  subtitles: SubtitleRecord[];
}

interface SubtitleRecord {
  id: string;
  name: string;
  zh_subtitle: string;
  source: 'deep-summary' | 'metadata-rules';
  author: string;
  likes: number | null;
  tags: string[];
  topics: string[];
  document_path?: string;
  local_folder: string;
}

type PreviewCapabilityStatus =
  | 'complete'
  | 'visual-only'
  | 'missing-media'
  | 'unsupported-audio'
  | 'unsupported-video'
  | 'unsupported-volume';

interface PreviewCapabilityRecord {
  id: string;
  name: string;
  local_folder: string;
  status: PreviewCapabilityStatus;
  label: string;
  severity: 'ok' | 'warning' | 'blocked';
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  supported_inputs: string[];
  unsupported_inputs: string[];
  missing_media_inputs: string[];
  notes: string[];
}

interface PreviewCapabilityFile {
  schema_version?: 1;
  generated_at?: string;
  total: number;
  counts: Record<PreviewCapabilityStatus, number>;
  capabilities: PreviewCapabilityRecord[];
}

interface RelatedShaderRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  score: number;
  matched_terms: string[];
  topics: string[];
  source_url: string;
  document_path: string;
}

interface RelatedIndexEntry {
  id: string;
  name: string;
  zh_subtitle?: string;
  related: RelatedShaderRecord[];
}

interface RelatedIndexFile {
  schema_version: 1;
  generated_at: string;
  total: number;
  related_per_shader: number;
  entries: RelatedIndexEntry[];
}

type MediaMap = Record<string, string | string[]>;
type RuntimeMediaInputType = 'music' | 'musicstream' | 'mic' | 'video' | 'webcam' | 'volume';
type TaxonomyMode = 'visual' | 'learning';
type PreviewShader = ShadertoyShader & {
  renderpass?: Array<{
    code?: string;
    inputs?: Array<{ channel?: number; filepath?: string; type?: string }>;
    name?: string;
    type?: string;
  }>;
};
type DetailTab = 'analysis' | 'related' | 'source' | 'markdown' | 'meta';
interface SourceEntry {
  label: string;
  path?: string;
  code?: string;
}

interface TopicOverride {
  add?: string[];
  remove?: string[];
}

interface TopicOverrideFile {
  schema_version: 1;
  updated_at: string;
  overrides: Record<string, TopicOverride>;
}

interface TaxonomyNodeRecord {
  id: string;
  path: string;
  label: string;
  label_path: string;
  depth: number;
  parent_path?: string;
  children: string[];
  primary_visual_count?: number;
  primary_count?: number;
  all_path_count: number;
}

interface TaxonomyTreeFile {
  schema_version: 1;
  generated_at: string;
  taxonomy_source: string;
  node_count: number;
  counts: {
    primary_visual: Record<string, number>;
    all_paths: Record<string, number>;
  };
  nodes: TaxonomyNodeRecord[];
}

interface ShaderTaxonomyRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  likes: number | null;
  sequence: number;
  source_url: string;
  document_path: string;
  primary_visual_path: string;
  primary_visual_label_path: string;
  secondary_paths: string[];
  secondary_label_paths: string[];
  all_paths: string[];
  confidence: number;
  evidence: {
    visual_score: number;
    matched_terms: string[];
    topics: string[];
    shadertoy_tags: string[];
    pass_types: Record<string, number>;
    input_types: Record<string, number>;
    preview_capability?: string;
    deep_status?: string;
  };
}

interface ShaderTaxonomyFile {
  schema_version: 1;
  generated_at: string;
  taxonomy_source: string;
  shader_index_source: string;
  total: number;
  counts: {
    primary_visual: Record<string, number>;
    all_paths: Record<string, number>;
  };
  records: ShaderTaxonomyRecord[];
}

interface LearningTaxonomyTreeFile {
  schema_version: 1;
  generated_at: string;
  taxonomy_source: string;
  shader_index_source: string;
  visual_taxonomy_source: string;
  node_count: number;
  counts: Record<string, number>;
  primary_counts: Record<string, number>;
  nodes: TaxonomyNodeRecord[];
}

interface ShaderLearningTaxonomyRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  likes: number | null;
  sequence: number;
  source_url: string;
  document_path: string;
  primary_learning_path: string;
  primary_learning_label_path: string;
  secondary_learning_paths: string[];
  secondary_learning_label_paths: string[];
  all_learning_paths: string[];
  stage: string;
  difficulty: string;
  confidence: number;
  manual_override: boolean;
  source_visual_path?: string;
  source_visual_label_path?: string;
  evidence: {
    score: number;
    matched_terms: string[];
    topics: string[];
    shadertoy_tags: string[];
    taxonomy_paths: string[];
    pass_types: Record<string, number>;
    input_types: Record<string, number>;
    preview_capability?: string;
    deep_status?: string;
  };
}

interface ShaderLearningTaxonomyFile {
  schema_version: 1;
  generated_at: string;
  taxonomy_source: string;
  override_source: string;
  shader_index_source: string;
  visual_taxonomy_source: string;
  total: number;
  counts: Record<string, number>;
  primary_counts: Record<string, number>;
  records: ShaderLearningTaxonomyRecord[];
}

interface ObsidianShaderNoteEntry {
  sequence: number;
  title: string;
  visual_tag: string;
  user_note: string;
}

interface ObsidianShaderLearningEntry {
  sequence: number;
  title: string;
  learning_tag: string;
  user_note: string;
}

interface ObsidianShaderNotesFile {
  schema_version: 1;
  source: string;
  updated_at: string;
  total: number;
  entries: ObsidianShaderNoteEntry[];
  learning_total?: number;
  learning_entries?: ObsidianShaderLearningEntry[];
}

const dataRoot = '/assets/love-top-1000';
const knowledgeUrl = '/curation/knowledge/generated/shader-index.json';
const subtitlesUrl = '/curation/knowledge/generated/shader-subtitles.json';
const capabilitiesUrl = '/curation/knowledge/generated/preview-capabilities.json';
const relatedIndexUrl = '/curation/knowledge/generated/related-index.json';
const taxonomyTreeUrl = '/curation/knowledge/generated/taxonomy-tree.json';
const shaderTaxonomyUrl = '/curation/knowledge/generated/shader-taxonomy.json';
const learningTaxonomyTreeUrl = '/curation/knowledge/generated/learning-taxonomy-tree.json';
const shaderLearningTaxonomyUrl = '/curation/knowledge/generated/shader-learning-taxonomy.json';
const obsidianShaderNotesUrl = '/preview/api/obsidian-shader-notes';
const topicOverridesUrl = '/curation/knowledge/generated/topic-overrides.json';
const topicOverridesStorageKey = 'shader-preview-topic-overrides';
const sidebarWidthStorageKey = 'shader-preview-sidebar-width';
const search = document.getElementById('search') as HTMLInputElement;
const capabilityFilter = document.getElementById('capability-filter') as HTMLSelectElement;
const taxonomyModeButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-taxonomy-mode]'));
const topicFilterList = document.getElementById('topic-filter-list') as HTMLElement;
const topicFilterSummary = document.getElementById('topic-filter-summary') as HTMLElement;
const resetFilters = document.getElementById('reset-filters') as HTMLButtonElement;
const shaderList = document.getElementById('shader-list') as HTMLElement;
const shell = document.querySelector('.shell') as HTMLElement;
const sidebarResize = document.getElementById('sidebar-resize') as HTMLElement;
const summary = document.getElementById('corpus-summary') as HTMLElement;
const title = document.getElementById('shader-title') as HTMLElement;
const subtitleText = document.getElementById('shader-subtitle') as HTMLElement;
const metaText = document.getElementById('shader-meta') as HTMLElement;
const capabilityRow = document.getElementById('shader-capability-row') as HTMLElement;
const audioControls = document.getElementById('audio-controls') as HTMLElement;
const audioPlay = document.getElementById('audio-play') as HTMLButtonElement;
const audioStop = document.getElementById('audio-stop') as HTMLButtonElement;
const audioStatus = document.getElementById('audio-status') as HTMLElement;
const mediaControls = document.getElementById('media-controls') as HTMLElement;
const mediaEnable = document.getElementById('media-enable') as HTMLButtonElement;
const mediaStop = document.getElementById('media-stop') as HTMLButtonElement;
const mediaStatus = document.getElementById('media-status') as HTMLElement;
const link = document.getElementById('shader-link') as HTMLAnchorElement;
const description = document.getElementById('description') as HTMLElement;
const status = document.getElementById('status') as HTMLElement;
const container = document.getElementById('canvas-container') as HTMLElement;
const analysis = document.getElementById('analysis') as HTMLElement;
const analysisDocLink = document.getElementById('analysis-doc-link') as HTMLButtonElement;
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tab]'));
const detailPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-panel]'));
const sourceFileList = document.getElementById('source-file-list') as HTMLElement;
const sourceCode = document.getElementById('source-code') as HTMLElement;
const sourceRawLink = document.getElementById('source-raw-link') as HTMLAnchorElement;
const markdownDoc = document.getElementById('markdown-doc') as HTMLElement;
const markdownPath = document.getElementById('markdown-path') as HTMLElement;
const relatedList = document.getElementById('related-list') as HTMLElement;
const relatedSummary = document.getElementById('related-summary') as HTMLElement;

let catalog: CatalogEntry[] = [];
let filtered: CatalogEntry[] = [];
let currentRenderer: ShadertoyRenderer | null = null;
let mediaMap: MediaMap = {};
let baseKnowledgeRecords: KnowledgeRecord[] = [];
let effectiveKnowledgeRecords: KnowledgeRecord[] = [];
let knowledgeById = new Map<string, KnowledgeRecord>();
let baseKnowledgeById = new Map<string, KnowledgeRecord>();
let subtitleById = new Map<string, SubtitleRecord>();
let capabilityById = new Map<string, PreviewCapabilityRecord>();
let relatedById = new Map<string, RelatedIndexEntry>();
let taxonomyNodes: TaxonomyNodeRecord[] = [];
let taxonomyNodeByPath = new Map<string, TaxonomyNodeRecord>();
let shaderTaxonomyById = new Map<string, ShaderTaxonomyRecord>();
let visualTaxonomyNodes: TaxonomyNodeRecord[] = [];
let visualTaxonomyNodeByPath = new Map<string, TaxonomyNodeRecord>();
let visualTaxonomyPathByManualTag = new Map<string, string>();
let learningTaxonomyNodes: TaxonomyNodeRecord[] = [];
let learningTaxonomyNodeByPath = new Map<string, TaxonomyNodeRecord>();
let learningTaxonomyPathByManualTag = new Map<string, string>();
let shaderLearningTaxonomyById = new Map<string, ShaderLearningTaxonomyRecord>();
let taxonomyCountsByPath = new Map<string, number>();
let sequenceById = new Map<string, number>();
let manualShaderNotesBySequence = new Map<number, ObsidianShaderNoteEntry>();
let manualShaderNotesById = new Map<string, ObsidianShaderNoteEntry>();
let manualLearningNotesBySequence = new Map<number, ObsidianShaderLearningEntry>();
let manualLearningNotesById = new Map<string, ObsidianShaderLearningEntry>();
let taxonomyPathByManualTag = new Map<string, string>();
let topicOverrides: TopicOverrideFile = { schema_version: 1, updated_at: '', overrides: {} };
let taxonomyMode: TaxonomyMode = 'visual';
let selectedTaxonomyFilters = new Set<string>();
const selectedTaxonomyFiltersByMode: Record<TaxonomyMode, Set<string>> = {
  visual: selectedTaxonomyFilters,
  learning: new Set<string>(),
};
let selectedId = '';
let currentSourceEntries: SourceEntry[] = [];
let currentMarkdownPath = '';
let currentShader: PreviewShader | null = null;
const textCache = new Map<string, string>();
const soundPlayer = new ShaderSoundPlayer({
  durationSeconds: 30,
  mediaMapping: mapMedia,
  onStatus: (message) => {
    audioStatus.textContent = message;
  },
});

declare global {
  interface Window {
    __shaderPreviewReady?: { id: string; ok: boolean; message: string };
  }
}

const topicLabels: Record<string, string> = {
  'shader-fundamentals': '基础',
  'raymarching-sdf': 'Raymarch/SDF',
  'procedural-noise': '噪声',
  'fractal-folding': '分形',
  'volumetric-clouds': '体积/云雾',
  'water-terrain-nature': '自然',
  'lighting-materials': '光照材质',
  'path-tracing': '路径追踪',
  postprocessing: '后处理',
  'multi-pass-feedback': '多 Pass',
  'simulation-fluid': '模拟',
  'patterns-geometry': '图案几何',
  'space-energy': '太空能量',
  'audio-sound': '音频',
  'interaction-game-ui': '交互/UI',
  'texture-media': '纹理媒体',
  'optimization-code-golf': '短代码',
  'visual-composition': '构图风格',
};
const topicOrder = new Map(Object.keys(topicLabels).map((topic, index) => [topic, index]));

const previewStatusLabels: Record<string, string> = {
  complete: '完整可预览',
  'visual-only': '视觉可预览',
  'missing-media': '媒体缺失',
  'unsupported-audio': '音频受限',
  'unsupported-video': '视频受限',
  'unsupported-volume': 'Volume 受限',
};

const fallbackCapability: PreviewCapabilityRecord = {
  id: '',
  name: '',
  local_folder: '',
  status: 'missing-media',
  label: '能力未知',
  severity: 'warning',
  pass_types: {},
  input_types: {},
  supported_inputs: [],
  unsupported_inputs: [],
  missing_media_inputs: [],
  notes: ['没有找到本地预览能力记录。'],
};

const runtimeMediaTypes = new Set<string>(['music', 'musicstream', 'mic', 'video', 'webcam', 'volume']);

function capabilityFor(entry: CatalogEntry): PreviewCapabilityRecord {
  const fromMatrix = capabilityById.get(entry.id);
  if (fromMatrix) return fromMatrix;

  const record = knowledgeFor(entry);
  if (record?.preview_capability) {
    return {
      id: entry.id,
      name: entry.name,
      local_folder: record.local_folder,
      status: record.preview_capability,
      label: record.preview_capability_label ?? record.preview_capability,
      severity: record.preview_capability === 'complete' ? 'ok' : 'warning',
      pass_types: record.pass_types,
      input_types: record.input_types,
      supported_inputs: Object.keys(record.input_types),
      unsupported_inputs: record.unsupported_inputs ?? [],
      missing_media_inputs: record.missing_media_inputs ?? [],
      notes: record.preview_capability_notes ?? [],
    };
  }

  return fallbackCapability;
}

function badgeClass(status: PreviewCapabilityStatus | 'unknown'): string {
  return `badge ${status}`;
}

function countsText(counts: Record<PreviewCapabilityStatus, number> | undefined): string {
  if (!counts) return '';
  return `完整 ${counts.complete} | 视觉 ${counts['visual-only']} | 媒体缺失 ${counts['missing-media']} | 音频受限 ${counts['unsupported-audio']} | 视频受限 ${counts['unsupported-video']} | Volume 受限 ${counts['unsupported-volume']}`;
}

function countKeys(records: KnowledgeRecord[], read: (record: KnowledgeRecord) => string[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const record of records) {
    for (const key of new Set(read(record).filter(Boolean))) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return counts;
}

function sortTopicIds(topics: string[]): string[] {
  return [...new Set(topics)].sort((a, b) => {
    const ai = topicOrder.get(a) ?? Number.MAX_SAFE_INTEGER;
    const bi = topicOrder.get(b) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi || topicLabel(a).localeCompare(topicLabel(b));
  });
}

function topicLabel(topic: string): string {
  return topicLabels[topic] ?? topic;
}

function cleanTopicList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return sortTopicIds(value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0));
}

function normalizeTopicOverrides(input: Partial<TopicOverrideFile> | undefined): TopicOverrideFile {
  const overrides: Record<string, TopicOverride> = {};
  for (const [id, override] of Object.entries(input?.overrides ?? {})) {
    if (!id) continue;
    const add = cleanTopicList(override?.add);
    const remove = cleanTopicList(override?.remove);
    if (add.length || remove.length) overrides[id] = { add, remove };
  }
  return {
    schema_version: 1,
    updated_at: typeof input?.updated_at === 'string' ? input.updated_at : '',
    overrides,
  };
}

function isNewerOverride(candidate: TopicOverrideFile, current: TopicOverrideFile): boolean {
  if (!candidate.updated_at) return !current.updated_at;
  if (!current.updated_at) return true;
  return Date.parse(candidate.updated_at) >= Date.parse(current.updated_at);
}

function readLocalTopicOverrides(): TopicOverrideFile | undefined {
  const raw = window.localStorage.getItem(topicOverridesStorageKey);
  if (!raw) return undefined;
  try {
    return normalizeTopicOverrides(JSON.parse(raw) as Partial<TopicOverrideFile>);
  } catch {
    return undefined;
  }
}

async function loadTopicOverrides(): Promise<TopicOverrideFile> {
  let loaded = normalizeTopicOverrides(undefined);
  try {
    const fromFile = normalizeTopicOverrides(await loadJson<TopicOverrideFile>(topicOverridesUrl));
    if (isNewerOverride(fromFile, loaded)) loaded = fromFile;
  } catch {
    // Missing override file is expected before the first manual edit.
  }

  const local = readLocalTopicOverrides();
  if (local && isNewerOverride(local, loaded)) loaded = local;
  return loaded;
}

function applyTopicOverride(baseTopics: string[], override: TopicOverride | undefined): string[] {
  const topics = new Set(baseTopics);
  for (const topic of override?.remove ?? []) topics.delete(topic);
  for (const topic of override?.add ?? []) topics.add(topic);
  return sortTopicIds([...topics]);
}

function baseTopicsFor(entry: CatalogEntry): string[] {
  return baseKnowledgeById.get(entry.id)?.topics ?? [];
}

function topicsFor(entry: CatalogEntry): string[] {
  return applyTopicOverride(baseTopicsFor(entry), topicOverrides.overrides[entry.id]);
}

function rebuildEffectiveKnowledge(): void {
  effectiveKnowledgeRecords = baseKnowledgeRecords.map((record) => ({
    ...record,
    topics: applyTopicOverride(record.topics, topicOverrides.overrides[record.id]),
  }));
  knowledgeById = new Map(effectiveKnowledgeRecords.map((record): [string, KnowledgeRecord] => [record.id, record]));
}

function populateCountSelect(
  select: HTMLSelectElement,
  allLabel: string,
  counts: Map<string, number>,
  labels: Record<string, string>,
  preferredOrder: string[],
): void {
  const previous = select.value;
  select.innerHTML = '';

  const allOption = document.createElement('option');
  allOption.value = 'all';
  allOption.textContent = allLabel;
  select.appendChild(allOption);

  const ordered = [
    ...preferredOrder.filter((key) => counts.has(key)),
    ...Array.from(counts.keys())
      .filter((key) => !preferredOrder.includes(key))
      .sort((a, b) => (labels[a] ?? a).localeCompare(labels[b] ?? b)),
  ];

  for (const key of ordered) {
    const option = document.createElement('option');
    option.value = key;
    option.textContent = `${labels[key] ?? key} (${counts.get(key)})`;
    select.appendChild(option);
  }

  select.value = Array.from(select.options).some((option) => option.value === previous) ? previous : 'all';
}

function taxonomyFor(entry: CatalogEntry): ShaderTaxonomyRecord | undefined {
  return shaderTaxonomyById.get(entry.id);
}

function learningTaxonomyFor(entry: CatalogEntry): ShaderLearningTaxonomyRecord | undefined {
  return shaderLearningTaxonomyById.get(entry.id);
}

function manualNoteFor(entry: CatalogEntry): ObsidianShaderNoteEntry | undefined {
  return manualShaderNotesById.get(entry.id) ?? manualShaderNotesBySequence.get(shaderSequenceFor(entry));
}

function manualLearningNoteFor(entry: CatalogEntry): ObsidianShaderLearningEntry | undefined {
  return manualLearningNotesById.get(entry.id) ?? manualLearningNotesBySequence.get(shaderSequenceFor(entry));
}

function shaderSequenceFor(entry: CatalogEntry): number {
  const known = sequenceById.get(entry.id);
  if (known) return known;
  const index = catalog.findIndex((item) => item.id === entry.id);
  return index >= 0 ? index + 1 : 0;
}

function shaderUrlFor(entry: CatalogEntry): string {
  return entry.url ?? `https://www.shadertoy.com/view/${entry.id}`;
}

function renderShaderTitle(entry: CatalogEntry): void {
  title.textContent = '';
  const titleLink = document.createElement('a');
  titleLink.className = 'shader-title-link';
  titleLink.href = shaderUrlFor(entry);
  titleLink.target = '_blank';
  titleLink.rel = 'noreferrer';
  titleLink.textContent = entry.name;
  titleLink.title = `打开 Shadertoy: ${entry.id}`;
  title.appendChild(titleLink);
}

function taxonomyLabel(path: string): string {
  return taxonomyNodeByPath.get(path)?.label ?? path;
}

function taxonomyLabelPath(path: string): string {
  return taxonomyNodeByPath.get(path)?.label_path ?? taxonomyForPathFallback(path);
}

function labelPathFromMap(path: string, nodeByPath: Map<string, TaxonomyNodeRecord>): string {
  return nodeByPath.get(path)?.label_path ?? path.split('.').map((part) => nodeByPath.get(part)?.label ?? part).join('/');
}

function taxonomyForPathFallback(path: string): string {
  return path.split('.').map((part) => taxonomyNodeByPath.get(part)?.label ?? part).join('/');
}

function labelPathSegments(labelPath: string): string[] {
  return labelPath
    .replace(/\s*>\s*/g, '/')
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
}

function compactLabelPath(labelPath: string, keep = 2): string {
  const parts = labelPathSegments(labelPath);
  return parts.slice(Math.max(0, parts.length - keep)).join('/') || labelPath;
}

function manualTagSegment(label: string): string {
  return label.trim()
    .replace(/\s*\/\s*/g, '_')
    .replace(/\s+/g, '')
    .replace(/[＃#\[\]|^]/g, '');
}

function normalizeManualTag(tag: string): string {
  return tag.replace(/&/g, '_').trim();
}

function manualTagForLabelPath(labelPath: string): string {
  return `#shader/${labelPathSegments(labelPath).map(manualTagSegment).filter(Boolean).join('/')}`;
}

function manualLearningTagForLabelPath(labelPath: string): string {
  const parts = labelPathSegments(labelPath);
  if (parts[0] === '学习主题') parts[0] = '学习路径';
  return `#shader/${parts.map(manualTagSegment).filter(Boolean).join('/')}`;
}

function manualLabelPathFromTag(tag: string): string {
  return normalizeManualTag(tag)
    .replace(/^#shader\//, '')
    .split('/')
    .filter(Boolean)
    .join('/');
}

function manualNodeIdSegment(label: string): string {
  return manualTagSegment(label)
    .replace(/[.\s/\\]+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '') || 'manual';
}

function manualTaxonomyPathFor(entry: CatalogEntry): string | undefined {
  const note = manualNoteFor(entry);
  if (!note?.visual_tag) return undefined;
  return visualTaxonomyPathByManualTag.get(normalizeManualTag(note.visual_tag));
}

function manualLearningPathFor(entry: CatalogEntry): string | undefined {
  const note = manualLearningNoteFor(entry);
  if (!note?.learning_tag) return undefined;
  return learningTaxonomyPathByManualTag.get(normalizeManualTag(note.learning_tag));
}

function primaryVisualLabelPathFor(entry: CatalogEntry): string | undefined {
  const note = manualNoteFor(entry);
  if (note?.visual_tag) {
    const manualPath = manualTaxonomyPathFor(entry);
    return manualPath ? labelPathFromMap(manualPath, visualTaxonomyNodeByPath) : manualLabelPathFromTag(note.visual_tag);
  }
  return taxonomyFor(entry)?.primary_visual_label_path;
}

function primaryLearningLabelPathFor(entry: CatalogEntry): string | undefined {
  const note = manualLearningNoteFor(entry);
  if (note?.learning_tag) {
    const manualPath = manualLearningPathFor(entry);
    return manualPath ? labelPathFromMap(manualPath, learningTaxonomyNodeByPath) : manualLabelPathFromTag(note.learning_tag);
  }
  return learningTaxonomyFor(entry)?.primary_learning_label_path;
}

function categorySummaryFor(entry: CatalogEntry): string {
  if (taxonomyMode === 'learning') {
    const labelPath = primaryLearningLabelPathFor(entry);
    if (labelPath) return compactLabelPath(labelPath, 3);
  }
  const labelPath = primaryVisualLabelPathFor(entry);
  if (!labelPath) return topicSummaryFor(entry);
  return compactLabelPath(labelPath, 3);
}

function visualTaxonomyPathsFor(entry: CatalogEntry): string[] {
  const taxonomy = taxonomyFor(entry);
  const manualPath = manualTaxonomyPathFor(entry);
  if (!taxonomy) return manualPath ? [manualPath] : topicsFor(entry);
  const paths = [taxonomy.primary_visual_path, ...taxonomy.secondary_paths];
  if (!manualPath) return paths;
  return [manualPath, ...paths.filter((path) => !path.startsWith('visual.'))];
}

function learningTaxonomyPathsFor(entry: CatalogEntry): string[] {
  const learningTaxonomy = learningTaxonomyFor(entry);
  const manualPath = manualLearningPathFor(entry);
  if (!learningTaxonomy) return manualPath ? [manualPath] : topicsFor(entry);
  const paths = [learningTaxonomy.primary_learning_path, ...learningTaxonomy.secondary_learning_paths];
  if (!manualPath) return paths;
  return [manualPath, ...paths.filter((path) => path !== learningTaxonomy.primary_learning_path)];
}

function taxonomyPathsFor(entry: CatalogEntry): string[] {
  return taxonomyMode === 'learning' ? learningTaxonomyPathsFor(entry) : visualTaxonomyPathsFor(entry);
}

function pathMatchesFilter(path: string, selected: string): boolean {
  return path === selected || path.startsWith(`${selected}.`);
}

function taxonomyMatches(entry: CatalogEntry): boolean {
  if (selectedTaxonomyFilters.size === 0) return true;
  const paths = taxonomyPathsFor(entry);
  return [...selectedTaxonomyFilters].every((selected) => paths.some((path) => pathMatchesFilter(path, selected)));
}

function primaryTaxonomyPathForActiveMode(entry: CatalogEntry): string | undefined {
  if (taxonomyMode === 'learning') {
    return manualLearningPathFor(entry) ?? learningTaxonomyFor(entry)?.primary_learning_path;
  }
  return manualTaxonomyPathFor(entry) ?? taxonomyFor(entry)?.primary_visual_path;
}

function taxonomySelectionScore(entry: CatalogEntry): number {
  if (selectedTaxonomyFilters.size === 0) return 0;
  const primaryPath = primaryTaxonomyPathForActiveMode(entry);
  const paths = taxonomyPathsFor(entry);
  let score = 0;
  for (const selected of selectedTaxonomyFilters) {
    if (primaryPath && pathMatchesFilter(primaryPath, selected)) score += 100;
    else if (paths.some((path) => pathMatchesFilter(path, selected))) score += 10;
  }
  return score;
}

function ancestors(path: string): string[] {
  const parts = path.split('.');
  const out: string[] = [];
  for (let index = 1; index <= parts.length; index += 1) out.push(parts.slice(0, index).join('.'));
  return out;
}

function rebuildTaxonomyCounts(): void {
  const counts = new Map<string, number>();
  for (const entry of catalog) {
    const seen = new Set<string>();
    for (const path of taxonomyPathsFor(entry)) {
      for (const ancestor of ancestors(path)) seen.add(ancestor);
    }
    for (const path of seen) counts.set(path, (counts.get(path) ?? 0) + 1);
  }
  taxonomyCountsByPath = counts;
}

function upsertManualTaxonomyPath(
  nodesByPath: Map<string, TaxonomyNodeRecord>,
  tagMap: Map<string, string>,
  visualTag: string,
  rootAliases = new Map<string, string>(),
): void {
  const normalizedTag = normalizeManualTag(visualTag);
  const segments = labelPathSegments(normalizedTag.replace(/^#shader\//, ''));
  if (segments.length === 0) return;

  const rootLabel = rootAliases.get(segments[0]) ?? segments[0];
  let current = Array.from(nodesByPath.values()).find((node) => node.depth === 0 && node.label === rootLabel);
  if (!current) return;

  const labelSegments = [current.label];
  for (const segment of segments.slice(1)) {
    labelSegments.push(segment);
    const existingChild = current.children
      .map((path) => nodesByPath.get(path))
      .find((node): node is TaxonomyNodeRecord => Boolean(node) && node.label === segment);
    if (existingChild) {
      current = existingChild;
      continue;
    }

    const id = `manual-${manualNodeIdSegment(segment)}`;
    let path = `${current.path}.${id}`;
    let suffix = 2;
    while (nodesByPath.has(path)) {
      path = `${current.path}.${id}-${suffix}`;
      suffix += 1;
    }
    const child: TaxonomyNodeRecord = {
      id,
      path,
      label: segment,
      label_path: labelSegments.join('/'),
      depth: current.depth + 1,
      parent_path: current.path,
      children: [],
      primary_visual_count: 0,
      all_path_count: 0,
    };
    nodesByPath.set(path, child);
    current.children.push(path);
    current = child;
  }

  tagMap.set(normalizedTag, current.path);
}

function rebuildEffectiveTaxonomyTree(baseNodes: TaxonomyNodeRecord[], manualEntries: ObsidianShaderNoteEntry[]): void {
  const nodesByPath = new Map(
    baseNodes.map((node): [string, TaxonomyNodeRecord] => [node.path, { ...node, children: [...node.children] }]),
  );
  const tagMap = new Map(
    Array.from(nodesByPath.values()).map((node): [string, string] => [manualTagForLabelPath(node.label_path), node.path]),
  );

  for (const entry of manualEntries) {
    if (entry.visual_tag) upsertManualTaxonomyPath(nodesByPath, tagMap, entry.visual_tag);
  }

  visualTaxonomyNodes = Array.from(nodesByPath.values());
  visualTaxonomyNodeByPath = nodesByPath;
  visualTaxonomyPathByManualTag = tagMap;
}

function rebuildEffectiveLearningTaxonomyTree(baseNodes: TaxonomyNodeRecord[], manualEntries: ObsidianShaderLearningEntry[]): void {
  const nodesByPath = new Map(
    baseNodes.map((node): [string, TaxonomyNodeRecord] => [node.path, { ...node, children: [...node.children] }]),
  );
  const tagMap = new Map<string, string>();
  for (const node of nodesByPath.values()) {
    tagMap.set(manualTagForLabelPath(node.label_path), node.path);
    tagMap.set(manualLearningTagForLabelPath(node.label_path), node.path);
  }
  const rootAliases = new Map([['学习路径', '学习主题']]);

  for (const entry of manualEntries) {
    if (entry.learning_tag) upsertManualTaxonomyPath(nodesByPath, tagMap, entry.learning_tag, rootAliases);
  }

  learningTaxonomyNodes = Array.from(nodesByPath.values());
  learningTaxonomyNodeByPath = nodesByPath;
  learningTaxonomyPathByManualTag = tagMap;
}

function activateTaxonomyMode(nextMode: TaxonomyMode): void {
  selectedTaxonomyFiltersByMode[taxonomyMode] = selectedTaxonomyFilters;
  taxonomyMode = nextMode;
  taxonomyNodes = taxonomyMode === 'learning' ? learningTaxonomyNodes : visualTaxonomyNodes;
  taxonomyNodeByPath = taxonomyMode === 'learning' ? learningTaxonomyNodeByPath : visualTaxonomyNodeByPath;
  taxonomyPathByManualTag = taxonomyMode === 'learning' ? learningTaxonomyPathByManualTag : visualTaxonomyPathByManualTag;
  selectedTaxonomyFilters = selectedTaxonomyFiltersByMode[taxonomyMode];
  for (const button of taxonomyModeButtons) {
    const active = button.dataset.taxonomyMode === taxonomyMode;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
}

function rebuildManualShaderNoteMaps(entries: ObsidianShaderNoteEntry[]): void {
  manualShaderNotesBySequence = new Map(entries.map((entry): [number, ObsidianShaderNoteEntry] => [entry.sequence, entry]));
  const idBySequence = new Map<string, string>();
  for (const [id, sequence] of sequenceById) idBySequence.set(String(sequence), id);

  const byId = new Map<string, ObsidianShaderNoteEntry>();
  for (const entry of entries) {
    const id = idBySequence.get(String(entry.sequence));
    if (id) byId.set(id, entry);
  }
  manualShaderNotesById = byId;
}

function rebuildManualLearningNoteMaps(entries: ObsidianShaderLearningEntry[]): void {
  manualLearningNotesBySequence = new Map(entries.map((entry): [number, ObsidianShaderLearningEntry] => [entry.sequence, entry]));
  const idBySequence = new Map<string, string>();
  for (const [id, sequence] of sequenceById) idBySequence.set(String(sequence), id);

  const byId = new Map<string, ObsidianShaderLearningEntry>();
  for (const entry of entries) {
    const id = idBySequence.get(String(entry.sequence));
    if (id) byId.set(id, entry);
  }
  manualLearningNotesById = byId;
}

function renderTaxonomyNode(node: TaxonomyNodeRecord, container: HTMLElement): void {
  const count = taxonomyCountsByPath.get(node.path) ?? 0;
  if (count === 0 && node.depth > 0) return;

  const label = document.createElement('label');
  label.className = `taxonomy-filter-row depth-${Math.min(node.depth, 3)}`;

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.value = node.path;
  input.checked = selectedTaxonomyFilters.has(node.path);
  input.addEventListener('change', () => {
    if (input.checked) selectedTaxonomyFilters.add(node.path);
    else selectedTaxonomyFilters.delete(node.path);
    renderTaxonomyFilterOptions();
    updateFilter();
  });

  const text = document.createElement('span');
  text.className = 'taxonomy-filter-label';
  text.textContent = node.depth === 0 ? `全部${node.label}` : node.label;

  const countElement = document.createElement('span');
  countElement.className = 'taxonomy-filter-count';
  countElement.textContent = String(count);

  label.append(input, text, countElement);
  container.appendChild(label);

  for (const childPath of node.children) {
    const child = taxonomyNodeByPath.get(childPath);
    if (child) renderTaxonomyNode(child, container);
  }
}

function renderTaxonomyFilterOptions(): void {
  selectedTaxonomyFilters = new Set([...selectedTaxonomyFilters].filter((path) => taxonomyNodeByPath.has(path)));
  selectedTaxonomyFiltersByMode[taxonomyMode] = selectedTaxonomyFilters;
  topicFilterList.innerHTML = '';

  for (const root of taxonomyNodes.filter((node) => node.depth === 0)) {
    const details = document.createElement('details');
    details.className = 'taxonomy-filter-group';
    details.open = true;

    const summaryElement = document.createElement('summary');
    summaryElement.textContent = `${root.label} (${taxonomyCountsByPath.get(root.path) ?? 0})`;
    details.appendChild(summaryElement);

    const groupBody = document.createElement('div');
    groupBody.className = 'taxonomy-filter-group-body';
    renderTaxonomyNode(root, groupBody);
    details.appendChild(groupBody);
    topicFilterList.appendChild(details);
  }

  if (selectedTaxonomyFilters.size === 0) {
    topicFilterSummary.textContent = taxonomyMode === 'learning' ? '全部学习分类' : '全部视觉分类';
  } else {
    topicFilterSummary.textContent = `${selectedTaxonomyFilters.size} 个${taxonomyMode === 'learning' ? '学习' : '视觉'}分类`;
  }
}

function setupFilterOptions(capabilities: PreviewCapabilityFile): void {
  populateCountSelect(
    capabilityFilter,
    '全部能力',
    new Map(Object.entries(capabilities.counts ?? {}).filter(([, count]) => count > 0)),
    previewStatusLabels,
    Object.keys(previewStatusLabels),
  );
  renderTaxonomyFilterOptions();
}

function selectDetailTab(tab: DetailTab): void {
  for (const button of tabButtons) {
    const active = button.dataset.tab === tab;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-selected', active ? 'true' : 'false');
  }

  for (const panel of detailPanels) {
    const active = panel.dataset.panel === tab;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  }
}

function basename(path: string): string {
  return path.split(/[\\/]/).pop() ?? path;
}

function passName(index: number, pass: { name?: string; type?: string }): string {
  const rawName = pass.name?.trim() || pass.type?.trim() || `pass_${index + 1}`;
  return rawName.toLowerCase().endsWith('.glsl') ? rawName : `${rawName}.glsl`;
}

async function loadText(path: string): Promise<string> {
  const url = path.startsWith('/') ? path : `/${path}`;
  const cached = textCache.get(url);
  if (cached !== undefined) return cached;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const text = await res.text();
  textCache.set(url, text);
  return text;
}

function mediaUrl(value: string | string[]): string | string[] {
  if (Array.isArray(value)) return value.map((item) => `${dataRoot}/${item}`);
  return `${dataRoot}/${value}`;
}

function mapMedia(source: string): string | string[] | undefined {
  const direct = mediaMap[source];
  if (direct) return mediaUrl(direct);

  const normalized = source.startsWith('/media/a//media/')
    ? source.replace('/media/a//media/', '/media/')
    : source;
  const mapped = mediaMap[normalized];
  return mapped ? mediaUrl(mapped) : undefined;
}

function knowledgeFor(entry: CatalogEntry): KnowledgeRecord | undefined {
  return knowledgeById.get(entry.id);
}

function subtitleFor(entry: CatalogEntry): string {
  return knowledgeById.get(entry.id)?.zh_subtitle ||
    subtitleById.get(entry.id)?.zh_subtitle ||
    '程序视觉效果与 shader 技法';
}

function topicSummaryFor(entry: CatalogEntry): string {
  const topics = topicsFor(entry);
  if (topics.length === 0) return '待主题';
  return topics.slice(0, 3).map(topicLabel).join(' / ');
}

function thumbnailUrl(entry: CatalogEntry): string {
  return `${dataRoot}/${entry.folder}/${entry.thumbnail ?? 'thumbnail.jpg'}`;
}

function clampSidebarWidth(width: number): number {
  const min = 420;
  const max = Math.max(min, Math.min(920, window.innerWidth - 460));
  return Math.min(Math.max(width, min), max);
}

function setSidebarWidth(width: number, persist = false): void {
  const next = clampSidebarWidth(width);
  shell.style.setProperty('--sidebar-width', `${next}px`);
  sidebarResize.setAttribute('aria-valuenow', String(Math.round(next)));
  if (persist) window.localStorage.setItem(sidebarWidthStorageKey, String(Math.round(next)));
}

function setupSidebarResize(): void {
  const stored = Number(window.localStorage.getItem(sidebarWidthStorageKey));
  if (Number.isFinite(stored) && stored > 0) setSidebarWidth(stored);

  let dragging = false;
  const stopDrag = () => {
    dragging = false;
    sidebarResize.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing-sidebar');
  };

  sidebarResize.addEventListener('pointerdown', (event) => {
    dragging = true;
    sidebarResize.classList.add('is-dragging');
    document.body.classList.add('is-resizing-sidebar');
    sidebarResize.setPointerCapture(event.pointerId);
    setSidebarWidth(event.clientX, true);
  });
  sidebarResize.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    setSidebarWidth(event.clientX, true);
  });
  sidebarResize.addEventListener('pointerup', stopDrag);
  sidebarResize.addEventListener('pointercancel', stopDrag);
  sidebarResize.addEventListener('keydown', (event) => {
    const current = Number.parseFloat(getComputedStyle(shell).getPropertyValue('--sidebar-width')) || 560;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSidebarWidth(current - 24, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSidebarWidth(current + 24, true);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSidebarWidth(420, true);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSidebarWidth(920, true);
    }
  });
  window.addEventListener('resize', () => {
    const current = Number.parseFloat(getComputedStyle(shell).getPropertyValue('--sidebar-width')) || 560;
    setSidebarWidth(current);
  });
}

function expandAlias(query: string): string[] {
  const aliases: Array<[string, string[]]> = [
    ['液态玻璃', ['liquid', 'glass', 'refraction', 'transparent', '玻璃', '液体', '折射', '透明']],
    ['液体玻璃', ['liquid', 'glass', 'refraction', 'transparent', '玻璃', '液体', '折射', '透明']],
    ['毛玻璃', ['frosted', 'glass', 'blurred', '玻璃', '模糊']],
    ['云雾', ['cloud', 'fog', 'smoke', 'volumetric', '云', '雾', '体积']],
    ['隧道', ['tunnel', 'corridor', 'raymarch', '隧道']],
    ['海面', ['sea', 'ocean', 'water', 'wave', '海', '水', '波浪']],
  ];

  return aliases
    .filter(([key]) => query.includes(key))
    .flatMap(([, terms]) => terms);
}

function sequenceQueryFor(query: string): number | undefined {
  const match = query.trim().match(/^[#＃](\d+)$/);
  if (!match) return undefined;
  const sequence = Number.parseInt(match[1], 10);
  return Number.isSafeInteger(sequence) && sequence > 0 ? sequence : undefined;
}

function matches(entry: CatalogEntry, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const sequenceQuery = sequenceQueryFor(normalized);
  if (sequenceQuery !== undefined) return shaderSequenceFor(entry) === sequenceQuery;

  const record = knowledgeFor(entry);
  const capability = capabilityFor(entry);
  const taxonomy = taxonomyFor(entry);
  const learningTaxonomy = learningTaxonomyFor(entry);
  const manualNote = manualNoteFor(entry);
  const manualLearningNote = manualLearningNoteFor(entry);
  const sequence = shaderSequenceFor(entry);
  const haystack = [
    entry.name,
    entry.author,
    entry.id,
    String(sequence),
    `#${sequence}`,
    manualNote?.title,
    manualNote?.visual_tag,
    manualNote?.user_note,
    manualLearningNote?.title,
    manualLearningNote?.learning_tag,
    manualLearningNote?.user_note,
    ...(entry.tags ?? []),
    record?.name,
    record?.zh_subtitle,
    subtitleById.get(entry.id)?.zh_subtitle,
    record?.rewritten_summary,
    record?.visual_summary,
    record?.code_understanding,
    record?.original_description,
    ...(record?.topics ?? []),
    ...(record?.shadertoy_tags ?? []),
    ...(record?.reusable_tips ?? []),
    ...(record?.limitations ?? []),
    capability.status,
    capability.label,
    ...capability.notes,
    ...capability.unsupported_inputs,
    ...capability.missing_media_inputs,
    taxonomy?.primary_visual_path,
    taxonomy?.primary_visual_label_path,
    ...(taxonomy?.secondary_paths ?? []),
    ...(taxonomy?.secondary_label_paths ?? []),
    ...(taxonomy?.evidence.matched_terms ?? []),
    learningTaxonomy?.primary_learning_path,
    learningTaxonomy?.primary_learning_label_path,
    learningTaxonomy?.stage,
    learningTaxonomy?.difficulty,
    ...(learningTaxonomy?.secondary_learning_paths ?? []),
    ...(learningTaxonomy?.secondary_learning_label_paths ?? []),
    ...(learningTaxonomy?.evidence.matched_terms ?? []),
  ].join(' ').toLowerCase();

  if (haystack.includes(normalized)) return true;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((token) => haystack.includes(token))) return true;

  if (normalized.includes('液态玻璃') || normalized.includes('液体玻璃')) {
    const hasGlass = haystack.includes('glass') || haystack.includes('玻璃');
    const hasLiquidOrRefraction = ['liquid', 'refraction', 'refract', 'transparent', '液体', '折射', '透明']
      .some((term) => haystack.includes(term));
    return hasGlass && hasLiquidOrRefraction;
  }

  const aliases = expandAlias(normalized);
  return aliases.length > 0 && aliases.some((term) => haystack.includes(term));
}

function matchScore(entry: CatalogEntry, query: string): number {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return entry.likes;

  const sequenceQuery = sequenceQueryFor(normalized);
  if (sequenceQuery !== undefined) return shaderSequenceFor(entry) === sequenceQuery ? 10_000 : 0;

  const record = knowledgeFor(entry);
  const capability = capabilityFor(entry);
  const taxonomy = taxonomyFor(entry);
  const learningTaxonomy = learningTaxonomyFor(entry);
  const manualNote = manualNoteFor(entry);
  const manualLearningNote = manualLearningNoteFor(entry);
  const name = entry.name.toLowerCase();
  const sequence = shaderSequenceFor(entry);
  const summary = [
    String(sequence),
    `#${sequence}`,
    manualNote?.title,
    manualNote?.visual_tag,
    manualNote?.user_note,
    manualLearningNote?.title,
    manualLearningNote?.learning_tag,
    manualLearningNote?.user_note,
    record?.rewritten_summary,
    record?.zh_subtitle,
    subtitleById.get(entry.id)?.zh_subtitle,
    record?.visual_summary,
    record?.code_understanding,
    record?.original_description,
    capability.status,
    capability.label,
    ...capability.notes,
    ...(record?.reusable_tips ?? []),
    ...(entry.tags ?? []),
    taxonomy?.primary_visual_label_path,
    taxonomy?.primary_visual_path,
    ...(taxonomy?.secondary_label_paths ?? []),
    ...(taxonomy?.secondary_paths ?? []),
    learningTaxonomy?.primary_learning_label_path,
    learningTaxonomy?.primary_learning_path,
    learningTaxonomy?.stage,
    learningTaxonomy?.difficulty,
    ...(learningTaxonomy?.secondary_learning_label_paths ?? []),
    ...(learningTaxonomy?.secondary_learning_paths ?? []),
  ].join(' ').toLowerCase();
  const combined = `${name} ${summary}`;
  let score = 0;

  if (name.includes(normalized)) score += 400;
  if (summary.includes(normalized)) score += 220;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (name.includes(token)) score += 90;
    if (summary.includes(token)) score += 35;
  }

  if (normalized.includes('液态玻璃') || normalized.includes('液体玻璃')) {
    if (name.includes('liquid') || combined.includes('液体')) score += 160;
    if (name.includes('glass') || combined.includes('玻璃')) score += 160;
    if (combined.includes('refraction') || combined.includes('refract') || combined.includes('折射')) score += 80;
    if (combined.includes('transparent') || combined.includes('透明')) score += 50;
  }

  for (const term of expandAlias(normalized)) {
    if (name.includes(term)) score += 40;
    if (summary.includes(term)) score += 15;
  }

  return score + Math.min(entry.likes, 1000) / 1000;
}

function capabilityMatches(entry: CatalogEntry): boolean {
  const selected = capabilityFilter.value;
  if (selected === 'all') return true;
  return capabilityFor(entry).status === selected;
}

function patchShaderForPreview(shader: ShadertoyShader): ShadertoyShader {
  const patched = JSON.parse(JSON.stringify(shader)) as PreviewShader;
  for (const pass of patched.renderpass ?? []) {
    if (!pass.code?.includes('iFrameRate') || pass.code.includes('#define iFrameRate')) continue;
    pass.code = '#define iFrameRate 60.0\n' + pass.code;
  }
  return patched;
}

function setText(parent: HTMLElement, text: string, className?: string): HTMLElement {
  const element = document.createElement('p');
  if (className) element.className = className;
  element.textContent = text;
  parent.appendChild(element);
  return element;
}

function addSection(parent: HTMLElement, heading: string, text?: string): void {
  if (!text) return;
  const section = document.createElement('section');
  section.className = 'analysis-section';

  const titleElement = document.createElement('h4');
  titleElement.textContent = heading;
  section.appendChild(titleElement);

  setText(section, text);
  parent.appendChild(section);
}

function addListSection(parent: HTMLElement, heading: string, items: string[]): void {
  if (items.length === 0) return;
  const section = document.createElement('section');
  section.className = 'analysis-section';

  const titleElement = document.createElement('h4');
  titleElement.textContent = heading;
  section.appendChild(titleElement);

  const list = document.createElement('ul');
  for (const item of items) {
    const li = document.createElement('li');
    li.textContent = item;
    list.appendChild(li);
  }
  section.appendChild(list);
  parent.appendChild(section);
}

function addPills(parent: HTMLElement, values: string[], className = 'pill'): void {
  const wrap = document.createElement('div');
  wrap.className = 'pill-row';
  for (const value of values) {
    const pill = document.createElement('span');
    pill.className = className;
    pill.textContent = value;
    wrap.appendChild(pill);
  }
  parent.appendChild(wrap);
}

function formatMatchedTerm(term: string): string {
  const separator = term.indexOf(':');
  if (separator < 0) return term;

  const prefix = term.slice(0, separator);
  const value = term.slice(separator + 1);
  if (prefix === 'topic') return topicLabels[value] ?? value;
  if (prefix === 'preview') return previewStatusLabels[value] ?? value;
  if (prefix === 'pass') return `Pass ${value}`;
  if (prefix === 'tag') return `#${value}`;
  if (prefix === 'term') return value;
  if (prefix === 'status') return value.replaceAll('_', ' ');
  return value;
}

function compactMatchedTerms(terms: string[], max = 10): string[] {
  const seen = new Set<string>();
  const formatted: string[] = [];
  for (const term of terms) {
    const value = formatMatchedTerm(term).trim();
    if (!value || seen.has(value)) continue;
    seen.add(value);
    formatted.push(value);
    if (formatted.length >= max) break;
  }
  return formatted;
}

function renderCapabilityPills(parent: HTMLElement, capability: PreviewCapabilityRecord): void {
  const badge = document.createElement('span');
  badge.className = badgeClass(capability.status);
  badge.textContent = capability.label;
  parent.appendChild(badge);

  const passSummary = Object.entries(capability.pass_types)
    .map(([type, count]) => `${type} x${count}`)
    .join(', ');
  const inputSummary = Object.entries(capability.input_types)
    .map(([type, count]) => `${type} x${count}`)
    .join(', ');
  const note = document.createElement('span');
  note.className = 'capability-note';
  note.textContent = [passSummary || 'image x1', inputSummary ? `输入 ${inputSummary}` : '无外部输入'].join(' · ');
  parent.appendChild(note);
}

function addCapabilitySection(parent: HTMLElement, capability: PreviewCapabilityRecord): void {
  const section = document.createElement('section');
  section.className = 'analysis-section meta-grid';

  const titleElement = document.createElement('h4');
  titleElement.textContent = '本地预览能力';
  section.appendChild(titleElement);

  const rows: Array<[string, string]> = [
    ['能力', capability.label],
    ['Pass', Object.entries(capability.pass_types).map(([key, count]) => `${key} x${count}`).join(', ') || 'image x1'],
    ['输入', Object.entries(capability.input_types).map(([key, count]) => `${key} x${count}`).join(', ') || '无'],
    ['不支持项', capability.unsupported_inputs.join(', ') || '无'],
    ['缺失媒体', capability.missing_media_inputs.join(' | ') || '无'],
    ['说明', capability.notes.join(' ')],
  ];

  for (const [label, value] of rows) {
    const row = document.createElement('div');
    const key = document.createElement('strong');
    key.textContent = label;
    const val = document.createElement('span');
    val.textContent = value;
    row.append(key, val);
    section.appendChild(row);
  }

  parent.appendChild(section);
}

function appendMetaRows(section: HTMLElement, rows: Array<[string, string]>): void {
  for (const [label, value] of rows) {
    const row = document.createElement('div');
    const key = document.createElement('strong');
    key.textContent = label;
    const val = document.createElement('span');
    val.textContent = value;
    row.append(key, val);
    section.appendChild(row);
  }
}

function addManualNoteSection(parent: HTMLElement, entry: CatalogEntry): void {
  const manualNote = manualNoteFor(entry);
  const manualLearningNote = manualLearningNoteFor(entry);
  if (!manualNote && !manualLearningNote) return;

  const section = document.createElement('section');
  section.className = 'analysis-section manual-note-section';

  const titleElement = document.createElement('h4');
  titleElement.textContent = '用户备注';
  section.appendChild(titleElement);

  const text = document.createElement('p');
  const notes = [
    manualNote?.user_note ? `视觉：${manualNote.user_note}` : '',
    manualLearningNote?.user_note ? `学习：${manualLearningNote.user_note}` : '',
  ].filter(Boolean);
  text.className = notes.length > 0 ? 'manual-note-text' : 'manual-note-text is-empty';
  text.textContent = notes.join(' ') || 'Obsidian 条目暂未填写备注。';
  section.appendChild(text);

  parent.appendChild(section);
}

function addTaxonomySection(parent: HTMLElement, entry: CatalogEntry): void {
  const taxonomy = taxonomyFor(entry);
  const learningTaxonomy = learningTaxonomyFor(entry);
  const manualNote = manualNoteFor(entry);
  const manualLearningNote = manualLearningNoteFor(entry);
  const primaryLabelPath = primaryVisualLabelPathFor(entry);
  const primaryLearningLabelPath = primaryLearningLabelPathFor(entry);
  if (!taxonomy && !manualNote && !learningTaxonomy && !manualLearningNote) return;

  const section = document.createElement('section');
  section.className = 'analysis-section meta-grid taxonomy-section';

  const titleElement = document.createElement('h4');
  titleElement.textContent = '分类';
  section.appendChild(titleElement);

  const rows: Array<[string, string]> = [
    ['主视觉', primaryLabelPath ?? '无'],
    ['视觉来源', manualNote?.visual_tag ? 'Obsidian 手动维护' : 'AI 分类'],
    ['主学习路径', primaryLearningLabelPath ?? '无'],
    ['学习来源', manualLearningNote?.learning_tag ? 'Obsidian 同步配置' : 'AI 学习分类'],
  ];

  if (manualNote?.visual_tag) {
    rows.push(['手动标签', manualNote.visual_tag]);
  }
  if (manualLearningNote?.learning_tag) {
    rows.push(['学习标签', manualLearningNote.learning_tag]);
  }

  if (taxonomy) {
    rows.push(
      ['视觉置信度', taxonomy.confidence.toFixed(2)],
      ['视觉辅助分类', taxonomy.secondary_label_paths.slice(0, 10).join(' | ') || '无'],
      ['视觉证据', compactMatchedTerms(taxonomy.evidence.matched_terms, 8).join(' | ') || '无'],
    );
  }
  if (learningTaxonomy) {
    rows.push(
      ['学习阶段', learningTaxonomy.stage],
      ['学习难度', learningTaxonomy.difficulty],
      ['学习置信度', learningTaxonomy.confidence.toFixed(2)],
      ['学习辅助路径', learningTaxonomy.secondary_learning_label_paths.slice(0, 10).join(' | ') || '无'],
      ['学习证据', compactMatchedTerms(learningTaxonomy.evidence.matched_terms, 8).join(' | ') || '无'],
    );
  }

  appendMetaRows(section, rows);
  parent.appendChild(section);
}

function updateAudioControls(shader: PreviewShader | null): void {
  const hasSound = Boolean(shader && soundPlayer.hasSoundPass(shader));
  audioControls.hidden = !hasSound;
  audioPlay.disabled = !hasSound;
  audioStop.disabled = true;
  audioStatus.textContent = hasSound ? 'Sound pass 可生成' : '';
}

function runtimeMediaInputs(shader: PreviewShader | null): Array<{ channel: number; type: RuntimeMediaInputType; filepath?: string }> {
  if (!shader) return [];
  return (shader.renderpass ?? [])
    .flatMap((pass) => pass.inputs ?? [])
    .filter((input) =>
      typeof input.channel === 'number' &&
      typeof input.type === 'string' &&
      runtimeMediaTypes.has(input.type),
    )
    .map((input) => ({
      channel: input.channel,
      type: input.type as RuntimeMediaInputType,
      filepath: input.filepath,
    }));
}

function updateMediaControls(shader: PreviewShader | null, states: RuntimeMediaStatus[] = []): void {
  const inputs = runtimeMediaInputs(shader);
  mediaControls.hidden = inputs.length === 0;
  mediaEnable.disabled = inputs.length === 0;
  mediaStop.disabled = !states.some((state) => state.state === 'active');

  if (inputs.length === 0) {
    mediaStatus.textContent = '';
    return;
  }

  if (states.length > 0) {
    mediaStatus.textContent = states
      .map((state) => `ch${state.channel} ${state.type} ${state.state}`)
      .join(' · ');
    return;
  }

  mediaStatus.textContent = inputs
    .map((input) => `ch${input.channel} ${input.type}`)
    .join(' · ');
}

async function playCurrentSound(): Promise<void> {
  if (!currentShader) return;
  audioPlay.disabled = true;
  audioStop.disabled = false;
  let isPlaying = false;
  try {
    isPlaying = await soundPlayer.play(selectedId, currentShader);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    audioStatus.textContent = `声音失败: ${message}`;
    audioStop.disabled = true;
    audioPlay.disabled = false;
    return;
  }
  audioStop.disabled = !isPlaying;
  audioPlay.disabled = false;
}

async function enableCurrentMedia(): Promise<void> {
  if (!currentRenderer || !currentShader) return;
  mediaEnable.disabled = true;
  mediaStatus.textContent = '正在启用媒体输入...';
  try {
    const states = await currentRenderer.resumeMedia();
    updateMediaControls(currentShader, states);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    mediaStatus.textContent = `媒体启用失败: ${message}`;
  } finally {
    mediaEnable.disabled = false;
  }
}

async function renderMarkdownDocument(record: KnowledgeRecord | undefined): Promise<void> {
  if (!record) {
    currentMarkdownPath = '';
    markdownPath.textContent = '';
    markdownDoc.textContent = '这个 shader 还没有中文深读 Markdown 原文。';
    return;
  }

  currentMarkdownPath = record.document_path;
  markdownPath.textContent = record.document_path;
  markdownDoc.textContent = '正在加载深读原文...';

  try {
    markdownDoc.textContent = await loadText(record.document_path);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    markdownDoc.textContent = `深读原文加载失败: ${message}`;
  }
}

async function selectSourceEntry(index: number): Promise<void> {
  const entry = currentSourceEntries[index];
  if (!entry) return;

  const buttons = Array.from(sourceFileList.querySelectorAll<HTMLButtonElement>('.source-file-button'));
  buttons.forEach((button, buttonIndex) => {
    button.classList.toggle('is-active', buttonIndex === index);
  });

  sourceCode.textContent = '正在加载源码...';
  if (entry.path) {
    sourceRawLink.hidden = false;
    sourceRawLink.href = `/${entry.path}`;
  } else {
    sourceRawLink.hidden = true;
    sourceRawLink.removeAttribute('href');
  }

  try {
    sourceCode.textContent = entry.code ?? (await loadText(entry.path ?? ''));
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    sourceCode.textContent = `源码加载失败: ${message}`;
  }
}

function renderSourceFiles(entry: CatalogEntry, shader?: PreviewShader): void {
  const record = knowledgeFor(entry);
  const fromFiles = record?.source_files.map((path) => ({
    label: basename(path),
    path,
  })) ?? [];

  const fromShader = (shader?.renderpass ?? [])
    .filter((pass) => pass.code)
    .map((pass, index) => ({
      label: passName(index, pass),
      code: pass.code,
    }));

  currentSourceEntries = fromFiles.length > 0 ? fromFiles : fromShader;
  sourceFileList.innerHTML = '';
  sourceRawLink.hidden = true;
  sourceRawLink.removeAttribute('href');

  if (currentSourceEntries.length === 0) {
    sourceCode.textContent = '没有找到本地 GLSL 源码。';
    return;
  }

  currentSourceEntries.forEach((sourceEntry, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'source-file-button';
    button.textContent = sourceEntry.label;
    button.addEventListener('click', () => {
      void selectSourceEntry(index);
    });
    sourceFileList.appendChild(button);
  });

  void selectSourceEntry(0);
}

function renderAnalysis(entry: CatalogEntry): void {
  const record = knowledgeFor(entry);
  const capability = capabilityFor(entry);
  analysis.innerHTML = '';

  if (!record) {
    analysisDocLink.hidden = true;
    analysisDocLink.onclick = null;
    const empty = document.createElement('div');
    empty.className = 'empty-analysis';
    setText(empty, '这个 shader 还没有接入中文深读文档。当前可以看本地渲染和原始 metadata，后续 deep-generated 批次补完后会自动出现在这里。');
    analysis.appendChild(empty);
    addManualNoteSection(analysis, entry);
    addTaxonomySection(analysis, entry);
    addCapabilitySection(analysis, capability);
    return;
  }

  analysisDocLink.hidden = false;
  analysisDocLink.onclick = () => {
    selectDetailTab('markdown');
    if (currentMarkdownPath !== record.document_path) {
      void renderMarkdownDocument(record);
    }
  };

  addManualNoteSection(analysis, entry);
  addTaxonomySection(analysis, entry);
  addPills(analysis, record.topics.map((topic) => topicLabels[topic] ?? topic));
  addCapabilitySection(analysis, capability);
  addSection(analysis, '重写简介', record.rewritten_summary);
  addSection(analysis, '视觉判断', record.visual_summary);
  addSection(analysis, '代码理解', record.code_understanding);
  addListSection(analysis, '可复用技巧', record.reusable_tips);
  addListSection(analysis, '局限', record.limitations);

  const meta = document.createElement('section');
  meta.className = 'analysis-section meta-grid';
  const titleElement = document.createElement('h4');
  titleElement.textContent = '索引信息';
  meta.appendChild(titleElement);

  const rows = [
    ['编号', String(shaderSequenceFor(entry))],
    ['中文副标题', record.zh_subtitle || subtitleFor(entry)],
    ['深读状态', record.deep_status],
    ['Shader 网址', record.source_url],
    ['Pass', Object.entries(record.pass_types).map(([key, count]) => `${key} x${count}`).join(', ') || 'image'],
    ['输入', Object.entries(record.input_types).map(([key, count]) => `${key} x${count}`).join(', ') || '无'],
    ['主视觉分类', primaryVisualLabelPathFor(entry) ?? '无'],
    ['手动视觉标签', manualNoteFor(entry)?.visual_tag ?? '无'],
    ['主学习路径', primaryLearningLabelPathFor(entry) ?? '无'],
    ['Obsidian 学习标签', manualLearningNoteFor(entry)?.learning_tag ?? '无'],
    ['用户备注', [manualNoteFor(entry)?.user_note, manualLearningNoteFor(entry)?.user_note].filter(Boolean).join(' | ') || '未填写'],
    ['预览能力', capability.label],
    ['权限标记', record.rights_flags.join(', ') || '无'],
    ['本地源码', record.source_files.join(' | ') || record.local_folder],
    ['渲染样本', record.render_sample],
  ];

  for (const [label, value] of rows) {
    const row = document.createElement('div');
    const key = document.createElement('strong');
    key.textContent = label;
    const val = document.createElement('span');
    val.textContent = value;
    row.append(key, val);
    meta.appendChild(row);
  }
  analysis.appendChild(meta);
}

function renderRelated(entry: CatalogEntry): void {
  const relatedEntry = relatedById.get(entry.id);
  const related = relatedEntry?.related ?? [];
  relatedList.innerHTML = '';
  relatedSummary.textContent = related.length ? `${related.length} 条静态相似索引` : '';

  if (related.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-analysis';
    empty.textContent = '这个 shader 还没有生成相似参考索引。运行 npm run knowledge:related-build 后会自动补齐。';
    relatedList.appendChild(empty);
    return;
  }

  for (const item of related) {
    const target = selectEntryById(item.id);
    const targetRecord = knowledgeById.get(item.id);
    const targetCapability = target ? capabilityFor(target) : undefined;
    const section = document.createElement('section');
    section.className = 'related-item';

    const header = document.createElement('div');
    header.className = 'related-item-header';

    const titleButton = document.createElement('button');
    titleButton.type = 'button';
    titleButton.className = 'related-title-button';
    titleButton.textContent = `${item.name} (${item.id})`;
    titleButton.disabled = !target;
    titleButton.addEventListener('click', () => {
      if (!target) return;
      void loadShader(target, true);
    });

    const score = document.createElement('span');
    score.className = 'related-score';
    score.textContent = `score ${item.score.toFixed(1)}`;
    header.append(titleButton, score);

    const subtitle = document.createElement('p');
    subtitle.className = 'related-subtitle';
    subtitle.textContent = item.zh_subtitle || targetRecord?.zh_subtitle || '程序视觉效果与 shader 技法';

    const meta = document.createElement('div');
    meta.className = 'related-meta';
    const categoryText = target ? categorySummaryFor(target) : item.topics.slice(0, 3).map((topic) => topicLabels[topic] ?? topic).join(' / ');
    meta.textContent = [
      target?.author,
      target ? `${target.likes} 赞` : undefined,
      categoryText,
      targetCapability?.label,
    ].filter(Boolean).join(' · ');

    const url = document.createElement('a');
    url.className = 'related-url';
    url.href = item.source_url;
    url.target = '_blank';
    url.rel = 'noreferrer';
    url.textContent = item.source_url;

    const actions = document.createElement('div');
    actions.className = 'related-actions';
    const openShader = document.createElement('a');
    openShader.href = item.source_url;
    openShader.target = '_blank';
    openShader.rel = 'noreferrer';
    openShader.textContent = '打开 Shadertoy';
    actions.appendChild(openShader);

    if (target) {
      const openDoc = document.createElement('button');
      openDoc.type = 'button';
      openDoc.className = 'text-action';
      openDoc.textContent = '查看深读';
      openDoc.addEventListener('click', () => {
        void loadShader(target, true).then(() => {
          selectDetailTab('markdown');
          void renderMarkdownDocument(knowledgeById.get(target.id));
        });
      });
      actions.appendChild(openDoc);
    }

    const terms = compactMatchedTerms(item.matched_terms);
    section.append(header, subtitle, meta, url, actions);
    if (terms.length > 0) addPills(section, terms, 'pill term-pill');
    relatedList.appendChild(section);
  }
}

function renderDescription(entry: CatalogEntry, meta?: MetaFile): void {
  const record = knowledgeFor(entry);
  const capability = capabilityFor(entry);
  const manualNote = manualNoteFor(entry);
  const manualLearningNote = manualLearningNoteFor(entry);
  description.innerHTML = '';

  const original = meta?.description?.trim() || record?.original_description || 'No original description.';
  addSection(description, '原始描述', original);

  const local = document.createElement('section');
  local.className = 'analysis-section meta-grid';
  const heading = document.createElement('h4');
  heading.textContent = '本地信息';
  local.appendChild(heading);

  const rows = [
    ['编号', String(shaderSequenceFor(entry))],
    ['Shader ID', entry.id],
    ['中文副标题', record?.zh_subtitle || subtitleFor(entry)],
    ['作者', entry.author],
    ['点赞 / 浏览', `${entry.likes} / ${entry.views}`],
    ['本地预览', capability.label],
    ['主视觉分类', primaryVisualLabelPathFor(entry) ?? '无'],
    ['手动视觉标签', manualNote?.visual_tag ?? '无'],
    ['主学习路径', primaryLearningLabelPathFor(entry) ?? '无'],
    ['Obsidian 学习标签', manualLearningNote?.learning_tag ?? '无'],
    ['用户备注', [manualNote?.user_note, manualLearningNote?.user_note].filter(Boolean).join(' | ') || '未填写'],
    ['资源目录', record?.local_folder ?? `${dataRoot}/${entry.folder}`],
    ['标签', [...new Set([...(entry.tags ?? []), ...(record?.shadertoy_tags ?? [])])].join(', ') || '无'],
  ];

  for (const [label, value] of rows) {
    const row = document.createElement('div');
    const key = document.createElement('strong');
    key.textContent = label;
    const val = document.createElement('span');
    val.textContent = value;
    row.append(key, val);
    local.appendChild(row);
  }
  description.appendChild(local);
}

function renderShaderList(): void {
  shaderList.innerHTML = '';

  for (const entry of filtered) {
    const capability = capabilityFor(entry);
    const item = document.createElement('article');
    item.className = `shader-item${entry.id === selectedId ? ' is-active' : ''}`;
    item.dataset.id = entry.id;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', entry.id === selectedId ? 'true' : 'false');

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'shader-card-button';
    button.setAttribute('aria-label', `${entry.name}: ${subtitleFor(entry)}`);

    const image = document.createElement('img');
    image.src = thumbnailUrl(entry);
    image.alt = '';
    image.loading = 'lazy';

    const overlay = document.createElement('div');
    overlay.className = 'shader-card-overlay';

    const sequence = document.createElement('span');
    sequence.className = 'shader-card-sequence';
    sequence.textContent = `#${shaderSequenceFor(entry)}`;

    const subtitle = document.createElement('strong');
    subtitle.className = 'shader-card-subtitle';
    subtitle.textContent = subtitleFor(entry);

    const attributes = document.createElement('span');
    attributes.className = 'shader-card-attributes';
    attributes.textContent = `${capability.label} · ${categorySummaryFor(entry)}`;
    overlay.append(subtitle, attributes);
    button.append(image, sequence, overlay);
    button.addEventListener('click', () => {
      void loadShader(entry, true);
    });

    item.appendChild(button);
    shaderList.appendChild(item);
  }

  if (filtered.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-list';
    empty.textContent = '没有匹配的 shader。可以试试“液态玻璃”“云雾”“raymarching tunnel”。';
    shaderList.appendChild(empty);
  } else {
    const active = shaderList.querySelector('.shader-item.is-active') as HTMLElement | null;
    if (active) {
      const listRect = shaderList.getBoundingClientRect();
      const activeRect = active.getBoundingClientRect();
      if (activeRect.top < listRect.top) {
        shaderList.scrollTop -= listRect.top - activeRect.top + 8;
      } else if (activeRect.bottom > listRect.bottom) {
        shaderList.scrollTop += activeRect.bottom - listRect.bottom + 8;
      }
    }
  }
}

async function loadJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return await res.json() as T;
}

async function loadShader(entry: CatalogEntry, updateUrl = false): Promise<void> {
  selectedId = entry.id;
  const capability = capabilityFor(entry);
  soundPlayer.stop();
  currentShader = null;
  updateAudioControls(null);
  updateMediaControls(null);
  renderShaderList();
  renderAnalysis(entry);
  renderRelated(entry);
  renderDescription(entry);
  renderSourceFiles(entry);
  void renderMarkdownDocument(knowledgeFor(entry));

  if (updateUrl) {
    const params = new URLSearchParams(window.location.search);
    params.set('id', entry.id);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }

  window.__shaderPreviewReady = { id: entry.id, ok: false, message: 'loading' };
  status.textContent = '正在加载 shader...';
  renderShaderTitle(entry);
  subtitleText.textContent = subtitleFor(entry);
  metaText.textContent = `#${shaderSequenceFor(entry)} | ${entry.author} | ${entry.likes} 赞 | ${entry.views} 浏览 | ${entry.tags.join(', ')}`;
  capabilityRow.innerHTML = '';
  renderCapabilityPills(capabilityRow, capability);
  link.href = shaderUrlFor(entry);
  link.textContent = entry.id;

  if (currentRenderer) {
    currentRenderer.destruct();
    currentRenderer = null;
  }
  container.innerHTML = '';

  try {
    const [shader, meta] = await Promise.all([
      loadJson<ShadertoyShader>(`${dataRoot}/${entry.folder}/shader.json`),
      loadJson<MetaFile>(`${dataRoot}/${entry.folder}/meta.json`),
    ]);

    currentShader = shader as PreviewShader;
    updateAudioControls(currentShader);
    updateMediaControls(currentShader);
    renderSourceFiles(entry, shader as PreviewShader);
    currentRenderer = new ShadertoyRenderer(container, patchShaderForPreview(shader), {
      loop: true,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      mediaMapping: mapMedia,
      onMediaStatus: (states) => {
        updateMediaControls(currentShader, states);
      },
    });

    const passSummary = (meta.passes ?? [])
      .map((pass) => `${pass.type}${pass.inputs?.length ? `:${pass.inputs.map((input) => input.type).join('/')}` : ''}`)
      .join(', ');
    renderDescription(entry, meta);
    status.textContent = `渲染中 | ${passSummary || 'image pass'}`;

    window.setTimeout(() => {
      window.__shaderPreviewReady = { id: entry.id, ok: true, message: 'ready' };
    }, 2800);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    status.textContent = `渲染失败: ${message}`;
    window.__shaderPreviewReady = { id: entry.id, ok: false, message };
  }
}

function selectEntryById(id: string | null): CatalogEntry | undefined {
  if (!id) return undefined;
  return catalog.find((entry) => entry.id === id || entry.folder === id);
}

function updateFilter(): void {
  const query = search.value;
  filtered = catalog.filter((entry) =>
    capabilityMatches(entry) &&
    taxonomyMatches(entry) &&
    matches(entry, query)
  );
  if (query.trim()) {
    filtered.sort((a, b) => matchScore(b, query) - matchScore(a, query) || b.likes - a.likes);
  } else if (selectedTaxonomyFilters.size > 0) {
    filtered.sort((a, b) => taxonomySelectionScore(b) - taxonomySelectionScore(a) || b.likes - a.likes);
  }
  renderShaderList();
}

function resetAllFilters(): void {
  search.value = '';
  capabilityFilter.value = 'all';
  selectedTaxonomyFiltersByMode.visual = new Set();
  selectedTaxonomyFiltersByMode.learning = new Set();
  selectedTaxonomyFilters = selectedTaxonomyFiltersByMode[taxonomyMode];
  renderTaxonomyFilterOptions();
  updateFilter();
}

async function main(): Promise<void> {
  setupSidebarResize();

  const [index, map, knowledgeRecords, subtitles, capabilities, relatedIndex, taxonomyTree, shaderTaxonomy, learningTaxonomyTree, shaderLearningTaxonomy, obsidianShaderNotes, loadedTopicOverrides] = await Promise.all([
    loadJson<CatalogFile>(`${dataRoot}/index.json`),
    loadJson<{ assets?: MediaMap }>(`${dataRoot}/media-map.json`).catch(() => ({ assets: {} })),
    loadJson<KnowledgeRecord[]>(knowledgeUrl).catch(() => []),
    loadJson<SubtitleFile>(subtitlesUrl).catch(() => ({ total: 0, subtitles: [] })),
    loadJson<PreviewCapabilityFile>(capabilitiesUrl).catch(() => ({
      total: 0,
      counts: {
        complete: 0,
        'visual-only': 0,
        'missing-media': 0,
        'unsupported-audio': 0,
        'unsupported-video': 0,
        'unsupported-volume': 0,
      },
      capabilities: [],
    })),
    loadJson<RelatedIndexFile>(relatedIndexUrl).catch(() => ({
      schema_version: 1,
      generated_at: '',
      total: 0,
      related_per_shader: 0,
      entries: [],
    })),
    loadJson<TaxonomyTreeFile>(taxonomyTreeUrl).catch(() => ({
      schema_version: 1,
      generated_at: '',
      taxonomy_source: '',
      node_count: 0,
      counts: { primary_visual: {}, all_paths: {} },
      nodes: [],
    })),
    loadJson<ShaderTaxonomyFile>(shaderTaxonomyUrl).catch(() => ({
      schema_version: 1,
      generated_at: '',
      taxonomy_source: '',
      shader_index_source: '',
      total: 0,
      counts: { primary_visual: {}, all_paths: {} },
      records: [],
    })),
    loadJson<LearningTaxonomyTreeFile>(learningTaxonomyTreeUrl).catch(() => ({
      schema_version: 1,
      generated_at: '',
      taxonomy_source: '',
      shader_index_source: '',
      visual_taxonomy_source: '',
      node_count: 0,
      counts: {},
      primary_counts: {},
      nodes: [],
    })),
    loadJson<ShaderLearningTaxonomyFile>(shaderLearningTaxonomyUrl).catch(() => ({
      schema_version: 1,
      generated_at: '',
      taxonomy_source: '',
      override_source: '',
      shader_index_source: '',
      visual_taxonomy_source: '',
      total: 0,
      counts: {},
      primary_counts: {},
      records: [],
    })),
    loadJson<ObsidianShaderNotesFile>(obsidianShaderNotesUrl).catch(() => ({
      schema_version: 1,
      source: '',
      updated_at: '',
      total: 0,
      entries: [],
      learning_total: 0,
      learning_entries: [],
    })),
    loadTopicOverrides(),
  ]);

  catalog = index.shaders;
  filtered = catalog;
  mediaMap = map.assets ?? {};
  baseKnowledgeRecords = knowledgeRecords;
  baseKnowledgeById = new Map(baseKnowledgeRecords.map((record): [string, KnowledgeRecord] => [record.id, record]));
  topicOverrides = loadedTopicOverrides;
  rebuildEffectiveKnowledge();
  subtitleById = new Map(subtitles.subtitles.map((record): [string, SubtitleRecord] => [record.id, record]));
  capabilityById = new Map(capabilities.capabilities.map((record): [string, PreviewCapabilityRecord] => [record.id, record]));
  relatedById = new Map(relatedIndex.entries.map((record): [string, RelatedIndexEntry] => [record.id, record]));
  shaderTaxonomyById = new Map(shaderTaxonomy.records.map((record): [string, ShaderTaxonomyRecord] => [record.id, record]));
  shaderLearningTaxonomyById = new Map(shaderLearningTaxonomy.records.map((record): [string, ShaderLearningTaxonomyRecord] => [record.id, record]));
  sequenceById = new Map([
    ...shaderTaxonomy.records.map((record): [string, number] => [record.id, record.sequence]),
    ...shaderLearningTaxonomy.records.map((record): [string, number] => [record.id, record.sequence]),
  ]);
  rebuildManualShaderNoteMaps(obsidianShaderNotes.entries);
  rebuildManualLearningNoteMaps(obsidianShaderNotes.learning_entries ?? []);
  rebuildEffectiveTaxonomyTree(taxonomyTree.nodes, obsidianShaderNotes.entries);
  rebuildEffectiveLearningTaxonomyTree(learningTaxonomyTree.nodes, obsidianShaderNotes.learning_entries ?? []);
  activateTaxonomyMode('visual');
  rebuildTaxonomyCounts();
  setupFilterOptions(capabilities);
  summary.textContent = `${index.total} 个 shader | ${subtitleById.size} 条中文副标题 | ${knowledgeById.size} 篇中文深读 | ${manualShaderNotesBySequence.size} 条视觉标注 | ${manualLearningNotesBySequence.size} 条学习标注 | ${countsText(capabilities.counts)}`;
  renderShaderList();

  search.addEventListener('input', () => {
    updateFilter();
  });
  capabilityFilter.addEventListener('change', () => {
    updateFilter();
  });
  for (const button of taxonomyModeButtons) {
    button.addEventListener('click', () => {
      const nextMode = button.dataset.taxonomyMode === 'learning' ? 'learning' : 'visual';
      if (nextMode === taxonomyMode) return;
      activateTaxonomyMode(nextMode);
      rebuildTaxonomyCounts();
      renderTaxonomyFilterOptions();
      updateFilter();
    });
  }
  resetFilters.addEventListener('click', () => {
    resetAllFilters();
  });
  audioPlay.addEventListener('click', () => {
    void playCurrentSound();
  });
  audioStop.addEventListener('click', () => {
    soundPlayer.stop();
    audioStop.disabled = true;
    audioPlay.disabled = !currentShader || !soundPlayer.hasSoundPass(currentShader);
  });
  mediaEnable.addEventListener('click', () => {
    void enableCurrentMedia();
  });
  mediaStop.addEventListener('click', () => {
    currentRenderer?.stopMedia();
    updateMediaControls(currentShader, currentRenderer?.getMediaInputStates() ?? []);
  });

  for (const button of tabButtons) {
    button.addEventListener('click', () => {
      selectDetailTab((button.dataset.tab ?? 'analysis') as DetailTab);
    });
  }

  const params = new URLSearchParams(window.location.search);
  const initial = selectEntryById(params.get('id') ?? params.get('folder')) ?? filtered[0];
  if (initial) await loadShader(initial);
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  status.textContent = `预览失败: ${message}`;
});
