import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  buildContextPack,
  loadKnowledgeStore,
  queryKnowledge,
  relatedShaders,
  toCompactContext,
  type ScoredRecord,
} from '../src/knowledge/search.js';

interface RelatedIndexFile {
  total: number;
  entries: Array<{
    id: string;
    related: Array<{ id: string; matched_terms: string[] }>;
  }>;
}

interface SubtitleFile {
  total: number;
  subtitles: Array<{ id: string; zh_subtitle: string }>;
}

const repoRoot = process.cwd();

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, path), 'utf8')) as T;
}

function ids(results: ScoredRecord[]): string[] {
  return results.map((result) => result.record.id);
}

function requireResult(results: ScoredRecord[], id: string, label: string): ScoredRecord {
  const result = results.find((item) => item.record.id === id);
  assert.ok(result, `${label}: expected ${id}, got ${ids(results).join(', ')}`);
  return result;
}

function assertAll(
  results: ScoredRecord[],
  predicate: (result: ScoredRecord) => boolean,
  label: string,
): void {
  const bad = results.filter((result) => !predicate(result)).map((result) => result.record.id);
  assert.deepEqual(bad, [], label);
}

async function main(): Promise<void> {
  const store = await loadKnowledgeStore(repoRoot);
  const minBaseline = 663;
  assert.ok(store.records.length >= minBaseline, `records ${store.records.length} < ${minBaseline}`);
  assert.equal(store.index.records.length, store.records.length);

  const seascape = store.recordById.get('Ms2SD1');
  assert.ok(seascape, 'missing Seascape baseline shader');
  assert.equal(seascape.source_url, 'https://www.shadertoy.com/view/Ms2SD1');
  assert.ok(seascape.zh_subtitle?.includes('海面') || seascape.zh_subtitle?.includes('程序'));

  const glass = queryKnowledge(store, { q: '液态玻璃 折射', limit: 8 });
  assert.equal(glass[0]?.record.id, '3tfcRS', 'liquid glass query should keep Liquid in glass first');
  const liquidGlass = glass[0];
  assert.ok(liquidGlass.matched_terms.some((term) => term.includes('glass') || term.includes('玻璃')));
  assert.ok(liquidGlass.matched_terms.some((term) => term.includes('refraction') || term.includes('折射')));

  const oceanClouds = queryKnowledge(store, { q: '海面 云层 散射', limit: 8 });
  requireResult(oceanClouds, '4sXGRM', 'ocean cloud scattering query');
  assert.ok(oceanClouds.some((result) => result.record.topics.includes('volumetric-clouds')));
  assert.ok(oceanClouds.some((result) => result.record.topics.includes('water-terrain-nature')));

  const audio = queryKnowledge(store, { topic: 'audio-sound', limit: 12 });
  assert.ok(audio.length >= 8, `audio topic should have enough samples, got ${audio.length}`);
  assertAll(audio, (result) => result.record.topics.includes('audio-sound'), 'audio topic returned non-audio records');
  assert.ok(audio.some((result) => (result.record.pass_types?.sound ?? 0) > 0), 'audio topic should include sound pass samples');

  const completePreview = queryKnowledge(store, { limit: 20, filters: { preview: 'complete', hasSource: true, hasRender: true } });
  assert.equal(completePreview.length, 20);
  assertAll(
    completePreview,
    (result) => result.record.preview_capability === 'complete' && result.record.render_available === true && result.record.source_available !== false,
    'preview/source/render filters leaked records',
  );

  const related = relatedShaders(store, { id: 'Ms2SD1', limit: 8 });
  assert.equal(related.length, 8);
  assertAll(related, (result) => result.record.id !== 'Ms2SD1', 'related results include seed shader');
  requireResult(related, '4sXGRM', 'Seascape related shaders');
  assert.ok(
    related.slice(0, 5).every((result) =>
      result.record.topics.includes('water-terrain-nature') || result.record.shadertoy_tags.some((tag) => ['sea', 'water', 'ocean', 'waves'].includes(tag)),
    ),
    'top Seascape related shaders should stay water/ocean focused',
  );

  const compact = toCompactContext(seascape);
  assert.equal(compact.source_url, 'https://www.shadertoy.com/view/Ms2SD1');
  assert.ok(compact.paths.document_path.endsWith('Ms2SD1-Seascape.md'));
  assert.ok(compact.paths.source_files.some((path) => path.endsWith('image.glsl')));

  const contextPack = buildContextPack([
    { record: seascape, score: 1000, matched_terms: ['Ms2SD1'] },
    { record: liquidGlass.record, score: liquidGlass.score, matched_terms: liquidGlass.matched_terms },
  ]);
  assert.match(contextPack, /https:\/\/www\.shadertoy\.com\/view\/Ms2SD1/);
  assert.match(contextPack, /https:\/\/www\.shadertoy\.com\/view\/3tfcRS/);
  assert.match(contextPack, /source: .*image\.glsl/);

  const relatedIndex = await readJson<RelatedIndexFile>('curation/knowledge/generated/related-index.json');
  assert.equal(relatedIndex.total, store.records.length);
  const indexedSeascape = relatedIndex.entries.find((entry) => entry.id === 'Ms2SD1');
  assert.ok(indexedSeascape, 'related index missing Seascape');
  assert.ok(indexedSeascape.related.some((entry) => entry.id === '4sXGRM'));
  assert.ok(indexedSeascape.related.every((entry) => entry.matched_terms.length > 0));

  const subtitles = await readJson<SubtitleFile>('curation/knowledge/generated/shader-subtitles.json');
  assert.equal(subtitles.total, store.records.length);
  assert.equal(subtitles.subtitles.length, store.records.length);
  const missingSubtitle = subtitles.subtitles.find((item) => !item.zh_subtitle.trim());
  assert.equal(missingSubtitle, undefined, 'subtitle file contains empty subtitle');

  console.log(`[knowledge:regression] ok records=${store.records.length}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
