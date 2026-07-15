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

interface TeachingManualManifestFile {
  schema_version: 1;
  totals: {
    shaders: number;
    reviewed: number;
    stages: number;
    chapters: number;
    files: number;
  };
  quality?: {
    total?: number;
    deep_reviewed?: number;
    structured_draft?: number;
    generated_or_unknown?: number;
    source_available?: number;
    render_available?: number;
    complete_preview?: number;
  };
  entry: string;
  quality_report?: string;
  technical_distribution: string;
  files: Array<{ path: string; title: string }>;
}

interface MechanismTaxonomyFile {
  schema_version: 1;
  groups: Array<{
    id: string;
    mechanisms: Array<{ id: string; title: string }>;
  }>;
  dimensions: Record<string, Array<{ id: string; title: string }>>;
}

interface MechanismMapRecord {
  learning_order: number;
  id: string;
  document_path: string;
  primary_mechanism: string;
  primary_mechanism_title: string;
  secondary_mechanisms: string[];
  confidence: number;
  public_logic_refs: string[];
  representations: string[];
  queries: string[];
  state_models: string[];
  shading_models: string[];
  stability_methods: string[];
  engine_targets: string[];
}

interface MechanismMapFile {
  schema_version: 1;
  total: number;
  records: MechanismMapRecord[];
  groups: Array<{
    id: string;
    count: number;
    mechanisms: Array<{ id: string; count: number }>;
  }>;
}

interface LearningMapFile {
  total: number;
  taxonomy_source?: string;
  mechanism_taxonomy_source?: string;
  mechanism_map_source?: string;
  path_map_source?: string;
  records: Array<{
    id: string;
    learning_order: number;
    primary_chapter: string;
    classification_confidence: number;
    prerequisite_chapters: string[];
    complexity: { score: number; lesson_level: number };
    primary_mechanism: string;
    mechanism_confidence: number;
    public_logic_refs: string[];
  }>;
}

interface LearningPathTaxonomyFile {
  schema_version: 2;
  stages: Array<{
    id: string;
    order: number;
    chapters: Array<{
      id: string;
      title: string;
      prerequisites?: string[];
    }>;
  }>;
}

interface LearningPathMapRecord {
  id: string;
  source_sequence: number;
  learning_order: number;
  primary_stage: string;
  primary_chapter: string;
  secondary_chapters: string[];
  prerequisites: string[];
  classification_confidence: number;
  source_profile: { pass_count: number; source_line_count: number };
  complexity: { score: number; lesson_level: number };
}

interface LearningPathMapFile {
  schema_version: 2;
  total: number;
  taxonomy_source: string;
  shader_index_source: string;
  mechanism_map_source: string;
  override_source: string;
  records: LearningPathMapRecord[];
}

const repoRoot = resolve(process.cwd());
const generatedDir = 'curation/02-知识系统/机器索引';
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
  const expectedCodeHeadings = ['整体流程伪代码', '逻辑梳理', '关键算法', '难点效果怎样形成'];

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
    const codeHeadings = (record.code_explanation_sections ?? []).map((section) => section.heading);
    requireCondition(
      JSON.stringify(codeHeadings) === JSON.stringify(expectedCodeHeadings),
      `${prefix}: code explanation headings must match the canonical four-section order`,
    );
    for (const section of record.code_explanation_sections ?? []) {
      requireCondition(Boolean(section.content.trim()), `${prefix}: empty code explanation section ${section.heading}`);
    }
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

function validateTeachingManual(file: TeachingManualManifestFile | undefined, recordCount: number): void {
  if (!file) {
    warnings.push('深度教学手册: manifest not found; run npm run learning:build');
    return;
  }

  requireCondition(file.schema_version === 1, '深度教学手册: unsupported schema_version');
  requireCondition(file.totals.shaders === recordCount, `深度教学手册: shader total ${file.totals.shaders} != ${recordCount}`);
  requireCondition(file.totals.stages === 11, `深度教学手册: stages ${file.totals.stages} != 11`);
  requireCondition(file.totals.chapters === 87, `深度教学手册: chapters ${file.totals.chapters} != 87`);
  requireCondition(file.totals.files === file.files.length, `深度教学手册: files ${file.totals.files} != ${file.files.length}`);
  requireCondition(file.quality?.total === recordCount, `深度教学手册: quality total ${file.quality?.total} != ${recordCount}`);
  if (file.quality) {
    const qualityBucketTotal = (file.quality.deep_reviewed ?? 0) + (file.quality.structured_draft ?? 0) + (file.quality.generated_or_unknown ?? 0);
    requireCondition(qualityBucketTotal === recordCount, `深度教学手册: quality buckets ${qualityBucketTotal} != ${recordCount}`);
  }
  requireCondition(existsRepo(file.entry), `深度教学手册: entry missing at ${file.entry}`);
  requireCondition(existsRepo(file.quality_report), `深度教学手册: quality report missing at ${file.quality_report}`);
  requireCondition(existsRepo(file.technical_distribution), `深度教学手册: technical distribution missing at ${file.technical_distribution}`);

  const seen = new Set<string>();
  for (const item of file.files) {
    requireCondition(Boolean(item.path), '深度教学手册: file entry missing path');
    requireCondition(Boolean(item.title), `深度教学手册: ${item.path} missing title`);
    requireCondition(!seen.has(item.path), `深度教学手册: duplicate file ${item.path}`);
    seen.add(item.path);
    requireCondition(existsRepo(item.path), `深度教学手册: missing file ${item.path}`);
  }
}

