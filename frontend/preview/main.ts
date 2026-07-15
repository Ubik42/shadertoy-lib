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
  passes?: ShaderPassInfo[];
}

interface ShaderPassInputInfo {
  channel?: number;
  filepath?: string;
  id?: string;
  src?: string;
  type?: string;
}

interface ShaderPassOutputInfo {
  channel?: number;
  id?: string;
}

interface ShaderPassInfo {
  code?: string;
  inputs?: ShaderPassInputInfo[];
  name?: string;
  outputs?: ShaderPassOutputInfo[];
  type?: string;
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
  code_explanation_sections?: Array<{ heading: string; content: string }>;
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
type PreviewShader = ShadertoyShader & {
  renderpass?: ShaderPassInfo[];
};
type DetailTab = 'analysis' | 'related' | 'source' | 'markdown' | 'meta';
type ShaderListOrder = 'popular' | 'learning';
interface SourceEntry {
  label: string;
  path?: string;
  code?: string;
}

interface InputStateLearningRow {
  label: string;
  contract: string;
  debug: string;
  test: string;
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

type LearningRole = 'tutorial' | 'reference' | 'core' | 'case-study' | 'advanced' | 'capstone';

interface ManualLink {
  label: string;
  href: string;
}

interface TechnicalClusterLink extends ManualLink {
  keywords: string[];
}

interface LearningRecord {
  schema_version: 2;
  sequence: number;
  learning_order: number;
  id: string;
  name: string;
  zh_subtitle: string;
  author: string;
  source_url: string;
  document_path: string;
  likes: number | null;
  topics: string[];
  primary_chapter: string;
  primary_chapter_title: string;
  primary_stage: string;
  primary_stage_title: string;
  secondary_chapters: string[];
  secondary_chapter_titles: string[];
  primary_mechanism: string;
  primary_mechanism_title: string;
  primary_mechanism_group: string;
  primary_mechanism_group_title: string;
  primary_mechanism_order: number;
  secondary_mechanisms: string[];
  secondary_mechanism_titles: string[];
  mechanism_confidence: number;
  public_logic_refs: string[];
  representations: string[];
  queries: string[];
  state_models: string[];
  shading_models: string[];
  stability_methods: string[];
  engine_targets: string[];
  difficulty: number;
  role: LearningRole;
  priority: number;
  why_learn: string;
  key_takeaways: string[];
  prerequisites: string[];
  practice_prompts: string[];
  prerequisite_chapters?: string[];
  classification_confidence?: number;
  classification_basis?: string;
  source_profile?: {
    pass_count: number;
    source_line_count: number;
  };
  complexity?: {
    score: number;
    lesson_level: number;
  };
  preview_capability?: string;
  review_status: string;
  evidence?: {
    score_signals?: Array<{ chapter: string; score: number; reason: string }>;
    manual_reasons?: string[];
    summary_excerpt?: string;
  };
}

interface LearningMapFile {
  schema_version: 2;
  generated_at: string;
  taxonomy_source: string;
  override_source: string;
  shader_index_source: string;
  shader_taxonomy_source: string;
  mechanism_taxonomy_source?: string;
  mechanism_map_source?: string;
  total: number;
  reviewed_count: number;
  reviewed_until_sequence: number;
  records: LearningRecord[];
  stages: Array<{
    id: string;
    title: string;
    count: number;
    reviewed_count: number;
    chapters: Array<{ id: string; title: string; count: number; reviewed_count: number }>;
  }>;
}

interface UserNoteResponse {
  id: string;
  note: string;
  document_path: string;
}

const dataRoot = '/assets/love-top-1000';
const knowledgeUrl = '/curation/02-知识系统/机器索引/shader-index.json';
const subtitlesUrl = '/curation/02-知识系统/机器索引/shader-subtitles.json';
const capabilitiesUrl = '/curation/02-知识系统/机器索引/preview-capabilities.json';
const relatedIndexUrl = '/curation/02-知识系统/机器索引/related-index.json';
const learningMapUrl = '/curation/02-知识系统/机器索引/shader-learning-map.json';
const userNotesUrl = '/preview/api/user-notes';
const topicOverridesUrl = '/curation/02-知识系统/机器索引/topic-overrides.json';
const topicOverridesStorageKey = 'shader-preview-topic-overrides';
const sidebarWidthStorageKey = 'shader-preview-sidebar-width';
const search = document.getElementById('search') as HTMLInputElement;
const capabilityFilter = document.getElementById('capability-filter') as HTMLSelectElement;
const resetFilters = document.getElementById('reset-filters') as HTMLButtonElement;
const sortPopular = document.getElementById('sort-popular') as HTMLButtonElement;
const sortLearning = document.getElementById('sort-learning') as HTMLButtonElement;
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
const fpsMeter = document.getElementById('fps-meter') as HTMLElement;
const description = document.getElementById('description') as HTMLElement;
const status = document.getElementById('status') as HTMLElement;
const container = document.getElementById('canvas-container') as HTMLElement;
const analysis = document.getElementById('analysis') as HTMLElement;
const analysisDocLink = document.getElementById('analysis-doc-link') as HTMLButtonElement;
const tabButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-tab]'));
const detailPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-panel]'));
const sourceFileList = document.getElementById('source-file-list') as HTMLElement;
const sourceCode = document.getElementById('source-code') as HTMLElement;
const sourceCopy = document.getElementById('source-copy') as HTMLButtonElement;
const sourceRawLink = document.getElementById('source-raw-link') as HTMLAnchorElement;
const sourcePanelTitle = document.getElementById('source-panel-title') as HTMLElement;
const sourcePseudocode = document.getElementById('source-pseudocode') as HTMLElement;
const sourcePseudocodeContent = document.getElementById('source-pseudocode-content') as HTMLElement;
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
let learningById = new Map<string, LearningRecord>();
let sequenceById = new Map<string, number>();
let learningStageOrderById = new Map<string, number>();
let learningChapterOrderById = new Map<string, number>();
let topicOverrides: TopicOverrideFile = { schema_version: 1, updated_at: '', overrides: {} };
let selectedId = '';
let currentSourceEntries: SourceEntry[] = [];
let currentMarkdownPath = '';
let currentShader: PreviewShader | null = null;
let userNotes: Record<string, string> = {};
let shaderListOrder: ShaderListOrder = 'learning';
let fpsFrameHandle = 0;
let fpsLastSampleTime = 0;
let fpsFrames = 0;
const textCache = new Map<string, string>();
let sourcePseudocodeRequestId = 0;
let sourceLoadRequestId = 0;
let sourceCopyStateId = 0;
let sourceCopyTimer: number | undefined;
const collapsedLearningStages = new Set<string>();
const collapsedLearningChapters = new Set<string>();
const codeTeachingHeadings = ['整体流程伪代码', '逻辑梳理', '关键算法', '难点&效果点解析'];

function normalizedCodeTeachingHeading(heading: string): string {
  const trimmed = heading.trim();
  return trimmed === '难点效果怎样形成' ? '难点&效果点解析' : trimmed;
}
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
const runtimeMediaTypeLabels: Record<RuntimeMediaInputType, string> = {
  music: '音频',
  musicstream: '流媒体音频',
  mic: '麦克风',
  video: '视频',
  webcam: '摄像头',
  volume: '体纹理',
};
const runtimeMediaStateLabels: Record<RuntimeMediaStatus['state'], string> = {
  idle: '待机',
  loading: '加载中',
  ready: '待启用',
  active: '运行中',
  fallback: '兼容回退',
  error: '不可用',
};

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

function categorySummaryFor(entry: CatalogEntry): string {
  return learningCategorySummaryFor(entry);
}

