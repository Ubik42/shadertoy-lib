import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { KnowledgeRecord, SearchIndex } from '../src/knowledge/search.js';

interface ManifestFile {
  stats?: {
    shader_count?: number;
    render_available?: number;
    source_available?: number;
  };
  outputs?: Record<string, string>;
}

interface PreviewCapabilityFile {
  total: number;
  capabilities: Array<{ id: string; status: string; label: string }>;
}

interface TopicFile {
  id: string;
  count: number;
  records: Array<{ id: string; document_path: string; render_sample: string }>;
}

interface RelatedIndexFile {
  schema_version: 1;
  total: number;
  related_per_shader: number;
  entries: Array<{
    id: string;
    related: Array<{
      id: string;
      score: number;
      matched_terms: string[];
      document_path: string;
    }>;
  }>;
}

interface ShaderTaxonomyFile {
  schema_version: 1;
  total: number;
  records: Array<{
    id: string;
    document_path: string;
    primary_visual_path: string;
    primary_visual_label_path: string;
    secondary_paths: string[];
    secondary_label_paths: string[];
    all_paths: string[];
    confidence: number;
  }>;
}

interface TaxonomyTreeFile {
  schema_version: 1;
  node_count: number;
  counts?: {
    primary_visual?: Record<string, number>;
    all_paths?: Record<string, number>;
  };
  nodes: Array<{
    path: string;
    label_path: string;
    primary_visual_count: number;
    all_path_count: number;
  }>;
}

interface ShaderLearningTaxonomyFile {
  schema_version: 1;
  total: number;
  records: Array<{
    id: string;
    document_path: string;
    primary_learning_path: string;
    primary_learning_label_path: string;
    secondary_learning_paths: string[];
    secondary_learning_label_paths: string[];
    all_learning_paths: string[];
    confidence: number;
    stage: string;
    difficulty: string;
  }>;
}

interface LearningTaxonomyTreeFile {
  schema_version: 1;
  node_count: number;
  nodes: Array<{
    path: string;
    label_path: string;
    primary_count: number;
    all_path_count: number;
  }>;
}

const repoRoot = resolve(process.cwd());
const generatedDir = 'curation/knowledge/generated';
const errors: string[] = [];
const warnings: string[] = [];

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(resolve(repoRoot, path), 'utf8')) as T;
}

function existsRepo(path: string | undefined): boolean {
  return Boolean(path && existsSync(resolve(repoRoot, path)));
}

function requireCondition(condition: boolean, message: string): void {
  if (!condition) errors.push(message);
}

function warnCondition(condition: boolean, message: string): void {
  if (!condition) warnings.push(message);
}

function validateRecords(records: KnowledgeRecord[]): Set<string> {
  const seen = new Set<string>();

  records.forEach((record, index) => {
    const prefix = `${record.id || `record#${index}`}`;
    requireCondition(/^[A-Za-z0-9]{6}$/.test(record.id), `${prefix}: invalid shader id`);
    requireCondition(!seen.has(record.id), `${prefix}: duplicate id`);
    seen.add(record.id);

    requireCondition(typeof record.name === 'string' && record.name.length > 0, `${prefix}: missing name`);
    requireCondition(typeof record.author === 'string' && record.author.length > 0, `${prefix}: missing author`);
    requireCondition(record.source_url === `https://www.shadertoy.com/view/${record.id}`, `${prefix}: bad source_url`);
    requireCondition(Array.isArray(record.topics) && record.topics.length > 0, `${prefix}: missing topics`);
    requireCondition(Array.isArray(record.shadertoy_tags), `${prefix}: bad shadertoy_tags`);
    requireCondition(Boolean(record.zh_subtitle), `${prefix}: missing zh_subtitle`);
    requireCondition(Boolean(record.rewritten_summary || record.visual_summary || record.original_description), `${prefix}: missing summary text`);
    requireCondition(Boolean(record.ai_context), `${prefix}: missing ai_context`);
    requireCondition(existsRepo(record.document_path), `${prefix}: document_path missing on disk`);
    requireCondition(existsRepo(record.local_folder), `${prefix}: local_folder missing on disk`);

    if (record.source_available !== false) {
      requireCondition((record.source_files?.length ?? 0) > 0, `${prefix}: source_available but no source_files`);
      for (const sourceFile of record.source_files ?? []) {
        requireCondition(existsRepo(sourceFile), `${prefix}: source file missing ${sourceFile}`);
      }
    }

    if (record.render_available) {
      requireCondition(existsRepo(record.render_sample), `${prefix}: render_sample missing on disk`);
    } else {
      warnCondition(!record.render_sample || existsRepo(record.render_sample), `${prefix}: render_sample path does not exist`);
    }
  });

  return seen;
}