function validateMechanismClassification(
  taxonomy: MechanismTaxonomyFile,
  mechanismMap: MechanismMapFile,
  learningMap: LearningMapFile,
  recordIds: Set<string>,
  recordCount: number,
): void {
  requireCondition(taxonomy.schema_version === 1, 'mechanism-taxonomy: unsupported schema_version');
  const mechanismIds = new Set<string>();
  for (const group of taxonomy.groups) {
    requireCondition(Boolean(group.id), 'mechanism-taxonomy: group missing id');
    requireCondition(group.mechanisms.length > 0, `mechanism-taxonomy: ${group.id} has no mechanisms`);
    for (const mechanism of group.mechanisms) {
      requireCondition(Boolean(mechanism.id), `mechanism-taxonomy: ${group.id} mechanism missing id`);
      requireCondition(Boolean(mechanism.title), `mechanism-taxonomy: ${mechanism.id} missing title`);
      requireCondition(!mechanismIds.has(mechanism.id), `mechanism-taxonomy: duplicate mechanism ${mechanism.id}`);
      mechanismIds.add(mechanism.id);
    }
  }

  const dimensionIds = new Map<string, Set<string>>();
  for (const [dimension, definitions] of Object.entries(taxonomy.dimensions)) {
    const ids = new Set(definitions.map((item) => item.id));
    requireCondition(ids.size === definitions.length, `mechanism-taxonomy: duplicate values in ${dimension}`);
    dimensionIds.set(dimension, ids);
  }

  requireCondition(mechanismMap.schema_version === 1, 'shader-mechanism-map: unsupported schema_version');
  requireCondition(mechanismMap.total === recordCount, `shader-mechanism-map: total ${mechanismMap.total} != ${recordCount}`);
  requireCondition(mechanismMap.records.length === recordCount, `shader-mechanism-map: records ${mechanismMap.records.length} != ${recordCount}`);
  const seenIds = new Set<string>();
  const learningOrders = new Set<number>();
  const mechanismByShader = new Map<string, MechanismMapRecord>();
  const dimensions: Array<keyof Pick<MechanismMapRecord, 'representations' | 'queries' | 'state_models' | 'shading_models' | 'stability_methods' | 'engine_targets'>> = [
    'representations',
    'queries',
    'state_models',
    'shading_models',
    'stability_methods',
    'engine_targets',
  ];

  mechanismMap.records.forEach((record, index) => {
    const prefix = `shader-mechanism-map: ${record.id}`;
    requireCondition(recordIds.has(record.id), `${prefix} unknown shader id`);
    requireCondition(!seenIds.has(record.id), `${prefix} duplicate shader id`);
    seenIds.add(record.id);
    mechanismByShader.set(record.id, record);
    requireCondition(record.learning_order === index + 1, `${prefix} learning_order ${record.learning_order} is not contiguous`);
    requireCondition(!learningOrders.has(record.learning_order), `${prefix} duplicate learning_order ${record.learning_order}`);
    learningOrders.add(record.learning_order);
    requireCondition(existsRepo(record.document_path), `${prefix} document missing`);
    requireCondition(mechanismIds.has(record.primary_mechanism), `${prefix} unknown primary mechanism ${record.primary_mechanism}`);
    requireCondition(Boolean(record.primary_mechanism_title), `${prefix} missing primary mechanism title`);
    requireCondition(record.secondary_mechanisms.every((id) => mechanismIds.has(id)), `${prefix} has unknown secondary mechanism`);
    requireCondition(record.confidence >= 0.5 && record.confidence <= 1, `${prefix} confidence ${record.confidence} outside [0.5, 1]`);
    for (const reference of record.public_logic_refs) {
      requireCondition(existsRepo(`curation/01-深读源文档/公共逻辑/${reference}.md`), `${prefix} missing public logic ${reference}`);
    }
    for (const dimension of dimensions) {
      const allowed = dimensionIds.get(dimension);
      requireCondition(Array.isArray(record[dimension]), `${prefix} ${dimension} is not an array`);
      requireCondition(record[dimension].every((id) => allowed?.has(id)), `${prefix} has unknown ${dimension} value`);
    }
  });

  const groupCount = mechanismMap.groups.reduce((sum, group) => sum + group.count, 0);
  requireCondition(groupCount === recordCount, `shader-mechanism-map: group count ${groupCount} != ${recordCount}`);
  for (const group of mechanismMap.groups) {
    const mechanismCount = group.mechanisms.reduce((sum, mechanism) => sum + mechanism.count, 0);
    requireCondition(mechanismCount === group.count, `shader-mechanism-map: ${group.id} mechanism count ${mechanismCount} != ${group.count}`);
  }

  requireCondition(learningMap.total === recordCount, `shader-learning-map: total ${learningMap.total} != ${recordCount}`);
  requireCondition(existsRepo(learningMap.mechanism_taxonomy_source), 'shader-learning-map: mechanism taxonomy source missing');
  requireCondition(existsRepo(learningMap.mechanism_map_source), 'shader-learning-map: mechanism map source missing');
  requireCondition(learningMap.records.length === recordCount, `shader-learning-map: records ${learningMap.records.length} != ${recordCount}`);
  for (const record of learningMap.records) {
    const mechanism = mechanismByShader.get(record.id);
    requireCondition(Boolean(mechanism), `shader-learning-map: ${record.id} missing mechanism record`);
    if (!mechanism) continue;
    requireCondition(record.primary_mechanism === mechanism.primary_mechanism, `shader-learning-map: ${record.id} primary mechanism mismatch`);
    requireCondition(record.mechanism_confidence === mechanism.confidence, `shader-learning-map: ${record.id} confidence mismatch`);
    requireCondition(JSON.stringify(record.public_logic_refs) === JSON.stringify(mechanism.public_logic_refs), `shader-learning-map: ${record.id} public logic mismatch`);
  }
}

