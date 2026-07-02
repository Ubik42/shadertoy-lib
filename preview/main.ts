import { ShadertoyRenderer } from '@reindernijhoff/shadertoy';
import type { ShadertoyShader } from '@reindernijhoff/shadertoy';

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
}

interface MetaFile {
  description?: string;
  passes?: Array<{ type: string; inputs?: Array<{ type: string }> }>;
}

interface KnowledgeRecord {
  id: string;
  name: string;
  author: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
  source_files: string[];
  topics: string[];
  shadertoy_tags: string[];
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  pass_names: string[];
  deep_status: string;
  rights_flags: string[];
  original_description: string;
  visual_summary: string;
  code_understanding: string;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
}

type MediaMap = Record<string, string | string[]>;
type PreviewShader = ShadertoyShader & {
  renderpass?: Array<{
    code?: string;
  }>;
};

const dataRoot = '/assets/love-top-1000';
const knowledgeUrl = '/curation/knowledge/generated/shader-index.json';
const search = document.getElementById('search') as HTMLInputElement;
const shaderList = document.getElementById('shader-list') as HTMLElement;
const summary = document.getElementById('corpus-summary') as HTMLElement;
const title = document.getElementById('shader-title') as HTMLElement;
const metaText = document.getElementById('shader-meta') as HTMLElement;
const link = document.getElementById('shader-link') as HTMLAnchorElement;
const description = document.getElementById('description') as HTMLElement;
const status = document.getElementById('status') as HTMLElement;
const container = document.getElementById('canvas-container') as HTMLElement;
const analysis = document.getElementById('analysis') as HTMLElement;
const analysisDocLink = document.getElementById('analysis-doc-link') as HTMLAnchorElement;

let catalog: CatalogEntry[] = [];
let filtered: CatalogEntry[] = [];
let currentRenderer: ShadertoyRenderer | null = null;
let mediaMap: MediaMap = {};
let knowledgeById = new Map<string, KnowledgeRecord>();
let selectedId = '';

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