function validateSearchIndex(index: SearchIndex, recordIds: Set<string>, recordCount: number): void {
  requireCondition(index.schema_version === 1, 'search-index: unsupported schema_version');
  requireCondition(index.records.length === recordCount, `search-index: records length ${index.records.length} != ${recordCount}`);

  for (const record of index.records) {
    requireCondition(recordIds.has(record.id), `search-index: unknown record id ${record.id}`);
    requireCondition(Boolean(record.summary), `search-index: ${record.id} missing summary`);
  }

  for (const [term, postings] of Object.entries(index.terms)) {
    requireCondition(term.length > 0, 'search-index: empty term');
    requireCondition(Array.isArray(postings), `search-index: postings for ${term} is not an array`);
    for (const posting of postings) {
      requireCondition(recordIds.has(posting.id), `search-index: term ${term} points to unknown id ${posting.id}`);
      requireCondition(Number.isFinite(posting.weight) && posting.weight > 0, `search-index: bad weight for ${term}/${posting.id}`);
    }
  }
}

function validatePreviewCapabilities(file: PreviewCapabilityFile, recordIds: Set<string>, recordCount: number): void {
  requireCondition(file.total === recordCount, `preview-capabilities: total ${file.total} != ${recordCount}`);
  requireCondition(file.capabilities.length === recordCount, `preview-capabilities: length ${file.capabilities.length} != ${recordCount}`);
  for (const capability of file.capabilities) {
    requireCondition(recordIds.has(capability.id), `preview-capabilities: unknown id ${capability.id}`);
    requireCondition(Boolean(capability.status), `preview-capabilities: ${capability.id} missing status`);
    requireCondition(Boolean(capability.label), `preview-capabilities: ${capability.id} missing label`);
  }
}

function validateTopics(topics: TopicFile[], recordIds: Set<string>): void {
  requireCondition(topics.length > 0, 'topics: no topic records');
  for (const topic of topics) {
    requireCondition(Boolean(topic.id), 'topics: missing topic id');
    requireCondition(topic.count === topic.records.length, `topics: ${topic.id} count ${topic.count} != records ${topic.records.length}`);
    for (const record of topic.records) {
      requireCondition(recordIds.has(record.id), `topics: ${topic.id} points to unknown id ${record.id}`);
      requireCondition(existsRepo(record.document_path), `topics: ${topic.id}/${record.id} missing document`);
      warnCondition(!record.render_sample || existsRepo(record.render_sample), `topics: ${topic.id}/${record.id} render sample missing`);
    }
  }
}

function validateRelatedIndex(file: RelatedIndexFile | undefined, recordIds: Set<string>, recordCount: number): void {
  if (!file) {
    warnings.push('related-index: file not found; run npm run knowledge:related-build');
    return;
  }

  requireCondition(file.schema_version === 1, 'related-index: unsupported schema_version');
  requireCondition(file.total === recordCount, `related-index: total ${file.total} != ${recordCount}`);
  requireCondition(file.entries.length === recordCount, `related-index: entries length ${file.entries.length} != ${recordCount}`);
  requireCondition(file.related_per_shader > 0, 'related-index: related_per_shader must be positive');

  for (const entry of file.entries) {
    requireCondition(recordIds.has(entry.id), `related-index: unknown source id ${entry.id}`);
    requireCondition(entry.related.length <= file.related_per_shader, `related-index: ${entry.id} has too many related records`);
    for (const related of entry.related) {
      requireCondition(related.id !== entry.id, `related-index: ${entry.id} relates to itself`);
      requireCondition(recordIds.has(related.id), `related-index: ${entry.id} points to unknown id ${related.id}`);
      requireCondition(Number.isFinite(related.score) && related.score > 0, `related-index: ${entry.id}/${related.id} has bad score`);
      requireCondition(Array.isArray(related.matched_terms) && related.matched_terms.length > 0, `related-index: ${entry.id}/${related.id} missing matched_terms`);
      requireCondition(existsRepo(related.document_path), `related-index: ${entry.id}/${related.id} missing document`);
    }
  }
}