function validateTechnicalLearningPath(
  taxonomy: LearningPathTaxonomyFile,
  pathMap: LearningPathMapFile,
  learningMap: LearningMapFile,
  records: KnowledgeRecord[],
  recordIds: Set<string>,
): void {
  requireCondition(taxonomy.schema_version === 2, 'learning-path-taxonomy: unsupported schema_version');
  const chapterIds = new Set<string>();
  const chapterPrerequisites = new Map<string, string[]>();
  const stageIds = new Set<string>();
  const stageOrders = new Set<number>();

  for (const stage of taxonomy.stages) {
    requireCondition(!stageIds.has(stage.id), `learning-path-taxonomy: duplicate stage ${stage.id}`);
    requireCondition(!stageOrders.has(stage.order), `learning-path-taxonomy: duplicate stage order ${stage.order}`);
    stageIds.add(stage.id);
    stageOrders.add(stage.order);
    requireCondition(stage.chapters.length > 0, `learning-path-taxonomy: ${stage.id} has no chapters`);
    for (const chapter of stage.chapters) {
      const path = `${stage.id}.${chapter.id}`;
      requireCondition(!chapterIds.has(path), `learning-path-taxonomy: duplicate chapter ${path}`);
      requireCondition(Boolean(chapter.title), `learning-path-taxonomy: ${path} missing title`);
      chapterIds.add(path);
      chapterPrerequisites.set(path, chapter.prerequisites ?? []);
    }
  }

  for (const [chapter, prerequisites] of chapterPrerequisites) {
    for (const prerequisite of prerequisites) {
      requireCondition(chapterIds.has(prerequisite), `learning-path-taxonomy: ${chapter} has unknown prerequisite ${prerequisite}`);
      requireCondition(prerequisite !== chapter, `learning-path-taxonomy: ${chapter} depends on itself`);
    }
  }

  requireCondition(pathMap.schema_version === 2, 'shader-learning-path-map: unsupported schema_version');
  requireCondition(pathMap.total === records.length, `shader-learning-path-map: total ${pathMap.total} != ${records.length}`);
  requireCondition(pathMap.records.length === records.length, `shader-learning-path-map: records ${pathMap.records.length} != ${records.length}`);
  requireCondition(existsRepo(pathMap.taxonomy_source), 'shader-learning-path-map: taxonomy source missing');
  requireCondition(existsRepo(pathMap.shader_index_source), 'shader-learning-path-map: shader index source missing');
  requireCondition(existsRepo(pathMap.mechanism_map_source), 'shader-learning-path-map: mechanism map source missing');
  requireCondition(existsRepo(pathMap.override_source), 'shader-learning-path-map: override source missing');

  const pathById = new Map<string, LearningPathMapRecord>();
  const learningOrders = new Set<number>();
  let sourcePasses = 0;
  for (const [index, record] of pathMap.records.entries()) {
    const prefix = `shader-learning-path-map: ${record.id}`;
    requireCondition(recordIds.has(record.id), `${prefix} unknown shader id`);
    requireCondition(!pathById.has(record.id), `${prefix} duplicate shader id`);
    pathById.set(record.id, record);
    requireCondition(record.learning_order === index + 1, `${prefix} learning_order ${record.learning_order} is not contiguous`);
    requireCondition(!learningOrders.has(record.learning_order), `${prefix} duplicate learning_order ${record.learning_order}`);
    learningOrders.add(record.learning_order);
    requireCondition(chapterIds.has(record.primary_chapter), `${prefix} unknown primary chapter ${record.primary_chapter}`);
    requireCondition(record.primary_chapter.startsWith(`${record.primary_stage}.`), `${prefix} primary stage/chapter mismatch`);
    requireCondition(record.secondary_chapters.every((chapter) => chapterIds.has(chapter)), `${prefix} has unknown secondary chapter`);
    requireCondition(record.prerequisites.every((chapter) => chapterIds.has(chapter)), `${prefix} has unknown prerequisite`);
    requireCondition(
      JSON.stringify(record.prerequisites) === JSON.stringify(chapterPrerequisites.get(record.primary_chapter) ?? []),
      `${prefix} prerequisites differ from taxonomy`,
    );
    requireCondition(record.classification_confidence >= 0.5 && record.classification_confidence <= 1, `${prefix} confidence outside [0.5, 1]`);
    requireCondition(record.source_profile.pass_count > 0, `${prefix} has no source pass`);
    requireCondition(record.source_profile.source_line_count > 0, `${prefix} has no source lines`);
    requireCondition(record.complexity.lesson_level >= 1 && record.complexity.lesson_level <= 5, `${prefix} invalid lesson level`);
    requireCondition(record.complexity.score >= 0 && record.complexity.score <= 100, `${prefix} invalid complexity score`);
    sourcePasses += record.source_profile.pass_count;
  }

  const indexedSourcePasses = records.reduce((sum, record) => sum + (record.source_files?.length ?? 0), 0);
  requireCondition(sourcePasses === indexedSourcePasses, `shader-learning-path-map: source passes ${sourcePasses} != index ${indexedSourcePasses}`);
  requireCondition(existsRepo(learningMap.taxonomy_source), 'shader-learning-map: taxonomy source missing');
  requireCondition(existsRepo(learningMap.path_map_source), 'shader-learning-map: path map source missing');
  for (const record of learningMap.records) {
    const path = pathById.get(record.id);
    requireCondition(Boolean(path), `shader-learning-map: ${record.id} missing technical path record`);
    if (!path) continue;
    requireCondition(record.learning_order === path.learning_order, `shader-learning-map: ${record.id} learning_order differs from technical path`);
    requireCondition(record.primary_chapter === path.primary_chapter, `shader-learning-map: ${record.id} primary chapter differs from technical path`);
    requireCondition(record.classification_confidence === path.classification_confidence, `shader-learning-map: ${record.id} confidence differs from technical path`);
    requireCondition(JSON.stringify(record.prerequisite_chapters) === JSON.stringify(path.prerequisites), `shader-learning-map: ${record.id} prerequisites differ from technical path`);
    requireCondition(record.complexity.lesson_level === path.complexity.lesson_level, `shader-learning-map: ${record.id} lesson level differs from technical path`);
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
  const teachingManual = existsRepo(`${generatedDir}/深度教学手册-manifest.json`)
    ? readJson<TeachingManualManifestFile>(`${generatedDir}/深度教学手册-manifest.json`)
    : undefined;
  const mechanismTaxonomy = readJson<MechanismTaxonomyFile>('curation/02-知识系统/mechanism-taxonomy-v1.json');
  const mechanismMap = readJson<MechanismMapFile>(`${generatedDir}/shader-mechanism-map.json`);
  const learningPathTaxonomy = readJson<LearningPathTaxonomyFile>('curation/02-知识系统/learning-path-taxonomy-v2.json');
  const learningPathMap = readJson<LearningPathMapFile>(`${generatedDir}/shader-learning-path-map.json`);
  const learningMap = readJson<LearningMapFile>(`${generatedDir}/shader-learning-map.json`);

  const recordIds = validateRecords(records);
  validateSearchIndex(searchIndex, recordIds, records.length);
  validatePreviewCapabilities(previewCapabilities, recordIds, records.length);
  validateTopics(topics, recordIds);
  validateRelatedIndex(relatedIndex, recordIds, records.length);
  validateManifest(manifest, records);
  validateTeachingManual(teachingManual, records.length);
  validateMechanismClassification(mechanismTaxonomy, mechanismMap, learningMap, recordIds, records.length);
  validateTechnicalLearningPath(learningPathTaxonomy, learningPathMap, learningMap, records, recordIds);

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