function normalizedTopics(record: KnowledgeRecord | undefined): string {
  if (!record) return '待深读';
  return record.topics.slice(0, 4).map((topic) => topicLabels[topic] ?? topic).join(' / ');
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

function matches(entry: CatalogEntry, query: string): boolean {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const record = knowledgeFor(entry);
  const haystack = [
    entry.name,
    entry.author,
    entry.id,
    ...(entry.tags ?? []),
    record?.name,
    record?.rewritten_summary,
    record?.visual_summary,
    record?.code_understanding,
    record?.original_description,
    ...(record?.topics ?? []),
    ...(record?.shadertoy_tags ?? []),
    ...(record?.reusable_tips ?? []),
    ...(record?.limitations ?? []),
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

  const record = knowledgeFor(entry);
  const name = entry.name.toLowerCase();
  const summary = [
    record?.rewritten_summary,
    record?.visual_summary,
    record?.code_understanding,
    record?.original_description,
    ...(record?.reusable_tips ?? []),
    ...(entry.tags ?? []),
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

function renderAnalysis(entry: CatalogEntry): void {
  const record = knowledgeFor(entry);
  analysis.innerHTML = '';

  if (!record) {
    analysisDocLink.hidden = true;
    const empty = document.createElement('div');
    empty.className = 'empty-analysis';
    setText(empty, '这个 shader 还没有接入中文深读文档。当前可以看本地渲染和原始 metadata，后续 deep-generated 批次补完后会自动出现在这里。');
    analysis.appendChild(empty);
    return;
  }

  analysisDocLink.hidden = false;
  analysisDocLink.href = `/${record.document_path}`;

  addPills(analysis, record.topics.map((topic) => topicLabels[topic] ?? topic));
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
    ['深读状态', record.deep_status],
    ['Pass', Object.entries(record.pass_types).map(([key, count]) => `${key} x${count}`).join(', ') || 'image'],
    ['输入', Object.entries(record.input_types).map(([key, count]) => `${key} x${count}`).join(', ') || '无'],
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

function renderDescription(entry: CatalogEntry, meta?: MetaFile): void {
  const record = knowledgeFor(entry);
  description.innerHTML = '';

  const original = meta?.description?.trim() || record?.original_description || 'No original description.';
  addSection(description, '原始描述', original);

  const local = document.createElement('section');
  local.className = 'analysis-section meta-grid';
  const heading = document.createElement('h4');
  heading.textContent = '本地信息';
  local.appendChild(heading);

  const rows = [
    ['Shader ID', entry.id],
    ['作者', entry.author],
    ['点赞 / 浏览', `${entry.likes} / ${entry.views}`],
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
    const record = knowledgeFor(entry);
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `shader-item${entry.id === selectedId ? ' is-active' : ''}`;
    item.dataset.id = entry.id;
    item.setAttribute('role', 'option');
    item.setAttribute('aria-selected', entry.id === selectedId ? 'true' : 'false');

    const header = document.createElement('div');
    header.className = 'shader-item-header';

    const name = document.createElement('strong');
    name.textContent = entry.name;
    const badge = document.createElement('span');
    badge.className = record ? 'badge analyzed' : 'badge pending';
    badge.textContent = record ? '中文深读' : '待补';
    header.append(name, badge);

    const meta = document.createElement('div');
    meta.className = 'shader-item-meta';
    meta.textContent = `${entry.likes} 赞 · ${entry.author} · ${normalizedTopics(record)}`;

    const summaryText = record?.rewritten_summary || '暂无中文分析文档，后续补完 deep-generated 批次后会自动出现在这里。';
    const summaryElement = document.createElement('p');
    summaryElement.textContent = summaryText;

    item.append(header, meta, summaryElement);
    item.addEventListener('click', () => {
      void loadShader(entry, true);
    });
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
  renderShaderList();
  renderAnalysis(entry);
  renderDescription(entry);

  if (updateUrl) {
    const params = new URLSearchParams(window.location.search);
    params.set('id', entry.id);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  }

  window.__shaderPreviewReady = { id: entry.id, ok: false, message: 'loading' };
  status.textContent = '正在加载 shader...';
  title.textContent = entry.name;
  metaText.textContent = `${entry.author} | ${entry.likes} 赞 | ${entry.views} 浏览 | ${entry.tags.join(', ')}`;
  link.href = entry.url ?? `https://www.shadertoy.com/view/${entry.id}`;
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

    currentRenderer = new ShadertoyRenderer(container, patchShaderForPreview(shader), {
      loop: true,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
      mediaMapping: mapMedia,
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
  filtered = catalog.filter((entry) => matches(entry, query));
  if (query.trim()) {
    filtered.sort((a, b) => matchScore(b, query) - matchScore(a, query) || b.likes - a.likes);
  }
  renderShaderList();
}

async function main(): Promise<void> {
  const [index, map, knowledgeRecords] = await Promise.all([
    loadJson<CatalogFile>(`${dataRoot}/index.json`),
    loadJson<{ assets?: MediaMap }>(`${dataRoot}/media-map.json`).catch(() => ({ assets: {} })),
    loadJson<KnowledgeRecord[]>(knowledgeUrl).catch(() => []),
  ]);

  catalog = index.shaders;
  filtered = catalog;
  mediaMap = map.assets ?? {};
  knowledgeById = new Map(knowledgeRecords.map((record) => [record.id, record]));
  summary.textContent = `${index.total} 个 shader | ${knowledgeById.size} 篇中文深读 | ${Object.keys(mediaMap).length} 个本地媒体映射`;
  renderShaderList();

  search.addEventListener('input', () => {
    updateFilter();
  });

  const params = new URLSearchParams(window.location.search);
  const initial = selectEntryById(params.get('id') ?? params.get('folder')) ?? filtered[0];
  if (initial) await loadShader(initial);
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  status.textContent = `预览失败: ${message}`;
});