function validateTaxonomy(
  file: ShaderTaxonomyFile | undefined,
  tree: TaxonomyTreeFile | undefined,
  recordIds: Set<string>,
  recordCount: number,
): void {
  if (!file) {
    warnings.push('shader-taxonomy: file not found; run npm run taxonomy:build');
    return;
  }

  requireCondition(file.schema_version === 1, 'shader-taxonomy: unsupported schema_version');
  requireCondition(file.total === recordCount, `shader-taxonomy: total ${file.total} != ${recordCount}`);
  requireCondition(file.records.length === recordCount, `shader-taxonomy: records length ${file.records.length} != ${recordCount}`);

  requireCondition(Boolean(tree), 'taxonomy-tree: file missing while shader-taxonomy exists');
  const treePaths = new Set((tree?.nodes ?? []).map((node) => node.path));
  if (tree) {
    requireCondition(tree.schema_version === 1, 'taxonomy-tree: unsupported schema_version');
    requireCondition(tree.node_count === tree.nodes.length, `taxonomy-tree: node_count ${tree.node_count} != nodes ${tree.nodes.length}`);
    requireCondition(treePaths.has('visual'), 'taxonomy-tree: missing visual root');
    requireCondition(treePaths.has('technique'), 'taxonomy-tree: missing technique root');
    requireCondition(treePaths.has('runtime'), 'taxonomy-tree: missing runtime root');
    requireCondition(treePaths.has('learning'), 'taxonomy-tree: missing learning root');
  }

  const seen = new Set<string>();
  for (const record of file.records) {
    requireCondition(recordIds.has(record.id), `shader-taxonomy: unknown record id ${record.id}`);
    requireCondition(!seen.has(record.id), `shader-taxonomy: duplicate id ${record.id}`);
    seen.add(record.id);

    requireCondition(existsRepo(record.document_path), `shader-taxonomy: ${record.id} document_path missing`);
    requireCondition(Boolean(record.primary_visual_path), `shader-taxonomy: ${record.id} missing primary_visual_path`);
    requireCondition(Boolean(record.primary_visual_label_path), `shader-taxonomy: ${record.id} missing primary_visual_label_path`);
    requireCondition(record.primary_visual_path.startsWith('visual.'), `shader-taxonomy: ${record.id} primary path is not visual.*`);
    if (tree) requireCondition(treePaths.has(record.primary_visual_path), `shader-taxonomy: ${record.id} unknown primary path ${record.primary_visual_path}`);

    requireCondition(Array.isArray(record.secondary_paths), `shader-taxonomy: ${record.id} secondary_paths is not an array`);
    requireCondition(Array.isArray(record.secondary_label_paths), `shader-taxonomy: ${record.id} secondary_label_paths is not an array`);
    requireCondition(
      record.secondary_paths.length === record.secondary_label_paths.length,
      `shader-taxonomy: ${record.id} secondary path/label length mismatch`,
    );
    requireCondition(Array.isArray(record.all_paths), `shader-taxonomy: ${record.id} all_paths is not an array`);
    requireCondition(record.all_paths.includes(record.primary_visual_path), `shader-taxonomy: ${record.id} all_paths missing primary path`);
    for (const path of record.secondary_paths) {
      requireCondition(record.all_paths.includes(path), `shader-taxonomy: ${record.id} all_paths missing secondary path ${path}`);
    }
    if (tree) {
      for (const path of record.all_paths) {
        requireCondition(treePaths.has(path), `shader-taxonomy: ${record.id} unknown taxonomy path ${path}`);
      }
    }

    requireCondition(
      Number.isFinite(record.confidence) && record.confidence >= 0 && record.confidence <= 1,
      `shader-taxonomy: ${record.id} bad confidence ${record.confidence}`,
    );
  }
}