function setupFilterOptions(capabilities: PreviewCapabilityFile): void {
  populateCountSelect(
    capabilityFilter,
    '全部能力',
    new Map(Object.entries(capabilities.counts ?? {}).filter(([, count]) => count > 0)),
    previewStatusLabels,
    Object.keys(previewStatusLabels),
  );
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

function passDisplayName(index: number, pass: ShaderPassInfo): string {
  return passName(index, pass).replace(/\.glsl$/i, '');
}

function normalizedSourceKey(value: string | undefined): string {
  return basename(value ?? '')
    .toLowerCase()
    .replace(/\.glsl$/i, '')
    .replace(/^buf\s*([a-z0-9])$/, 'buffer$1')
    .replace(/[^a-z0-9]/g, '');
}

function sourceIndexForPass(pass: ShaderPassInfo, index: number): number {
  const keys = [
    pass.name,
    pass.type,
    passName(index, pass),
    passDisplayName(index, pass),
  ].map(normalizedSourceKey).filter(Boolean);
  const keySet = new Set(keys);
  const match = currentSourceEntries.findIndex((entry) =>
    keySet.has(normalizedSourceKey(entry.label)) ||
    keySet.has(normalizedSourceKey(entry.path)),
  );
  if (match >= 0) return match;

  if (currentShader?.renderpass?.length === currentSourceEntries.length) return index;
  return -1;
}

function openSourceForPass(pass: ShaderPassInfo, index: number): void {
  selectDetailTab('source');
  const sourceIndex = sourceIndexForPass(pass, index);
  void selectSourceEntry(sourceIndex >= 0 ? sourceIndex : 0);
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
  const toLocalUrl = (item: string): string => {
    const compatiblePath = item.replace(/\.ogv$/i, '.webm');
    return `${dataRoot}/${compatiblePath}`;
  };
  if (Array.isArray(value)) return value.map(toLocalUrl);
  return toLocalUrl(value);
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

function learningFor(entry: CatalogEntry): LearningRecord | undefined {
  return learningById.get(entry.id);
}

function learningOrderFor(entry: CatalogEntry): number {
  return learningFor(entry)?.learning_order ?? Number.MAX_SAFE_INTEGER - 10_000 + shaderSequenceFor(entry);
}

function learningCategorySummaryFor(entry: CatalogEntry): string {
  const record = learningFor(entry);
  if (!record) return topicSummaryFor(entry);
  return `${record.primary_chapter_title} · ${roleLabel(record.role)} · 难度 ${record.difficulty}`;
}

function roleLabel(role: LearningRole | string): string {
  const labels: Record<string, string> = {
    tutorial: '教程',
    reference: '参考',
    core: '核心',
    'case-study': '案例',
    advanced: '进阶',
    capstone: '综合',
  };
  return labels[role] ?? role;
}

const chapterManualPaths: Record<string, string> = {};

function rebuildChapterManualPaths(stages: LearningMapFile['stages']): void {
  for (const [stageIndex, stage] of stages.entries()) {
    const stageDirectory = `${String(stageIndex + 1).padStart(2, '0')}-${stage.id}`;
    for (const [chapterIndex, chapter] of stage.chapters.entries()) {
      const chapterId = chapter.id.startsWith(`${stage.id}.`) ? chapter.id.slice(stage.id.length + 1) : chapter.id;
      chapterManualPaths[chapter.id] = `/curation/02-知识系统/深度教学手册/${stageDirectory}/${String(chapterIndex + 1).padStart(2, '0')}-${chapterId}.md`;
    }
  }
}

const technicalClusterLinks: TechnicalClusterLink[] = [
  {
    label: '2D 形状/Mask/抗锯齿',
    href: '/curation/02-知识系统/深度教学手册/技术簇/二维形状Mask与抗锯齿.md',
    keywords: ['foundation.shaping-2d', 'shaping-2d', '2d sdf', '2D SDF', '二维 SDF', '形状函数', 'mask', '遮罩', 'smoothstep', 'fwidth', '抗锯齿', '描边', '线段', '曲线', 'bezier', 'segment', 'stroke', 'filtered grid', 'filtered checker', 'bandlimited', 'hexagons', 'tile', 'cell id', '极坐标', 'log-polar', 'glow', 'halo', '2d signed distance functions', 'Smiley Tutorial', 'Glorious Line Algorithm', 'Bezier - Signed Distance'],
  },
  {
    label: '水体与海面',
    href: '/curation/02-知识系统/深度教学手册/技术簇/水体与海面.md',
    keywords: ['natural.water-ocean', 'water-ocean', '水体', '海面', '海洋', '水面', '浪', '高度场', 'water', 'ocean', 'sea', 'river', 'lake', 'wave'],
  },
  {
    label: 'SDF 基元与组合',
    href: '/curation/02-知识系统/深度教学手册/技术簇/SDF构型与组合.md',
    keywords: ['geometry.sdf-primitives-composition', 'sdf-primitives-composition', 'sdf', 'raymarch', 'ray marching', '距离场', '符号距离', '基元', '布尔', 'primitive'],
  },
  {
    label: '空间折叠/分形',
    href: '/curation/02-知识系统/深度教学手册/技术簇/空间重复折叠.md',
    keywords: ['geometry.space-repetition-folding', 'space-repetition-folding', '空间重复', '镜像', '折叠', '分形', 'fractal', 'folding', 'repeat', 'repetition', 'menger', 'mandelbulb', 'julia', 'kifs', 'ifs', 'orbit trap', 'kaleidoscope', 'tiling', 'poincare', 'coxeter', 'droste', 'portal', 'polyhedral', 'icosahedron'],
  },
  {
    label: '体素/DDA/网格遍历',
    href: '/curation/02-知识系统/深度教学手册/技术簇/体素与网格遍历.md',
    keywords: ['geometry.voxel-grid', 'voxel-grid', '体素', '网格遍历', '离散空间', 'dda', 'voxel', 'voxel dda', 'grid traversal', 'raycasting', 'raycaster', 'cell boundary', 'cell traversal', 'branchless', 'minecraft', 'cubemap volume', 'packed volume', 'voxel cone tracing', 'minmax', 'quadtree', 'octree'],
  },
  {
    label: '透明/折射/Fresnel',
    href: '/curation/02-知识系统/深度教学手册/技术簇/反射折射与透明材质.md',
    keywords: ['material.reflection-refraction-fresnel', 'reflection-refraction-fresnel', '反射', '折射', '透明', '玻璃', '晶体', 'fresnel', 'reflection', 'refraction', 'glass', 'crystal'],
  },
  {
    label: 'PBR/BRDF/路径采样',
    href: '/curation/02-知识系统/深度教学手册/技术簇/PBR与BRDF.md',
    keywords: ['material.pbr-brdf', 'pbr-brdf', 'pbr', 'brdf', 'bsdf', 'ggx', 'roughness', 'metallic', 'metalness', 'cook-torrance', 'disney', 'ibl', 'area light', 'mis', 'path tracing', '路径追踪', '面积光', '粗糙度', '金属度', '采样', '材质'],
  },
  {
    label: '后处理/景深/CRT',
    href: '/curation/02-知识系统/深度教学手册/技术簇/后处理与色彩.md',
    keywords: ['material.postprocess-color', 'postprocess-color', '后处理', 'bloom', 'glow', '景深', 'dof', 'blur', 'bokeh', 'motion blur', '运动模糊', 'tonemap', 'tone mapping', '色调映射', 'dither', 'crt', 'vcr', 'glitch', 'scanline', 'god rays', 'radial blur', 'lens flare'],
  },
  {
    label: '复古媒体/像素/CRT-VHS',
    href: '/curation/02-知识系统/深度教学手册/技术簇/复古媒体管线.md',
    keywords: ['retro-media-pipeline', '复古媒体', '像素调色', '像素风', 'CRT', 'VHS', 'VCR', 'TV glitch', 'scanline', 'shadow mask', 'RGB mask', 'subpixel', 'Game Boy', 'Gameboy', 'C64', 'Commodore', 'Pico-8', 'NES', 'palette', 'dither', 'Bayer', 'ordered dithering', 'pixel art', 'pixelate', 'ASCII', 'bitmask font', 'sprite', 'tile', 'chiptune', 'Sound pass', 'FixingPixelArt', 'GM Shaders CRT', 'Meta CRT', 'VCR distortion', 'Distorted TV', 'Pixel Art Aesthetics', 'Palette Dithering Test', 'Ascii Art', 'Mario World 1-1'],
  },
  {
    label: '云雾烟与体积积分',
    href: '/curation/02-知识系统/深度教学手册/技术簇/云雾与体积渲染.md',
    keywords: ['natural.clouds-fog-volume', 'clouds-fog-volume', '云', '雾', '烟', '体积', '大气', '散射', 'cloud', 'fog', 'smoke', 'volume', 'volumetric', 'atmosphere', 'scattering', 'rayleigh', 'mie'],
  },
  {
    label: '火焰/极光/闪电/能量线',
    href: '/curation/02-知识系统/深度教学手册/技术簇/火焰极光与能量线.md',
    keywords: ['natural.fire-energy', 'fire-energy', '火焰', '极光', '闪电', '等离子', '能量线', '火球', '爆炸', '电弧', '激光', 'fire', 'flame', 'aurora', 'lightning', 'plasma', 'laser', 'explosion', 'sparks', 'emissive volume', 'curve distance', 'volumetric lines', 'blackbody'],
  },
  {
    label: '地形/高度场',
    href: '/curation/02-知识系统/深度教学手册/技术簇/地形与高度场.md',
    keywords: ['natural.terrain-landscape', 'geometry.heightfield-tracing', 'terrain-landscape', 'heightfield-tracing', '地形', '山谷', '沙漠', '高度场', '侵蚀', '山脉', 'terrain', 'heightfield', 'landscape', 'mountain', 'desert', 'canyon', 'erosion'],
  },
  {
    label: '多 Pass/反馈',
    href: '/curation/02-知识系统/深度教学手册/技术簇/多Pass反馈.md',
    keywords: ['systems.multipass-feedback', 'multipass-feedback', '多 pass', '反馈', '时间累积', '重投影', '降噪', 'buffer', 'feedback', 'temporal', 'reprojection', 'reservoir', 'taa', 'denoising', 'radiance cascades', 'light propagation volume'],
  },
  {
    label: '音频与交互',
    href: '/curation/02-知识系统/深度教学手册/技术簇/音频与交互.md',
    keywords: ['systems.audio-interaction', 'audio-interaction', '音频', '交互', 'sound pass', 'music', 'musicstream', 'mic', 'keyboard', 'mouse', 'webcam'],
  },
  {
    label: '输入通道/状态调试',
    href: '/curation/02-知识系统/深度教学手册/技术簇/输入状态与控制.md',
    keywords: ['input-state-controls', '输入通道', '事件边沿', '状态调试', 'input channel', 'input state', 'event edge', 'iMouse', 'keyboard texture', 'texelFetch', 'key code', 'held', 'pressed', 'toggle', 'mouse', 'keyboard', 'active control', 'input replay', 'state inspector', 'Input - Mouse', 'Input - Keyboard', 'GLSL Auto Tetris', 'Super Shader GUI 98', 'BattleShips', 'Basic Color Picker', 'Commodore 64'],
  },
  {
    label: '纹理/Cubemap/媒体',
    href: '/curation/02-知识系统/深度教学手册/技术簇/纹理与媒体采样.md',
    keywords: ['systems.texture-media', 'texture-media', '纹理', '贴图', '采样', '外部媒体', 'texture', 'texture sampling', 'texturegrad', 'texturelod', 'mipmap', 'lod', 'no-tile', 'detiling', 'triplanar', 'cubemap', 'cube map', 'environment map', 'reprojection', 'video', 'webcam', 'musicstream', 'external media', 'volume', 'atlas', 'packed volume', 'media-input.texture', 'media-input.cubemap', 'media-input.video', 'media-input.volume'],
  },
  {
    label: '媒体依赖/预览诊断',
    href: '/curation/02-知识系统/深度教学手册/技术簇/媒体依赖管线.md',
    keywords: ['media-dependency-pipeline', '媒体依赖', '资源语义', '预览诊断', '输入诊断', 'asset manifest', 'channel manifest', 'external media dependency', 'preview diagnosis', 'missing media', 'fallback', 'musicstream', 'music texture', 'video frame missing', 'webcam', 'custom texture', 'SetTexture', 'cubemap proxy', 'generated atlas', 'buffer atlas', 'metadata-only', 'content source', 'geometry source', 'data carrier', 'Gameboy', 'oilArt', 'Ascii Art', 'Extruded Video Image', 'notebook drawings', 'Load Custom Textures', 'Reprojection II', 'STARRY NIGHT', 'Copper Flesh', 'Fantasy Escape', 'Then and Before'],
  },
  {
    label: '模拟/流体/粒子',
    href: '/curation/02-知识系统/深度教学手册/技术簇/模拟流体与粒子.md',
    keywords: ['systems.simulation-fluid-particles', 'simulation-fluid-particles', '模拟', '流体', '粒子', '反应扩散', '元胞自动机', '水波', '水文', '速度场', '压力场', '密度场', 'simulation', 'fluid', 'particles', 'particle buffer', 'reaction diffusion', 'cellular automata', 'advection', 'velocity field', 'pressure', 'divergence', 'sph', 'boids', 'slime', 'life', 'game of life', 'outflow', 'lattice boltzmann', 'vorticity', 'smoke', 'ink'],
  },
  {
    label: '应用/游戏/UI/文字',
    href: '/curation/02-知识系统/深度教学手册/技术簇/Shader应用游戏与UI.md',
    keywords: ['systems.shader-app-game-ui', 'shader-app-game-ui', '应用', '小游戏', '游戏', 'GUI', 'UI', '界面', '控件', '按钮', '窗口', '文字', '字体', '文本', '调试', '状态机', '字符显存', '终端', 'shader app', 'mini game', 'game', 'gui', 'ui', 'button', 'control', 'window', 'font', 'text', 'text rendering', 'sdf font', 'bitmap font', 'hud', 'terminal', 'keyboard', 'mouse', 'state machine', 'buffer state', 'texel storage', 'cnn', 'hangman', 'battleships', 'doom', 'voxel game', 'color picker', 'vector graphics'],
  },
  {
    label: 'Shader 引擎/状态运行时',
    href: '/curation/02-知识系统/深度教学手册/技术簇/Shader引擎运行时.md',
    keywords: ['shader-engine-runtime', 'shader engine', 'runtime', '运行时', '引擎工程', '状态纹理', 'state texture', 'feedback state', 'texel storage', 'entity slot', 'GameState', 'update loop', 'buffer memory', 'pass dataflow', 'Doom', 'Quake', 'Voxel Game', 'BattleShips', 'Auto Tetris', 'Pixel Shader Dungeon', 'Marble Marcher', 'Commodore 64', 'Unreal Intro', 'sector', 'sidedef', 'brush', 'CSG', 'voxel chunk', 'DDA', 'bit-packed board', 'terminal VM', 'BASIC', 'lightmap', 'atlas', 'mipmap', 'HUD', 'console', 'scripted input', 'warm-up'],
  },
  {
    label: '风格化/插画/NPR',
    href: '/curation/02-知识系统/深度教学手册/技术簇/风格化插画.md',
    keywords: ['composition.style-illustration', 'style-illustration', '风格化', '插画', '海报', '笔触', '非真实感', '线稿', '纸雕', '剪纸', '水彩', '点描', '素描', '复古', '像素风', 'CRT', 'NPR', 'stylized', 'illustration', 'poster', 'brush', 'stroke', 'ink', 'watercolor', 'stipple', 'pointillism', 'hatching', 'sketch', 'toon', 'cel shading', 'outline', 'halftone', 'paper cut', 'paper texture', 'alpha plane', 'mask atlas', 'buffer to paint', 'gradient guided', 'G-buffer', 'normal depth edge', 'inkWeight', 'palette quantization', 'Bayer dithering', 'CRT', 'scanline', 'slot mask', 'progressive tile', 'fixed camera illustration', 'synthwave', 'retro', 'pixel art', 'crt', 'vhs', 'palette', 'limited palette', 'composition', 'Cyber Fuji', 'Painting with Code', 'Power Chainsaw Man', 'Paper-cut Light Box', 'Brush Experiment', 'Ohanami Stipple', 'Hand-drawn Sketch', 'Noise Contour', 'Ink Drawing', '80s raymarching', 'Pixel Art Aesthetics', 'Meta CRT', 'Waterfall Procedural GFX'],
  },
  {
    label: '大型场景/模块化/镜头',
    href: '/curation/02-知识系统/深度教学手册/技术簇/大型场景组织.md',
    keywords: ['composition.large-scene-organization', 'large-scene-organization', '大型场景', '场景组织', '材质 ID', '材质id', '对象 ID', '模块化', '镜头', '相机', '调试层', 'pass budget', 'scene graph', 'material id', 'object id', 'module function', 'camera path', 'shot table', 'debug layer', 'module graph', 'bounding box', 'bitmask', 'dda', 'proxy', 'reprojection', 'dof', 'motion blur', 'city', 'road', 'vehicle', 'short film', 'timeline', 'portal', 'non-euclidean', 'planet', 'flight simulator', 'vr', 'diorama', 'character', 'large sdf', 'mach 1', 'rainforest', 'shuto highway', 'wonderland', 'space glider'],
  },
  {
    label: 'CineShader/固定镜头/短片',
    href: '/curation/02-知识系统/深度教学手册/技术簇/镜头线索与固定视角.md',
    keywords: ['cinematic-cues-fixed-camera', 'CineShader', 'cine shader', '固定镜头', '电影感', '短片', '片头', '镜头', '时间轴', 'cue sheet', 'camera path', 'CameraPath', 'SceneState', 'shot table', 'beatid', 'section', 'BPM', 'StartOffset', 'letterbox', 'bokeh', 'rain drop', 'rain drops', 'dof', 'motion blur', 'Sound pass', 'mainSound', 'musicstream', 'fixed camera', 'cinematic', 'timeline', 'short film', 'intro', 'storyboard', 'orthographic asset', 'alpha thickness', 'poster', 'reference layer', 'painted to camera', 'fixed shot', 'godray', 'rain sheets', 'layer solo', 'timeline scrubber', 'Oblivion', 'Mach 1', 'Tokyo', 'The Drive Home', 'Paroi Jaune', 'Rainy London', 'Morning Commute', 'The Exorcist', 'Fight Club', 'Neptune Racing', 'Desert Passage', 'Homeward', 'Fantasy Escape', 'Sync Cord', 'Eve Arrives', 'Surfer Boy', 'Journey', 'Red Crash', 'CineShader Lava', 'Phantom Star'],
  },
  {
    label: '性能/短代码/Demoscene',
    href: '/curation/02-知识系统/深度教学手册/技术簇/性能与短代码.md',
    keywords: ['composition.performance-codegolf', 'performance-codegolf', '性能', '短代码', '压缩表达', 'Code Golf', 'Demoscene', '4K intro', 'PC4k', 'executable graphics', 'live coding', 'loop budget', 'cheap approximation', 'macro', 'minified', 'golfed', 'timeline', 'beat', 'section', 'scene table', 'bitmask', 'BPM', 'StartOffset', 'sample count', 'tanh tone map', 'distance reciprocal', 'singularity', 'phosphor', 'nox', 'fantasy escape', 'mountainbytes', 'sync cord', 'ashlar', 'primitive portrait'],
  },
  {
    label: '短码展开/可读改写',
    href: '/curation/02-知识系统/深度教学手册/技术簇/短代码扩展训练.md',
    keywords: ['short-code-expansion-training', '短码展开', '变量还原', '可读改写', '短代码反编译', 'code golf decompile', 'golfed shader', 'readable rewrite', 'formatted source', 'raw source', 'variable reuse', 'variable lifetime', 'for-header compression', 'macro expansion', 'bitmask decode', 'integer packed data', 'tone map experiment', 'singularity heatmap', 'iteration stack', 'ring contribution', 'Microraymarcher', 'Rocaille', 'Plasma', 'Cosmic', 'Phosphor', 'Nox', 'Mycorrhizae', 'Zippy Zaps', 'Mystery Mountains', 'AsciiArt Teapot', 'Fantasy Escape'],
  },
  {
    label: '公式/密度/短码隧道',
    href: '/curation/02-知识系统/深度教学手册/技术簇/公式密度与隧道.md',
    keywords: ['formula-density-tunnels', '公式意象', '密度积分', '短码隧道', '飞行隧道', '非 SDF', '非sdf', 'log-polar', 'log polar', 'density accumulation', 'distance reciprocal', '1/d', '1/s', 'tanh tone map', 'formula blackhole', 'black hole formula', 'glowing tunnel', 'density tunnel', 'path flight', 'P(z)', 'mycorrhizae', 'singularity', 'clearly a bug', 'phosphor', 'root sanctum', 'then and before', 'dark transit', 'accretion', 'microraymarcher'],
  },
  {
    label: '复刻/完整Demo/工程案例',
    href: '/curation/02-知识系统/深度教学手册/技术簇/复刻与Demoscene.md',
    keywords: ['composition.remake-demoscene', 'remake-demoscene', '复刻', '致敬', '完整 demo', '工程案例', 'remake', 'tribute', 'demo production', 'compressed asset', 'procedural scene', 'Quake', 'Doom', 'Mario', 'Unreal', 'Fight Club', 'Terminator', 'ZX Spectrum', 'loader', 'CineShader', 'sector', 'brush', 'CSG', 'sprite', 'chiptune', 'Sound pass', 'CRT', 'cue sheet', 'audiovisual', 'mainSound', 'game remake', 'movie poster', 'shader engine', 'loader simulator'],
  },
  {
    label: '星空/行星/宇宙背景',
    href: '/curation/02-知识系统/深度教学手册/技术簇/太空天体背景.md',
    keywords: ['natural.space-planet-nebula', 'space-celestial-backgrounds', '星空', '星云', '行星', '宇宙', '银河', '黑洞', '天球', '程序星空', '宇宙背景', '太空背景', 'starfield', 'stars', 'galaxy', 'nebula', 'planet', 'black hole', 'celestial', 'spherical coordinate', 'ray-sphere', 'atmosphere shell', 'crater height map', 'Beer-Lambert', 'interstellar', 'stars and galaxy', 'kepler', 'protoplanet', 'night backbone', 'tiny planet clouds', 'kerr newman'],
  },
  {
    label: 'Hash/噪声/fBM',
    href: '/curation/02-知识系统/深度教学手册/技术簇/噪声fBM与域扭曲.md',
    keywords: ['foundation.hash-random-noise', 'hash-random-noise', 'hash', '随机', '噪声', 'fbm', '域扭曲', 'voronoi', 'worley', 'cellular', 'noise', 'random', 'domain warping', 'perlin', 'simplex'],
  },
];

function clusterLinksFor(entry: CatalogEntry): TechnicalClusterLink[] {
  const learning = learningFor(entry);
  const record = knowledgeFor(entry);
  const haystackParts = [
    entry.name,
    ...entry.tags,
    learning?.primary_chapter,
    learning?.primary_chapter_title,
    learning?.primary_stage,
    learning?.primary_stage_title,
    learning?.preview_capability,
    learning?.why_learn,
    ...(learning?.secondary_chapters ?? []),
    ...(learning?.secondary_chapter_titles ?? []),
    ...(learning?.key_takeaways ?? []),
    ...(record?.topics ?? []),
    ...(record?.shadertoy_tags ?? []),
    ...(record?.pass_names ?? []),
    ...Object.keys(record?.pass_types ?? {}),
    ...Object.keys(record?.input_types ?? {}),
    record?.visual_summary,
    record?.code_understanding,
    record?.rewritten_summary,
    record?.original_description,
  ].filter((value): value is string => typeof value === 'string' && value.length > 0);
  const haystack = haystackParts.join(' ').toLowerCase();
  return technicalClusterLinks
    .filter((cluster) => cluster.keywords.some((keyword) => haystack.includes(keyword.toLowerCase())))
    .slice(0, 3);
}

function appendLearningLinks(parent: HTMLElement, titleText: string, links: ManualLink[]): void {
  if (links.length === 0) return;
  const title = document.createElement('strong');
  title.textContent = titleText;
  const row = document.createElement('nav');
  row.className = 'learning-link-row';
  row.setAttribute('aria-label', titleText);
  for (const link of links) {
    const anchor = document.createElement('a');
    anchor.href = link.href;
    anchor.target = '_blank';
    anchor.rel = 'noreferrer';
    anchor.textContent = link.label;
    row.appendChild(anchor);
  }
  parent.append(title, row);
}

function compactText(value: string, limit: number): string {
  const text = value.replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1)}…`;
}

function uniqueLinks(links: ManualLink[]): ManualLink[] {
  const seen = new Set<string>();
  const out: ManualLink[] = [];
  for (const link of links) {
    if (!link.href || seen.has(link.href)) continue;
    seen.add(link.href);
    out.push(link);
  }
  return out;
}

function chapterLinksForLearning(learning: LearningRecord): ManualLink[] {
  const links: ManualLink[] = [
    { label: 'GLSL 入门', href: '/curation/02-知识系统/深度教学手册/00-GLSL零基础/说明.md' },
  ];

  const primaryHref = chapterManualPaths[learning.primary_chapter];
  if (primaryHref) links.push({ label: '主章节', href: primaryHref });

  for (let index = 0; index < learning.secondary_chapters.length; index += 1) {
    const chapter = learning.secondary_chapters[index];
    const href = chapterManualPaths[chapter];
    if (!href) continue;
    links.push({
      label: learning.secondary_chapter_titles[index] ? `辅助：${learning.secondary_chapter_titles[index]}` : '辅助章节',
      href,
    });
  }

  return uniqueLinks(links).slice(0, 4);
}

function appendLearningSubheading(parent: HTMLElement, text: string): void {
  const title = document.createElement('strong');
  title.className = 'learning-subheading';
  title.textContent = text;
  parent.appendChild(title);
}

function appendLearningActions(parent: HTMLElement, actions: Array<{ label: string; onClick: () => void }>): void {
  if (actions.length === 0) return;
  const row = document.createElement('div');
  row.className = 'learning-action-row';
  for (const action of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-action';
    button.textContent = action.label;
    button.addEventListener('click', action.onClick);
    row.appendChild(button);
  }
  parent.appendChild(row);
}

function userNoteFor(entry: CatalogEntry): string {
  return userNotes[entry.id] ?? '';
}

async function loadUserNote(entry: CatalogEntry): Promise<string> {
  const response = await fetch(`${userNotesUrl}?id=${encodeURIComponent(entry.id)}`);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const payload = await response.json() as UserNoteResponse;
  const note = typeof payload.note === 'string' ? payload.note.trim() : '';
  if (note) userNotes[entry.id] = note;
  else delete userNotes[entry.id];
  return note;
}

async function saveUserNote(entry: CatalogEntry, value: string): Promise<string> {
  const note = value.trim();
  const response = await fetch(userNotesUrl, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: entry.id, note }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);

  const payload = await response.json() as UserNoteResponse;
  const savedNote = typeof payload.note === 'string' ? payload.note.trim() : '';
  if (savedNote) userNotes[entry.id] = savedNote;
  else delete userNotes[entry.id];
  return savedNote;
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
  const min = window.innerWidth < 820 ? 280 : 340;
  const reservedStageWidth = window.innerWidth < 1040 ? 240 : 300;
  const max = Math.max(min, window.innerWidth - reservedStageWidth);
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
  let activePointerId: number | null = null;
  const stopDrag = (event?: PointerEvent) => {
    if (event && activePointerId !== null && event.pointerId !== activePointerId) return;
    const pointerId = activePointerId;
    if (pointerId !== null && sidebarResize.hasPointerCapture(pointerId)) {
      sidebarResize.releasePointerCapture(pointerId);
    }
    activePointerId = null;
    dragging = false;
    sidebarResize.classList.remove('is-dragging');
    document.body.classList.remove('is-resizing-sidebar');
  };

  sidebarResize.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    activePointerId = event.pointerId;
    dragging = true;
    sidebarResize.classList.add('is-dragging');
    document.body.classList.add('is-resizing-sidebar');
    sidebarResize.setPointerCapture(event.pointerId);
    setSidebarWidth(event.clientX, true);
  });
  sidebarResize.addEventListener('pointermove', (event) => {
    if (!dragging || event.pointerId !== activePointerId) return;
    setSidebarWidth(event.clientX, true);
  });
  sidebarResize.addEventListener('pointerup', stopDrag);
  sidebarResize.addEventListener('pointercancel', stopDrag);
  sidebarResize.addEventListener('lostpointercapture', stopDrag);
  window.addEventListener('pointerup', stopDrag, true);
  window.addEventListener('pointercancel', stopDrag, true);
  window.addEventListener('mouseup', () => stopDrag(), true);
  window.addEventListener('blur', () => stopDrag());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopDrag();
  });
  sidebarResize.addEventListener('keydown', (event) => {
    const current = Number.parseFloat(getComputedStyle(shell).getPropertyValue('--sidebar-width')) || 640;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSidebarWidth(current - 24, true);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSidebarWidth(current + 24, true);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSidebarWidth(0, true);
    } else if (event.key === 'End') {
      event.preventDefault();
      setSidebarWidth(window.innerWidth, true);
    }
  });
  window.addEventListener('resize', () => {
    const current = Number.parseFloat(getComputedStyle(shell).getPropertyValue('--sidebar-width')) || 640;
    setSidebarWidth(current);
  });
}

function stopFpsMeter(label = 'FPS --'): void {
  if (fpsFrameHandle) {
    window.cancelAnimationFrame(fpsFrameHandle);
    fpsFrameHandle = 0;
  }
  fpsLastSampleTime = 0;
  fpsFrames = 0;
  fpsMeter.textContent = label;
}

function startFpsMeter(): void {
  stopFpsMeter('FPS ...');

  const tick = (time: number) => {
    if (!currentRenderer) {
      stopFpsMeter();
      return;
    }

    if (!fpsLastSampleTime) fpsLastSampleTime = time;
    fpsFrames += 1;
    const elapsed = time - fpsLastSampleTime;
    if (elapsed >= 800) {
      const fps = Math.round((fpsFrames * 1000) / elapsed);
      fpsMeter.textContent = `${fps} FPS`;
      fpsLastSampleTime = time;
      fpsFrames = 0;
    }
    fpsFrameHandle = window.requestAnimationFrame(tick);
  };

  fpsFrameHandle = window.requestAnimationFrame(tick);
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
  const learning = learningFor(entry);
  const sequence = shaderSequenceFor(entry);
  const haystack = [
    entry.name,
    entry.author,
    entry.id,
    String(sequence),
    `#${sequence}`,
    userNoteFor(entry),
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
    learning?.primary_stage,
    learning?.primary_stage_title,
    learning?.primary_chapter,
    learning?.primary_chapter_title,
    learning?.primary_mechanism,
    learning?.primary_mechanism_title,
    learning?.primary_mechanism_group_title,
    ...(learning?.secondary_chapters ?? []),
    ...(learning?.secondary_chapter_titles ?? []),
    ...(learning?.secondary_mechanisms ?? []),
    ...(learning?.secondary_mechanism_titles ?? []),
    ...(learning?.public_logic_refs ?? []),
    ...(learning?.representations ?? []),
    ...(learning?.queries ?? []),
    ...(learning?.state_models ?? []),
    ...(learning?.shading_models ?? []),
    ...(learning?.engine_targets ?? []),
    learning ? roleLabel(learning.role) : '',
    learning?.why_learn,
    ...(learning?.key_takeaways ?? []),
    ...(learning?.prerequisites ?? []),
    ...(learning?.practice_prompts ?? []),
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
  const learning = learningFor(entry);
  const name = entry.name.toLowerCase();
  const sequence = shaderSequenceFor(entry);
  const summary = [
    String(sequence),
    `#${sequence}`,
    userNoteFor(entry),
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
    learning?.primary_stage_title,
    learning?.primary_chapter_title,
    learning?.primary_mechanism_title,
    learning?.primary_mechanism_group_title,
    learning?.why_learn,
    ...(learning?.secondary_chapter_titles ?? []),
    ...(learning?.secondary_mechanism_titles ?? []),
    ...(learning?.public_logic_refs ?? []),
    ...(learning?.representations ?? []),
    ...(learning?.queries ?? []),
    ...(learning?.state_models ?? []),
    ...(learning?.shading_models ?? []),
    ...(learning?.engine_targets ?? []),
    ...(learning?.key_takeaways ?? []),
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

function splitNumberedTeachingItems(text: string): { introduction: string; items: string[] } {
  const introduction: string[] = [];
  const items: string[] = [];
  let current: string[] | undefined;

  for (const line of text.replace(/\r/g, '').split('\n')) {
    const itemStart = /^\s*\d+[.、]\s+(.+)$/.exec(line);
    if (itemStart) {
      if (current) items.push(current.join('\n').trim());
      current = [itemStart[1]];
      continue;
    }
    if (current) {
      current.push(line);
    } else {
      introduction.push(line);
    }
  }

  if (current) items.push(current.join('\n').trim());
  return {
    introduction: introduction.join('\n').trim(),
    items: items.filter(Boolean),
  };
}

function addAlgorithmList(parent: HTMLElement, text: string): void {
  const { introduction, items } = splitNumberedTeachingItems(text);
  if (items.length < 2) {
    setText(parent, text, 'code-explanation-copy');
    return;
  }

  if (introduction) {
    setText(parent, introduction, 'code-explanation-copy code-algorithm-introduction');
  }

  const list = document.createElement('ol');
  list.className = 'code-algorithm-list';
  for (const item of items) {
    const listItem = document.createElement('li');
    const titleEnd = item.indexOf('。');
    if (titleEnd > 0 && titleEnd < 100) {
      const title = document.createElement('strong');
      title.className = 'code-algorithm-title';
      title.textContent = item.slice(0, titleEnd + 1);
      listItem.appendChild(title);

      const body = item.slice(titleEnd + 1).trim();
      if (body) {
        const copy = document.createElement('span');
        copy.className = 'code-algorithm-copy';
        copy.textContent = body;
        listItem.appendChild(copy);
      }
    } else {
      listItem.textContent = item;
    }
    list.appendChild(listItem);
  }
  parent.appendChild(list);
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

function addUserNoteEditor(parent: HTMLElement, entry: CatalogEntry): void {
  const section = document.createElement('section');
  section.className = 'analysis-section user-note-section';

  const titleElement = document.createElement('h4');
  titleElement.textContent = '用户笔记';

  const input = document.createElement('textarea');
  input.className = 'user-note-input';
  input.value = userNoteFor(entry);
  input.placeholder = '输入这个 shader 的个人学习笔记、实验想法或复用场景。内容会自动保存到逐篇分析。';
  input.setAttribute('aria-label', `${entry.name} 的用户笔记`);

  const saveState = document.createElement('p');
  saveState.className = 'user-note-status';
  saveState.textContent = '正在读取逐篇分析中的笔记...';

  let saveTimer = 0;
  let isDirty = false;
  let saveVersion = 0;
  void loadUserNote(entry).then((note) => {
    if (isDirty) return;
    input.value = note;
    saveState.textContent = note ? '已从逐篇分析读取。' : '未填写用户笔记。';
  }).catch((error) => {
    if (!isDirty) saveState.textContent = `读取失败：${error instanceof Error ? error.message : String(error)}`;
  });

  input.addEventListener('input', () => {
    isDirty = true;
    const version = ++saveVersion;
    saveState.textContent = '正在保存...';
    window.clearTimeout(saveTimer);
    saveTimer = window.setTimeout(() => {
      void saveUserNote(entry, input.value).then((note) => {
        if (version !== saveVersion) return;
        saveState.textContent = note ? '已保存到逐篇分析。' : '已从逐篇分析清除。';
      }).catch((error) => {
        if (version !== saveVersion) return;
        saveState.textContent = `保存失败：${error instanceof Error ? error.message : String(error)}`;
      });
    }, 280);
  });

  section.append(titleElement, input, saveState);
  parent.appendChild(section);
}

function addLearningOverview(parent: HTMLElement, learning: LearningRecord, entry: CatalogEntry): void {
  const overview = document.createElement('div');
  overview.className = 'learning-overview';

  const heading = document.createElement('strong');
  heading.textContent = '本 shader 学什么';

  const summary = document.createElement('p');
  summary.textContent = compactText(learning.why_learn || `${entry.name} 适合学习 ${learning.primary_chapter_title}。`, 360);

  overview.append(heading, summary);
  parent.appendChild(overview);
}

function addLearningMeta(parent: HTMLElement, learning: LearningRecord): void {
  const meta = document.createElement('div');
  meta.className = 'meta-grid learning-meta-grid';
  appendMetaRows(meta, [
    ['学习阶段', learning.primary_stage_title],
    ['学习分类', learning.primary_chapter_title],
    ['辅助章节', learning.secondary_chapter_titles.join(' | ') || '无'],
    ['复核状态', learning.review_status],
  ]);
  parent.appendChild(meta);
}

function addLearningPath(parent: HTMLElement, learning: LearningRecord, entry: CatalogEntry): void {
  const block = document.createElement('div');
  block.className = 'learning-block';
  appendLearningSubheading(block, '继续阅读');
  appendLearningLinks(block, '学习路径', chapterLinksForLearning(learning));
  parent.appendChild(block);
}

function addTechniqueLayers(parent: HTMLElement, learning: LearningRecord, capability: PreviewCapabilityRecord): void {
  const mediaPattern = /音频|鼠标|键盘|交互|纹理|Cubemap|视频|外部媒体/;
  const mediaAndInputs = learning.secondary_chapter_titles.filter((title) => mediaPattern.test(title));
  const implementation = [learning.primary_chapter_title, ...learning.secondary_chapter_titles]
    .filter((title) => !mediaPattern.test(title));

  const layers = [
    ['核心实现', implementation.slice(0, 5)],
    ['辅助/输入', mediaAndInputs.concat(implementation.slice(5, 8)).slice(0, 5)],
    ['运行能力', uniqueRuntimeLabels([capability.label]).slice(0, 5)],
  ];

  if (layers.every(([, items]) => items.length === 0)) return;

  const block = document.createElement('div');
  block.className = 'learning-block';
  appendLearningSubheading(block, '技术分层');

  const grid = document.createElement('div');
  grid.className = 'learning-tech-grid';
  for (const [label, items] of layers) {
    const column = document.createElement('div');
    column.className = 'learning-tech-column';
    const title = document.createElement('span');
    title.textContent = label;
    column.appendChild(title);
    if (items.length === 0) {
      const empty = document.createElement('em');
      empty.textContent = '无明确标签';
      column.appendChild(empty);
    } else {
      const list = document.createElement('ul');
      for (const item of items) {
        const li = document.createElement('li');
        li.textContent = item;
        list.appendChild(li);
      }
      column.appendChild(list);
    }
    grid.appendChild(column);
  }
  block.appendChild(grid);
  parent.appendChild(block);
}

function uniqueRuntimeLabels(values: string[]): string[] {
  return [...new Set(values.map((value) => value.trim()).filter(Boolean))];
}

function shaderPassesForEntry(entry: CatalogEntry): ShaderPassInfo[] {
  return selectedId === entry.id ? currentShader?.renderpass ?? [] : [];
}

function passTypeLabel(type: string | undefined): string {
  const labels: Record<string, string> = {
    buffer: 'Buffer',
    common: 'Common',
    cubemap: 'Cubemap',
    image: 'Image',
    sound: 'Sound',
  };
  return labels[type ?? ''] ?? (type || 'Pass');
}

function inputTypeLabel(type: string | undefined): string {
  const labels: Record<string, string> = {
    buffer: 'buffer',
    cubemap: 'cubemap',
    keyboard: 'keyboard',
    mic: 'mic',
    music: 'music',
    musicstream: 'musicstream',
    texture: 'texture',
    video: 'video',
    volume: 'volume',
    webcam: 'webcam',
  };
  return labels[type ?? ''] ?? (type || 'input');
}

function passOutputSummary(pass: ShaderPassInfo): string {
  if (pass.outputs?.length) {
    return `输出 ${pass.outputs.map((output) => `${output.channel ?? 0}:${output.id ?? 'unknown'}`).join(', ')}`;
  }
  if (pass.type === 'sound') return '输出 sound 音频';
  if (pass.type === 'common') return '共享函数与常量';
  return '无显式输出';
}

function buildPassOutputIndex(passes: ShaderPassInfo[]): Map<string, { index: number; label: string }> {
  const outputs = new Map<string, { index: number; label: string }>();
  passes.forEach((pass, index) => {
    for (const output of pass.outputs ?? []) {
      if (!output.id) continue;
      outputs.set(output.id, { index, label: passDisplayName(index, pass) });
    }
  });
  return outputs;
}

function passInputDescription(
  input: ShaderPassInputInfo,
  passIndex: number,
  outputs: Map<string, { index: number; label: string }>,
): { text: string; isFeedback: boolean } {
  const type = inputTypeLabel(input.type);
  const source = input.id ? outputs.get(input.id) : undefined;
  if (input.type === 'buffer' && source) {
    const isFeedback = source.index === passIndex;
    return {
      text: `${type} <- ${source.label}${isFeedback ? ' (自反馈)' : ''}`,
      isFeedback,
    };
  }

  const name = input.filepath ? basename(input.filepath) : input.id || input.src || '';
  return {
    text: name ? `${type} · ${name}` : type,
    isFeedback: false,
  };
}

function addPassFlowGraph(parent: HTMLElement, entry: CatalogEntry): void {
  const passes = shaderPassesForEntry(entry);
  const graph = document.createElement('div');
  graph.className = 'pass-flow-graph';

  if (passes.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'pass-flow-empty';
    empty.textContent = '正在等待 shader JSON，加载后显示 pass、channel、buffer 反馈和媒体输入关系。';
    graph.appendChild(empty);
    parent.appendChild(graph);
    return;
  }

  const outputs = buildPassOutputIndex(passes);
  for (const [index, pass] of passes.entries()) {
    const node = document.createElement('div');
    node.className = 'pass-flow-node';

    const header = document.createElement('div');
    header.className = 'pass-flow-node-header';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'pass-flow-title-wrap';
    const nodeTitle = document.createElement('strong');
    nodeTitle.textContent = passDisplayName(index, pass);
    const nodeType = document.createElement('span');
    nodeType.className = 'pass-flow-type';
    nodeType.textContent = passTypeLabel(pass.type);
    titleWrap.append(nodeTitle, nodeType);

    const sourceButton = document.createElement('button');
    sourceButton.type = 'button';
    sourceButton.className = 'text-action pass-flow-source-button';
    sourceButton.textContent = '源码';
    sourceButton.setAttribute('aria-label', `打开 ${entry.name} 的 ${passDisplayName(index, pass)} 源码`);
    sourceButton.addEventListener('click', () => {
      openSourceForPass(pass, index);
    });

    header.append(titleWrap, sourceButton);
    node.appendChild(header);

    const output = document.createElement('div');
    output.className = 'pass-flow-output';
    output.textContent = passOutputSummary(pass);
    node.appendChild(output);

    const inputs = document.createElement('div');
    inputs.className = 'pass-flow-input-list';
    const sortedInputs = [...(pass.inputs ?? [])].sort((a, b) => (a.channel ?? 99) - (b.channel ?? 99));
    if (sortedInputs.length === 0) {
      const emptyInput = document.createElement('span');
      emptyInput.className = 'pass-flow-input is-empty';
      emptyInput.textContent = '无输入';
      inputs.appendChild(emptyInput);
    } else {
      for (const input of sortedInputs) {
        const row = document.createElement('div');
        const description = passInputDescription(input, index, outputs);
        row.className = description.isFeedback ? 'pass-flow-input is-feedback' : 'pass-flow-input';

        const channel = document.createElement('span');
        channel.className = 'pass-flow-channel';
        channel.textContent = `iChannel${input.channel ?? '?'}`;

        const detail = document.createElement('span');
        detail.textContent = description.text;
        row.append(channel, detail);
        inputs.appendChild(row);
      }
    }
    node.appendChild(inputs);
    graph.appendChild(node);
  }

  const note = document.createElement('p');
  note.className = 'pass-flow-note';
  note.textContent = '按 renderpass 顺序显示；buffer 输入会标出来源 pass，自反馈表示该 pass 读取上一帧自己的输出。';
  parent.append(graph, note);
}

function inputStateHaystack(entry: CatalogEntry): string {
  const learning = learningFor(entry);
  const record = knowledgeFor(entry);
  return [
    entry.id,
    entry.name,
    ...entry.tags,
    record?.deep_status,
    record?.visual_summary,
    record?.code_understanding,
    record?.rewritten_summary,
    record?.original_description,
    ...(record?.reusable_tips ?? []),
    ...(record?.limitations ?? []),
    learning?.why_learn,
    ...(learning?.key_takeaways ?? []),
  ].filter((value): value is string => typeof value === 'string' && value.length > 0).join(' ').toLowerCase();
}

function detectedInputKinds(entry: CatalogEntry, capability: PreviewCapabilityRecord): Set<string> {
  const record = knowledgeFor(entry);
  const passes = shaderPassesForEntry(entry);
  const kinds = new Set<string>();
  const haystack = inputStateHaystack(entry);
  const inputTypes = new Set<string>([
    ...Object.keys(record?.input_types ?? {}),
    ...Object.keys(capability.input_types ?? {}),
    ...passes.flatMap((pass) => (pass.inputs ?? []).map((input) => input.type ?? '')),
  ].filter(Boolean));
  const passTypes = new Set<string>([
    ...Object.keys(record?.pass_types ?? {}),
    ...Object.keys(capability.pass_types ?? {}),
    ...passes.map((pass) => pass.type ?? ''),
  ].filter(Boolean));

  if (inputTypes.has('keyboard') || /\binput - keyboard\b|\bkeyboard texture\b|key code|键盘纹理|方向键/.test(haystack)) kinds.add('keyboard');
  if (/\binput - mouse\b|\bimouse\b|\bmouse ray\b|\bmouse picking\b|鼠标|拖拽/.test(haystack)) kinds.add('mouse');
  if (['music', 'musicstream', 'mic'].some((type) => inputTypes.has(type)) || passTypes.has('sound') || /sound pass|mainsound|\bfft\b|音乐纹理|音频纹理|麦克风|musicstream/.test(haystack)) kinds.add('audio');
  if (passTypes.has('buffer') || inputTypes.has('buffer') || /feedback buffer|state texel|状态纹理|固定 texel|active control/.test(haystack)) kinds.add('feedback');
  if (['musicstream', 'video', 'webcam', 'volume'].some((type) => inputTypes.has(type)) || capability.missing_media_inputs.length > 0 || capability.unsupported_inputs.some((type) => ['video', 'webcam', 'volume'].includes(type))) kinds.add('media');

  return kinds;
}

function inputChannelSummaries(entry: CatalogEntry, capability: PreviewCapabilityRecord): string[] {
  const passes = shaderPassesForEntry(entry);
  if (passes.length > 0) {
    return passes.flatMap((pass, passIndex) =>
      [...(pass.inputs ?? [])]
        .sort((a, b) => (a.channel ?? 99) - (b.channel ?? 99))
        .map((input) => {
          const source = input.filepath ? ` · ${basename(input.filepath)}` : input.id ? ` · ${input.id}` : '';
          return `${passDisplayName(passIndex, pass)} iChannel${input.channel ?? '?'}: ${inputTypeLabel(input.type)}${source}`;
        }),
    ).slice(0, 8);
  }

  const record = knowledgeFor(entry);
  return Object.entries(record?.input_types ?? capability.input_types)
    .map(([type, count]) => `${inputTypeLabel(type)} x${count}`)
    .slice(0, 8);
}

function inputStateLearningRows(entry: CatalogEntry, capability: PreviewCapabilityRecord): InputStateLearningRow[] {
  const kinds = detectedInputKinds(entry, capability);
  const rows: InputStateLearningRow[] = [];

  if (kinds.has('mouse')) {
    rows.push({
      label: '鼠标 iMouse',
      contract: '`xy` 是按住位置，`abs(zw)` 是最后点击位置，`sign(z/w)` 表示按住与点击状态。',
      debug: '先显示红点、蓝点、拖拽线和四分量数值，再接相机、画笔或 UI hit test。',
      test: '点击、按住、拖动、释放、鼠标离开画布后返回。',
    });
  }

  if (kinds.has('keyboard')) {
    rows.push({
      label: '键盘纹理',
      contract: 'key code 是 x 坐标，row 0 held，row 1 pressed pulse，row 2 toggle，读取应使用 `texelFetch`。',
      debug: '显示常用 key code、三行状态、上一帧值和输入动作映射。',
      test: '长按、点按、快速连击、toggle 两次，确认持续态和边沿态没有混用。',
    });
  }

  if (kinds.has('audio')) {
    rows.push({
      label: '音频输入',
      contract: 'music/mic 通常是 FFT 与 waveform 数据；Sound pass 自合成则要找 `mainSound`、BPM、beat 和乐器层。',
      debug: '显示频谱 row、waveform row、当前 bin、合成/真实/静音状态。',
      test: '真实音频、合成音频、静音三种模式；检查画面在缺资源时是否仍可学习源码结构。',
    });
  }

  if (kinds.has('feedback')) {
    rows.push({
      label: 'Buffer 状态',
      contract: 'buffer 输入可能是上一帧颜色，也可能是固定 texel 状态数据库、棋盘、UI 状态或历史采样。',
      debug: '结合 Pass 图看 input -> state buffer -> image，标出自反馈、初始化、reset 和状态 texel。',
      test: '首次加载、等待 settle、重置、窗口尺寸变化、重复输入后的状态稳定性。',
    });
  }

  if (kinds.has('media')) {
    rows.push({
      label: '媒体资源',
      contract: 'video/webcam/volume/musicstream 依赖外部资源或浏览器权限，静态截图不能证明真实输入链路。',
      debug: '显示资源可用性、缺失列表、合成 fallback、真实/模拟输入切换。',
      test: '启用媒体、拒绝权限、缺资源 fallback、暂停/恢复媒体流。',
    });
  }

  return rows;
}

function addInputStateLearningPanel(parent: HTMLElement, entry: CatalogEntry, capability: PreviewCapabilityRecord): void {
  const rows = inputStateLearningRows(entry, capability);
  if (rows.length === 0) return;

  const block = document.createElement('div');
  block.className = 'learning-block input-state-block';
  appendLearningSubheading(block, '输入与状态调试');

  const summary = document.createElement('p');
  summary.className = 'input-state-summary';
  summary.textContent = '先验证输入契约和事件边沿，再看它们如何写入 buffer 或驱动画面。这个面板用于决定该手动测试什么。';
  block.appendChild(summary);

  const channels = inputChannelSummaries(entry, capability);
  if (channels.length > 0) {
    const channelList = document.createElement('div');
    channelList.className = 'input-state-channel-list';
    for (const item of channels) {
      const chip = document.createElement('span');
      chip.textContent = item;
      channelList.appendChild(chip);
    }
    block.appendChild(channelList);
  }

  const grid = document.createElement('div');
  grid.className = 'input-state-grid';
  for (const row of rows) {
    const card = document.createElement('div');
    card.className = 'input-state-card';

    const title = document.createElement('strong');
    title.textContent = row.label;

    const list = document.createElement('dl');
    for (const [label, value] of [
      ['契约', row.contract],
      ['调试', row.debug],
      ['测试', row.test],
    ] as Array<[string, string]>) {
      const dt = document.createElement('dt');
      dt.textContent = label;
      const dd = document.createElement('dd');
      dd.textContent = value;
      list.append(dt, dd);
    }

    card.append(title, list);
    grid.appendChild(card);
  }
  block.appendChild(grid);

  appendLearningActions(block, [
    {
      label: '打开输入技术簇',
      onClick: () => {
        window.open('/curation/02-知识系统/深度教学手册/技术簇/输入状态与控制.md', '_blank', 'noreferrer');
      },
    },
    {
      label: '查看 Pass 图',
      onClick: () => {
        selectDetailTab('analysis');
        document.querySelector('.pass-flow-graph')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      },
    },
  ]);

  parent.appendChild(block);
}

function addLearningPassEntry(parent: HTMLElement, entry: CatalogEntry, capability: PreviewCapabilityRecord): void {
  const record = knowledgeFor(entry);
  const passSummary = Object.entries(record?.pass_types ?? capability.pass_types)
    .map(([type, count]) => `${type} x${count}`)
    .join(', ') || 'image x1';
  const inputSummary = Object.entries(record?.input_types ?? capability.input_types)
    .map(([type, count]) => `${type} x${count}`)
    .join(', ') || '无';
  const passNames = (record?.pass_names ?? []).slice(0, 8).join(' | ') || '未记录 pass 名称';
  const sourceFiles = (record?.source_files ?? []).map(basename).slice(0, 8).join(' | ') || '加载 shader 后查看源码 pass';

  const block = document.createElement('div');
  block.className = 'learning-block';
  appendLearningSubheading(block, 'Pass 与源码入口');

  const meta = document.createElement('div');
  meta.className = 'meta-grid learning-meta-grid';
  appendMetaRows(meta, [
    ['Pass', passSummary],
    ['输入', inputSummary],
    ['Pass 名称', passNames],
    ['源码文件', sourceFiles],
  ]);
  block.appendChild(meta);
  addPassFlowGraph(block, entry);

  appendLearningActions(block, [
    {
      label: '打开源码面板',
      onClick: () => {
        selectDetailTab('source');
      },
    },
    {
      label: '打开原站',
      onClick: () => {
        window.open(shaderUrlFor(entry), '_blank', 'noreferrer');
      },
    },
  ]);
  parent.appendChild(block);
}

function addRelatedLearningPreview(parent: HTMLElement, entry: CatalogEntry): void {
  const related = (relatedById.get(entry.id)?.related ?? []).slice(0, 4);
  if (related.length === 0) return;

  const block = document.createElement('div');
  block.className = 'learning-block';
  appendLearningSubheading(block, '同类案例对照');

  const list = document.createElement('div');
  list.className = 'learning-related-list';
  for (const item of related) {
    const row = document.createElement('div');
    row.className = 'learning-related-row';

    const title = document.createElement('button');
    title.type = 'button';
    title.className = 'text-action learning-related-title';
    title.textContent = item.zh_subtitle ? `${item.name} / ${item.zh_subtitle}` : item.name;
    title.addEventListener('click', () => {
      const target = selectEntryById(item.id);
      if (!target) return;
      void loadShader(target, true).then(() => {
        selectDetailTab('analysis');
      });
    });

    const meta = document.createElement('span');
    meta.textContent = compactMatchedTerms(item.matched_terms, 4).join(' · ') || item.topics.slice(0, 3).map((topic) => topicLabel(topic)).join(' · ');

    row.append(title, meta);
    list.appendChild(row);
  }

  block.appendChild(list);
  parent.appendChild(block);
}

function addCodeTeachingSection(
  parent: HTMLElement,
  record: KnowledgeRecord,
): void {
  const explanations = record.code_explanation_sections ?? [];

  const explanationByHeading = new Map(explanations.map((explanation) => [normalizedCodeTeachingHeading(explanation.heading), explanation]));
  const codeExplanations = codeTeachingHeadings
    .map((heading) => explanationByHeading.get(heading))
    .filter((explanation): explanation is { heading: string; content: string } => Boolean(explanation));
  if (codeExplanations.length === 0) return;

  const section = document.createElement('section');
  section.className = 'analysis-section code-teaching-section';

  const titleElement = document.createElement('h4');
  titleElement.textContent = '代码理解';
  section.appendChild(titleElement);

  for (const explanation of codeExplanations) {
    const block = document.createElement('div');
    block.className = 'code-explanation-block';
    const heading = document.createElement('h5');
    const normalizedHeading = normalizedCodeTeachingHeading(explanation.heading);
    heading.textContent = normalizedHeading;
    block.appendChild(heading);
    const isPseudocode = normalizedHeading === '整体流程伪代码';
    const isAlgorithm = normalizedHeading === '关键算法';
    if (isAlgorithm) {
      addAlgorithmList(block, explanation.content);
    } else {
      setText(block, explanation.content, isPseudocode
        ? 'code-explanation-copy code-pseudocode-copy'
        : 'code-explanation-copy');
    }
    section.appendChild(block);
  }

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
  const hasActiveInput = states.some((state) => state.state === 'active');
  const hasResumableInput = states.some((state) => state.state === 'idle' || state.state === 'ready');
  const hasLoadingInput = states.some((state) => state.state === 'loading');
  mediaStop.disabled = !hasActiveInput;

  if (inputs.length === 0) {
    mediaEnable.disabled = true;
    mediaEnable.textContent = '启用媒体输入';
    mediaStatus.textContent = '';
    return;
  }

  if (states.length > 0) {
    mediaEnable.disabled = !hasResumableInput;
    mediaEnable.textContent = hasResumableInput
      ? (hasActiveInput ? '启用待机媒体' : '启用媒体输入')
      : hasLoadingInput
        ? '媒体加载中'
        : hasActiveInput
          ? '媒体运行中'
          : '媒体不可用';
    mediaStatus.textContent = states
      .map((state) => `通道 ${state.channel} · ${runtimeMediaTypeLabels[state.type as RuntimeMediaInputType] ?? state.type} · ${runtimeMediaStateLabels[state.state]}`)
      .join(' · ');
    return;
  }

  mediaEnable.disabled = true;
  mediaEnable.textContent = '媒体准备中';
  mediaStatus.textContent = inputs
    .map((input) => `通道 ${input.channel} · ${runtimeMediaTypeLabels[input.type]} · 准备中`)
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
    updateMediaControls(currentShader, currentRenderer?.getMediaInputStates() ?? []);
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

function extractPseudocode(markdown: string): string {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const headingIndex = lines.findIndex((line) => /^###\s+整体流程伪代码\s*$/.test(line));
  if (headingIndex < 0) return '';

  const nextHeadingIndex = lines.findIndex((line, index) => index > headingIndex && /^#{1,3}\s+/.test(line));
  const section = lines.slice(headingIndex + 1, nextHeadingIndex < 0 ? lines.length : nextHeadingIndex).join('\n').trim();
  const fencedCode = section.match(/```[^\n]*\n([\s\S]*?)```/);
  return (fencedCode?.[1] ?? section).trim();
}

async function renderSourcePseudocode(record: KnowledgeRecord | undefined): Promise<void> {
  const requestId = ++sourcePseudocodeRequestId;
  sourcePseudocode.hidden = true;
  sourcePseudocodeContent.textContent = '';
  if (!record) return;

  try {
    const pseudocode = extractPseudocode(await loadText(record.document_path));
    if (requestId !== sourcePseudocodeRequestId || !pseudocode) return;
    sourcePseudocodeContent.textContent = pseudocode;
    sourcePseudocode.hidden = false;
  } catch {
    // The source tab remains usable when an optional deep-reading document cannot be loaded.
  }
}

function resetSourceCopyButton(): void {
  sourceCopyStateId += 1;
  if (sourceCopyTimer !== undefined) {
    window.clearTimeout(sourceCopyTimer);
    sourceCopyTimer = undefined;
  }
  sourceCopy.textContent = '复制源码';
  sourceCopy.disabled = true;
}

function enableSourceCopyButton(source: string): void {
  sourceCopy.disabled = source.length === 0;
}

async function copyText(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Some local browser contexts deny Clipboard API access; use the legacy path below.
    }
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('浏览器拒绝复制操作');
}

async function copyCurrentSource(): Promise<void> {
  const code = sourceCode.textContent ?? '';
  if (sourceCopy.disabled || code.length === 0) return;

  const stateId = ++sourceCopyStateId;
  sourceCopy.disabled = true;
  try {
    await copyText(code);
    sourceCopy.textContent = '已复制';
  } catch {
    sourceCopy.textContent = '复制失败';
  }

  sourceCopyTimer = window.setTimeout(() => {
    if (stateId !== sourceCopyStateId) return;
    sourceCopy.textContent = '复制源码';
    sourceCopy.disabled = false;
    sourceCopyTimer = undefined;
  }, 1600);
}

async function selectSourceEntry(index: number): Promise<void> {
  const entry = currentSourceEntries[index];
  if (!entry) return;
  const loadRequestId = ++sourceLoadRequestId;

  const buttons = Array.from(sourceFileList.querySelectorAll<HTMLButtonElement>('.source-file-button'));
  buttons.forEach((button, buttonIndex) => {
    button.classList.toggle('is-active', buttonIndex === index);
  });

  sourceCode.textContent = '正在加载源码...';
  resetSourceCopyButton();
  if (entry.path) {
    sourceRawLink.hidden = false;
    sourceRawLink.href = `/${entry.path}`;
  } else {
    sourceRawLink.hidden = true;
    sourceRawLink.removeAttribute('href');
  }

  try {
    const code = entry.code ?? (await loadText(entry.path ?? ''));
    if (loadRequestId !== sourceLoadRequestId) return;
    sourceCode.textContent = code;
    enableSourceCopyButton(code);
  } catch (err) {
    if (loadRequestId !== sourceLoadRequestId) return;
    const message = err instanceof Error ? err.message : String(err);
    sourceCode.textContent = `源码加载失败: ${message}`;
  }
}

function renderSourceFiles(entry: CatalogEntry, shader?: PreviewShader): void {
  const record = knowledgeFor(entry);
  const rawSourceEntries = (shader?.renderpass ?? []).map((pass, index) => {
    const sourceFiles = record?.source_files ?? [];
    const path = sourceFiles.find((file) =>
      normalizedSourceKey(file) === normalizedSourceKey(pass.name) ||
      normalizedSourceKey(file) === normalizedSourceKey(pass.type),
    ) ?? sourceFiles[index];
    return {
      label: path ? basename(path) : passName(index, pass),
      path,
      code: pass.code,
    };
  });
  currentSourceEntries = rawSourceEntries;
  sourceLoadRequestId += 1;
  resetSourceCopyButton();
  sourceFileList.innerHTML = '';
  sourceRawLink.hidden = true;
  sourceRawLink.removeAttribute('href');
  sourcePanelTitle.textContent = '原始 GLSL';
  sourceRawLink.textContent = '打开原始文件';
  void renderSourcePseudocode(record);

  if (currentSourceEntries.length === 0) {
    sourceCode.textContent = shader
      ? '这个 shader 没有可读取的原始 GLSL。'
      : '正在加载原始 GLSL...';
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
  analysis.innerHTML = '';

  if (!record) {
    analysisDocLink.hidden = true;
    analysisDocLink.onclick = null;
    const empty = document.createElement('div');
    empty.className = 'empty-analysis';
    setText(empty, '这个 shader 还没有接入中文深读文档。当前可以看本地渲染和原始 metadata，后续 01-深读源文档 批次补完后会自动出现在这里。');
    analysis.appendChild(empty);
    return;
  }

  analysisDocLink.hidden = false;
  analysisDocLink.onclick = () => {
    selectDetailTab('markdown');
    if (currentMarkdownPath !== record.document_path) {
      void renderMarkdownDocument(record);
    }
  };

  addSection(analysis, '简介', record.rewritten_summary);
  addSection(analysis, '视觉理解', record.visual_summary);
  addCodeTeachingSection(analysis, record);
  addListSection(analysis, '可复用技巧', record.reusable_tips);
  addListSection(analysis, '局限', record.limitations);
  addUserNoteEditor(analysis, entry);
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

    if (target) {
      const thumbnail = document.createElement('img');
      thumbnail.className = 'related-thumbnail';
      thumbnail.src = thumbnailUrl(target);
      thumbnail.alt = '';
      thumbnail.loading = 'lazy';
      section.appendChild(thumbnail);
    }

    const content = document.createElement('div');
    content.className = 'related-item-content';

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

    const terms = compactMatchedTerms(item.matched_terms);
    content.append(header, subtitle, meta);
    if (terms.length > 0) addPills(content, terms, 'pill term-pill');
    section.appendChild(content);
    relatedList.appendChild(section);
  }
}

function renderDescription(entry: CatalogEntry, meta?: MetaFile): void {
  const record = knowledgeFor(entry);
  const capability = capabilityFor(entry);
  const learning = learningFor(entry);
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
    ['学习分类', learning?.primary_chapter_title ?? '无'],
    ['学习阶段', learning?.primary_stage_title ?? '无'],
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

function createShaderCard(entry: CatalogEntry): HTMLElement {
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
    attributes.textContent = entry.tags.join(' · ') || '无标签';
    overlay.append(subtitle, attributes);
    button.append(image, sequence, overlay);
    button.addEventListener('click', () => {
      void loadShader(entry, true);
    });

    item.append(button);
    return item;
}

interface LearningListChapter {
  id: string;
  title: string;
  entries: CatalogEntry[];
  firstSequence: number;
}

interface LearningListStage {
  id: string;
  title: string;
  chapters: Map<string, LearningListChapter>;
  firstSequence: number;
}

function renderLearningMapList(): void {
  const stages = new Map<string, LearningListStage>();

  for (const entry of filtered) {
    const learning = learningFor(entry);
    const stageId = learning?.primary_stage ?? 'other';
    const stageTitle = learning?.primary_stage_title ?? '其他学习内容';
    const chapterId = learning?.primary_chapter ?? 'other';
    const chapterTitle = learning?.primary_chapter_title ?? '其他';
    const sequence = learningOrderFor(entry);
    let stage = stages.get(stageId);

    if (!stage) {
      stage = {
        id: stageId,
        title: stageTitle,
        chapters: new Map(),
        firstSequence: sequence,
      };
      stages.set(stageId, stage);
    }

    stage.firstSequence = Math.min(stage.firstSequence, sequence);
    let chapter = stage.chapters.get(chapterId);
    if (!chapter) {
      chapter = {
        id: chapterId,
        title: chapterTitle,
        entries: [],
        firstSequence: sequence,
      };
      stage.chapters.set(chapterId, chapter);
    }

    chapter.firstSequence = Math.min(chapter.firstSequence, sequence);
    chapter.entries.push(entry);
  }

  const sortedStages = [...stages.values()].sort((a, b) => {
    const orderDelta = (learningStageOrderById.get(a.id) ?? Number.MAX_SAFE_INTEGER)
      - (learningStageOrderById.get(b.id) ?? Number.MAX_SAFE_INTEGER);
    return orderDelta || a.firstSequence - b.firstSequence;
  });

  const jumpToGroup = (stageId: string, chapterId?: string): void => {
    collapsedLearningStages.delete(stageId);
    if (chapterId) collapsedLearningChapters.delete(`${stageId}:${chapterId}`);

    const stageSection = document.getElementById(`learning-stage-${stageId}`);
    if (!stageSection) return;
    const stageContent = stageSection.querySelector<HTMLElement>('.learning-map-stage-content');
    const stageToggle = stageSection.querySelector<HTMLButtonElement>('.learning-map-stage-toggle');
    const stageIndicator = stageToggle?.querySelector<HTMLElement>('.learning-map-toggle-indicator');
    if (stageContent) stageContent.hidden = false;
    stageToggle?.setAttribute('aria-expanded', 'true');
    if (stageIndicator) stageIndicator.textContent = '-';

    let target: HTMLElement = stageSection;
    if (chapterId) {
      const chapterSection = document.getElementById(`learning-chapter-${chapterId}`);
      if (chapterSection) {
        const chapterContent = chapterSection.querySelector<HTMLElement>('.learning-map-chapter-content');
        const chapterToggle = chapterSection.querySelector<HTMLButtonElement>('.learning-map-chapter-toggle');
        const chapterIndicator = chapterToggle?.querySelector<HTMLElement>('.learning-map-toggle-indicator');
        if (chapterContent) chapterContent.hidden = false;
        chapterToggle?.setAttribute('aria-expanded', 'true');
        if (chapterIndicator) chapterIndicator.textContent = '-';
        target = chapterSection;
      }
    }
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const outline = document.createElement('nav');
  outline.className = 'learning-outline';
  outline.setAttribute('aria-label', '学习地图大纲');
  const outlineTitle = document.createElement('strong');
  outlineTitle.className = 'learning-outline-title';
  outlineTitle.textContent = '学习大纲';
  const outlineControls = document.createElement('div');
  outlineControls.className = 'learning-outline-controls';
  const stageSelect = document.createElement('select');
  stageSelect.className = 'learning-outline-select';
  stageSelect.setAttribute('aria-label', '跳转到学习阶段');
  const chapterSelect = document.createElement('select');
  chapterSelect.className = 'learning-outline-select';
  chapterSelect.setAttribute('aria-label', '跳转到学习章节');

  const selectedLearning = selectedId ? learningFor(catalog.find((entry) => entry.id === selectedId) ?? filtered[0]) : undefined;
  const initialStageId = selectedLearning?.primary_stage && stages.has(selectedLearning.primary_stage)
    ? selectedLearning.primary_stage
    : sortedStages[0]?.id;

  for (const stage of sortedStages) {
    const option = document.createElement('option');
    option.value = stage.id;
    option.textContent = stage.title;
    option.selected = stage.id === initialStageId;
    stageSelect.appendChild(option);
  }

  const populateChapterSelect = (stageId: string): void => {
    chapterSelect.innerHTML = '';
    const stage = stages.get(stageId);
    if (!stage) return;
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '选择章节';
    chapterSelect.appendChild(placeholder);
    for (const chapter of [...stage.chapters.values()].sort((a, b) => {
      const orderDelta = (learningChapterOrderById.get(a.id) ?? Number.MAX_SAFE_INTEGER)
        - (learningChapterOrderById.get(b.id) ?? Number.MAX_SAFE_INTEGER);
      return orderDelta || a.firstSequence - b.firstSequence;
    })) {
      const option = document.createElement('option');
      option.value = chapter.id;
      option.textContent = chapter.title;
      chapterSelect.appendChild(option);
    }
  };

  if (initialStageId) {
    populateChapterSelect(initialStageId);
    if (selectedLearning?.primary_chapter && stages.get(initialStageId)?.chapters.has(selectedLearning.primary_chapter)) {
      chapterSelect.value = selectedLearning.primary_chapter;
    }
  }
  stageSelect.addEventListener('change', () => {
    populateChapterSelect(stageSelect.value);
    jumpToGroup(stageSelect.value);
  });
  chapterSelect.addEventListener('change', () => {
    if (chapterSelect.value) jumpToGroup(stageSelect.value, chapterSelect.value);
  });
  outlineControls.append(stageSelect, chapterSelect);
  outline.append(outlineTitle, outlineControls);
  shaderList.appendChild(outline);

  for (const stage of sortedStages) {
    const stageSection = document.createElement('section');
    stageSection.className = 'learning-map-stage';
    stageSection.id = `learning-stage-${stage.id}`;
    stageSection.setAttribute('aria-label', stage.title);

    const stageHeading = document.createElement('h3');
    stageHeading.className = 'learning-map-stage-title';
    const stageToggle = document.createElement('button');
    stageToggle.type = 'button';
    stageToggle.className = 'learning-map-stage-toggle';
    const stageName = document.createElement('span');
    stageName.textContent = stage.title;
    const stageCount = document.createElement('span');
    stageCount.className = 'learning-map-group-count';
    stageCount.textContent = String([...stage.chapters.values()].reduce((count, chapter) => count + chapter.entries.length, 0));
    const stageIndicator = document.createElement('span');
    stageIndicator.className = 'learning-map-toggle-indicator';
    stageToggle.append(stageName, stageCount, stageIndicator);
    stageHeading.appendChild(stageToggle);
    stageSection.appendChild(stageHeading);

    const stageContent = document.createElement('div');
    stageContent.className = 'learning-map-stage-content';
    const stageCollapsed = collapsedLearningStages.has(stage.id);
    stageContent.hidden = stageCollapsed;
    stageToggle.setAttribute('aria-expanded', String(!stageCollapsed));
    stageIndicator.textContent = stageCollapsed ? '+' : '-';
    stageToggle.addEventListener('click', () => {
      const collapsed = !collapsedLearningStages.has(stage.id);
      stageContent.hidden = collapsed;
      stageToggle.setAttribute('aria-expanded', String(!collapsed));
      stageIndicator.textContent = collapsed ? '+' : '-';
      if (collapsed) collapsedLearningStages.add(stage.id);
      else collapsedLearningStages.delete(stage.id);
    });

    for (const chapter of [...stage.chapters.values()].sort((a, b) => {
      const orderDelta = (learningChapterOrderById.get(a.id) ?? Number.MAX_SAFE_INTEGER)
        - (learningChapterOrderById.get(b.id) ?? Number.MAX_SAFE_INTEGER);
      return orderDelta || a.firstSequence - b.firstSequence;
    })) {
      const chapterSection = document.createElement('section');
      chapterSection.className = 'learning-map-chapter';
      chapterSection.id = `learning-chapter-${chapter.id}`;

      const chapterHeading = document.createElement('div');
      chapterHeading.className = 'learning-map-chapter-title';
      const chapterName = document.createElement('h4');
      const chapterToggle = document.createElement('button');
      chapterToggle.type = 'button';
      chapterToggle.className = 'learning-map-chapter-toggle';
      const chapterLabel = document.createElement('span');
      chapterLabel.textContent = chapter.title;
      const chapterCount = document.createElement('span');
      chapterCount.className = 'learning-map-group-count';
      chapterCount.textContent = String(chapter.entries.length);
      const chapterIndicator = document.createElement('span');
      chapterIndicator.className = 'learning-map-toggle-indicator';
      chapterToggle.append(chapterLabel, chapterCount, chapterIndicator);
      chapterName.appendChild(chapterToggle);
      chapterHeading.appendChild(chapterName);

      const chapterContent = document.createElement('div');
      chapterContent.className = 'learning-map-chapter-content';
      const chapterKey = `${stage.id}:${chapter.id}`;
      const chapterCollapsed = collapsedLearningChapters.has(chapterKey);
      chapterContent.hidden = chapterCollapsed;
      chapterToggle.setAttribute('aria-expanded', String(!chapterCollapsed));
      chapterIndicator.textContent = chapterCollapsed ? '+' : '-';
      chapterToggle.addEventListener('click', () => {
        const collapsed = !collapsedLearningChapters.has(chapterKey);
        chapterContent.hidden = collapsed;
        chapterToggle.setAttribute('aria-expanded', String(!collapsed));
        chapterIndicator.textContent = collapsed ? '+' : '-';
        if (collapsed) collapsedLearningChapters.add(chapterKey);
        else collapsedLearningChapters.delete(chapterKey);
      });

      const cards = document.createElement('div');
      cards.className = 'learning-map-card-grid';
      for (const chapterEntry of chapter.entries.sort((a, b) => learningOrderFor(a) - learningOrderFor(b))) {
        cards.appendChild(createShaderCard(chapterEntry));
      }
      chapterContent.appendChild(cards);

      chapterSection.append(chapterHeading, chapterContent);
      stageContent.appendChild(chapterSection);
    }

    stageSection.appendChild(stageContent);
    shaderList.appendChild(stageSection);
  }
}

function renderShaderList(): void {
  shaderList.innerHTML = '';
  shaderList.classList.toggle('is-learning-layout', shaderListOrder === 'learning');

  if (shaderListOrder === 'learning') {
    renderLearningMapList();
  } else {
    for (const entry of filtered) shaderList.appendChild(createShaderCard(entry));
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
  stopFpsMeter('FPS --');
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
    renderAnalysis(entry);
    currentRenderer = new ShadertoyRenderer(container, patchShaderForPreview(shader), {
      loop: true,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      mediaMapping: mapMedia,
      onMediaStatus: (states) => {
        updateMediaControls(currentShader, states);
      },
    });
    startFpsMeter();

    const passSummary = (meta.passes ?? [])
      .map((pass) => `${pass.type}${pass.inputs?.length ? `:${pass.inputs.map((input) => input.type).join('/')}` : ''}`)
      .join(', ');
    renderDescription(entry, meta);
    status.textContent = `渲染中 | ${passSummary || 'image pass'}`;

    window.setTimeout(() => {
      window.__shaderPreviewReady = { id: entry.id, ok: true, message: 'ready' };
    }, 2800);
  } catch (err) {
    stopFpsMeter('FPS --');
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
    matches(entry, query)
  );
  if (shaderListOrder === 'learning') {
    filtered.sort((a, b) => {
      const sequenceDelta = learningOrderFor(a) - learningOrderFor(b);
      return sequenceDelta || b.likes - a.likes;
    });
  } else if (query.trim()) {
    filtered.sort((a, b) => matchScore(b, query) - matchScore(a, query) || b.likes - a.likes);
  } else {
    filtered.sort((a, b) => b.likes - a.likes);
  }
  renderShaderList();
}

function setShaderListOrder(order: ShaderListOrder): void {
  shaderListOrder = order;
  const learningActive = order === 'learning';
  sortPopular.classList.toggle('is-active', !learningActive);
  sortPopular.setAttribute('aria-pressed', String(!learningActive));
  sortLearning.classList.toggle('is-active', learningActive);
  sortLearning.setAttribute('aria-pressed', String(learningActive));
  updateFilter();
  if (learningActive) shaderList.scrollTop = 0;
}

function resetAllFilters(): void {
  search.value = '';
  capabilityFilter.value = 'all';
  updateFilter();
}

async function main(): Promise<void> {
  setupSidebarResize();

  const [
    index,
    map,
    knowledgeRecords,
    subtitles,
    capabilities,
    relatedIndex,
    learningMap,
    loadedTopicOverrides,
  ] = await Promise.all([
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
      schema_version: 2,
      generated_at: '',
      total: 0,
      related_per_shader: 0,
      entries: [],
    })),
    loadJson<LearningMapFile>(learningMapUrl).catch(() => ({
      schema_version: 1,
      generated_at: '',
      taxonomy_source: '',
      override_source: '',
      shader_index_source: '',
      shader_taxonomy_source: '',
      total: 0,
      reviewed_count: 0,
      reviewed_until_sequence: 0,
      records: [],
      stages: [],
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
  learningById = new Map(learningMap.records.map((record): [string, LearningRecord] => [record.id, record]));
  sequenceById = new Map(learningMap.records.map((record): [string, number] => [record.id, record.sequence]));
  learningStageOrderById = new Map(learningMap.stages.map((stage, index): [string, number] => [stage.id, index]));
  learningChapterOrderById = new Map(learningMap.stages.flatMap((stage, stageIndex) =>
    stage.chapters.map((chapter, chapterIndex): [string, number] => [chapter.id, stageIndex * 100 + chapterIndex]),
  ));
  rebuildChapterManualPaths(learningMap.stages);
  setupFilterOptions(capabilities);
  summary.textContent = `${index.total} 个 shader | ${subtitleById.size} 条中文副标题 | ${knowledgeById.size} 篇中文深读 | ${learningMap.reviewed_count}/${learningMap.total} 条学习分类 | ${countsText(capabilities.counts)}`;
  renderShaderList();

  search.addEventListener('input', () => {
    updateFilter();
  });
  capabilityFilter.addEventListener('change', () => {
    updateFilter();
  });
  resetFilters.addEventListener('click', () => {
    resetAllFilters();
  });
  sortPopular.addEventListener('click', () => {
    setShaderListOrder('popular');
  });
  sortLearning.addEventListener('click', () => {
    setShaderListOrder('learning');
  });
  sourceCopy.addEventListener('click', () => {
    void copyCurrentSource();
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
