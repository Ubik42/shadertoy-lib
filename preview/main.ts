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

type MediaMap = Record<string, string | string[]>;
type PreviewShader = ShadertoyShader & {
  renderpass?: Array<{
    code?: string;
  }>;
};

const dataRoot = '/assets/love-top-1000';
const select = document.getElementById('shader-select') as HTMLSelectElement;
const search = document.getElementById('search') as HTMLInputElement;
const summary = document.getElementById('corpus-summary') as HTMLElement;
const title = document.getElementById('shader-title') as HTMLElement;
const metaText = document.getElementById('shader-meta') as HTMLElement;
const link = document.getElementById('shader-link') as HTMLAnchorElement;
const description = document.getElementById('description') as HTMLElement;
const status = document.getElementById('status') as HTMLElement;
const container = document.getElementById('canvas-container') as HTMLElement;

let catalog: CatalogEntry[] = [];
let filtered: CatalogEntry[] = [];
let currentRenderer: ShadertoyRenderer | null = null;
let mediaMap: MediaMap = {};

declare global {
  interface Window {
    __shaderPreviewReady?: { id: string; ok: boolean; message: string };
  }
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

function matches(entry: CatalogEntry, query: string): boolean {
  if (!query) return true;
  const haystack = [
    entry.name,
    entry.author,
    entry.id,
    ...(entry.tags ?? []),
  ].join(' ').toLowerCase();
  return haystack.includes(query.toLowerCase());
}

function patchShaderForPreview(shader: ShadertoyShader): ShadertoyShader {
  const patched = JSON.parse(JSON.stringify(shader)) as PreviewShader;
  for (const pass of patched.renderpass ?? []) {
    if (!pass.code?.includes('iFrameRate') || pass.code.includes('#define iFrameRate')) continue;
    pass.code = '#define iFrameRate 60.0\n' + pass.code;
  }
  return patched;
}

function renderOptions(): void {
  select.innerHTML = '';
  filtered.forEach((entry) => {
    const option = document.createElement('option');
    option.value = entry.id;
    option.textContent = `${entry.likes.toString().padStart(4, ' ')}  ${entry.name}`;
    select.appendChild(option);
  });
}

async function loadJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return await res.json() as T;
}

async function loadShader(entry: CatalogEntry): Promise<void> {
  window.__shaderPreviewReady = { id: entry.id, ok: false, message: 'loading' };
  status.textContent = 'Loading shader...';
  title.textContent = entry.name;
  metaText.textContent = `${entry.author} | ${entry.likes} likes | ${entry.views} views | ${entry.tags.join(', ')}`;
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
    description.textContent = meta.description?.trim() || 'No description.';
    status.textContent = `Rendering | ${passSummary || 'image pass'}`;

    window.setTimeout(() => {
      window.__shaderPreviewReady = { id: entry.id, ok: true, message: 'ready' };
    }, 2800);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    status.textContent = `Render failed: ${message}`;
    window.__shaderPreviewReady = { id: entry.id, ok: false, message };
  }
}

function selectEntryById(id: string | null): CatalogEntry | undefined {
  if (!id) return undefined;
  return catalog.find((entry) => entry.id === id || entry.folder === id);
}

function updateFilter(): void {
  filtered = catalog.filter((entry) => matches(entry, search.value));
  renderOptions();
}

async function main(): Promise<void> {
  const [index, map] = await Promise.all([
    loadJson<CatalogFile>(`${dataRoot}/index.json`),
    loadJson<{ assets?: MediaMap }>(`${dataRoot}/media-map.json`).catch(() => ({ assets: {} })),
  ]);

  catalog = index.shaders;
  filtered = catalog;
  mediaMap = map.assets ?? {};
  summary.textContent = `${index.total} shaders | ${Object.keys(mediaMap).length} mirrored media references`;
  renderOptions();

  search.addEventListener('input', () => {
    updateFilter();
  });

  select.addEventListener('change', () => {
    const entry = catalog.find((item) => item.id === select.value);
    if (entry) void loadShader(entry);
  });

  const params = new URLSearchParams(window.location.search);
  const initial = selectEntryById(params.get('id') ?? params.get('folder')) ?? filtered[0];
  if (initial) {
    select.value = initial.id;
    await loadShader(initial);
  }
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  status.textContent = `Preview failed: ${message}`;
});