function validateLearningTaxonomy(
  file: ShaderLearningTaxonomyFile | undefined,
  tree: LearningTaxonomyTreeFile | undefined,
  recordIds: Set<string>,
  recordCount: number,
): void {
  if (!file) {
    warnings.push('shader-learning-taxonomy: file not found; run npm run learning:taxonomy-build');
    return;
  }

  requireCondition(file.schema_version === 1, 'shader-learning-taxonomy: unsupported schema_version');
  requireCondition(file.total === recordCount, `shader-learning-taxonomy: total ${file.total} != ${recordCount}`);
  requireCondition(file.records.length === recordCount, `shader-learning-taxonomy: records length ${file.records.length} != ${recordCount}`);

  requireCondition(Boolean(tree), 'learning-taxonomy-tree: file missing while shader-learning-taxonomy exists');
  const treePaths = new Set((tree?.nodes ?? []).map((node) => node.path));
  if (tree) {
    requireCondition(tree.schema_version === 1, 'learning-taxonomy-tree: unsupported schema_version');
    requireCondition(tree.node_count === tree.nodes.length, `learning-taxonomy-tree: node_count ${tree.node_count} != nodes ${tree.nodes.length}`);
    requireCondition(treePaths.has('learning'), 'learning-taxonomy-tree: missing learning root');
  }

  const seen = new Set<string>();
  for (const record of file.records) {
    requireCondition(recordIds.has(record.id), `shader-learning-taxonomy: unknown record id ${record.id}`);
    requireCondition(!seen.has(record.id), `shader-learning-taxonomy: duplicate id ${record.id}`);
    seen.add(record.id);

    requireCondition(existsRepo(record.document_path), `shader-learning-taxonomy: ${record.id} document_path missing`);
    requireCondition(Boolean(record.primary_learning_path), `shader-learning-taxonomy: ${record.id} missing primary_learning_path`);
    requireCondition(Boolean(record.primary_learning_label_path), `shader-learning-taxonomy: ${record.id} missing primary_learning_label_path`);
    requireCondition(record.primary_learning_path.startsWith('learning.'), `shader-learning-taxonomy: ${record.id} primary path is not learning.*`);
    if (tree) requireCondition(treePaths.has(record.primary_learning_path), `shader-learning-taxonomy: ${record.id} unknown primary path ${record.primary_learning_path}`);

    requireCondition(Array.isArray(record.secondary_learning_paths), `shader-learning-taxonomy: ${record.id} secondary_learning_paths is not an array`);
    requireCondition(Array.isArray(record.secondary_learning_label_paths), `shader-learning-taxonomy: ${record.id} secondary_learning_label_paths is not an array`);
    requireCondition(
      record.secondary_learning_paths.length === record.secondary_learning_label_paths.length,
      `shader-learning-taxonomy: ${record.id} secondary path/label length mismatch`,
    );
    requireCondition(Array.isArray(record.all_learning_paths), `shader-learning-taxonomy: ${record.id} all_learning_paths is not an array`);
    requireCondition(record.all_learning_paths.includes(record.primary_learning_path), `shader-learning-taxonomy: ${record.id} all_learning_paths missing primary path`);
    if (tree) {
      for (const path of record.all_learning_paths) {
        requireCondition(treePaths.has(path), `shader-learning-taxonomy: ${record.id} unknown taxonomy path ${path}`);
      }
    }

    requireCondition(Boolean(record.stage), `shader-learning-taxonomy: ${record.id} missing stage`);
    requireCondition(Boolean(record.difficulty), `shader-learning-taxonomy: ${record.id} missing difficulty`);
    requireCondition(
      Number.isFinite(record.confidence) && record.confidence >= 0 && record.confidence <= 1,
      `shader-learning-taxonomy: ${record.id} bad confidence ${record.confidence}`,
    );
  }
}

function validateManifest(manifest: ManifestFile, records: KnowledgeRecord[]): void {
  const renderAvailable = records.filter((record) => record.render_available).length;
  const sourceAvailable = records.filter((record) => record.source_available !== false).length;

  requireCondition(manifest.stats?.shader_count === records.length, `manifest: shader_count ${manifest.stats?.shader_count} != ${records.length}`);
  requireCondition(manifest.stats?.render_available === renderAvailable, `manifest: render_available ${manifest.stats?.render_available} != ${renderAvailable}`);
  requireCondition(manifest.stats?.source_available === sourceAvailable, `manifest: source_available ${manifest.stats?.source_available} != ${sourceAvailable}`);

  for (const [key, path] of Object.entries(manifest.outputs ?? {})) {
    if (path.includes('*')) continue;
    requireCondition(existsRepo(path), `manifest: output ${key} missing at ${path}`);
  }
}

function main(): void {
  const records = readJson<KnowledgeRecord[]>(`${generatedDir}/shader-index.json`);
  const searchIndex = readJson<SearchIndex>(`${generatedDir}/search-index.json`);
  const previewCapabilities = readJson<PreviewCapabilityFile>(`${generatedDir}/preview-capabilities.json`);
  const topics = readJson<TopicFile[]>(`${generatedDir}/topics.json`);
  const manifest = readJson<ManifestFile>(`${generatedDir}/manifest.json`);
  const relatedIndex = existsRepo(`${generatedDir}/related-index.json`)
    ? readJson<RelatedIndexFile>(`${generatedDir}/related-index.json`)
    : undefined;
  const shaderTaxonomy = existsRepo(`${generatedDir}/shader-taxonomy.json`)
    ? readJson<ShaderTaxonomyFile>(`${generatedDir}/shader-taxonomy.json`)
    : undefined;
  const taxonomyTree = existsRepo(`${generatedDir}/taxonomy-tree.json`)
    ? readJson<TaxonomyTreeFile>(`${generatedDir}/taxonomy-tree.json`)
    : undefined;
  const shaderLearningTaxonomy = existsRepo(`${generatedDir}/shader-learning-taxonomy.json`)
    ? readJson<ShaderLearningTaxonomyFile>(`${generatedDir}/shader-learning-taxonomy.json`)
    : undefined;
  const learningTaxonomyTree = existsRepo(`${generatedDir}/learning-taxonomy-tree.json`)
    ? readJson<LearningTaxonomyTreeFile>(`${generatedDir}/learning-taxonomy-tree.json`)
    : undefined;

  const recordIds = validateRecords(records);
  validateSearchIndex(searchIndex, recordIds, records.length);
  validatePreviewCapabilities(previewCapabilities, recordIds, records.length);
  validateTopics(topics, recordIds);
  validateRelatedIndex(relatedIndex, recordIds, records.length);
  validateTaxonomy(shaderTaxonomy, taxonomyTree, recordIds, records.length);
  validateLearningTaxonomy(shaderLearningTaxonomy, learningTaxonomyTree, recordIds, records.length);
  validateManifest(manifest, records);

  console.log(`[knowledge:validate] records=${records.length} topics=${topics.length} warnings=${warnings.length}`);
  for (const warning of warnings.slice(0, 20)) console.warn(`[knowledge:validate:warn] ${warning}`);
  if (warnings.length > 20) console.warn(`[knowledge:validate:warn] ... ${warnings.length - 20} more`);

  if (errors.length > 0) {
    for (const error of errors.slice(0, 80)) console.error(`[knowledge:validate:error] ${error}`);
    if (errors.length > 80) console.error(`[knowledge:validate:error] ... ${errors.length - 80} more`);
    process.exitCode = 1;
    return;
  }

  console.log('[knowledge:validate] ok');
}

main();
