import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, join, relative, resolve } from 'node:path';

type ChunkType = 'concept' | 'case' | 'comparison' | 'risk';

interface KnowledgeRecord {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  source_url: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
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
  rights_flags?: string[];
  visual_summary: string;
  code_understanding: string;
  code_explanation_sections?: Array<{
    heading: string;
    content: string;
  }>;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
  second_pass_review?: string;
  quality_audit?: string;
}

interface LearningMapFile {
  records: LearningRecord[];
}

interface LearningRecord {
  id: string;
  primary_chapter: string;
  primary_chapter_title: string;
  primary_stage: string;
  primary_stage_title: string;
  secondary_chapters: string[];
  secondary_chapter_titles: string[];
  difficulty: number;
  role: string;
  priority: number;
  why_learn: string;
  key_takeaways: string[];
  prerequisites: string[];
  practice_prompts: string[];
  preview_capability?: string;
}

interface RelatedIndexFile {
  entries: RelatedEntry[];
}

interface RelatedEntry {
  id: string;
  name: string;
  zh_subtitle?: string;
  related: RelatedShader[];
}

interface RelatedShader {
  id: string;
  name: string;
  zh_subtitle?: string;
  score: number;
  matched_terms: string[];
  topics: string[];
  source_url: string;
  document_path: string;
}

interface PreviewCapabilityFile {
  capabilities: PreviewCapabilityRecord[];
}

interface PreviewCapabilityRecord {
  id: string;
  status: string;
  label: string;
  severity: string;
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  supported_inputs: string[];
  unsupported_inputs: string[];
  missing_media_inputs: string[];
  notes: string[];
}

interface TeachingManifestFile {
  files: Array<{ path: string; title: string }>;
}

interface AiLearningChunk {
  schema_version: 1;
  chunk_id: string;
  chunk_type: ChunkType;
  title: string;
  language: 'zh';
  source_paths: string[];
  shader_ids: string[];
  source_urls: string[];
  topics: string[];
  learning_stage?: string;
  primary_chapter?: string;
  difficulty?: number;
  role?: string;
  preview_capability?: string;
  retrieval_intent: string[];
  searchable_text: string;
  payload: Record<string, unknown>;
}

const repoRoot = resolve(process.cwd());
const generatedDir = resolve(repoRoot, 'curation/02-知识系统/机器索引');
const teachingManualDir = resolve(repoRoot, 'curation/02-知识系统/深度教学手册');
const technicalClustersDir = join(teachingManualDir, '技术簇');
const outputJsonl = join(generatedDir, 'ai-learning-chunks.jsonl');
const outputManifest = join(generatedDir, 'ai-learning-chunks-manifest.json');
const outputGuide = resolve(repoRoot, 'curation/02-知识系统/AI学习Chunk说明.md');

function repoPath(file: string): string {
  return relative(repoRoot, file).replace(/\\/g, '/');
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

function cleanMarkdown(value: string): string {
  return value
    .replace(/\r/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/#+\s*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncate(value: string, maxChars: number): string {
  if (value.length <= maxChars) return value;
  return `${value.slice(0, maxChars - 1).trim()}…`;
}

function uniqueSorted(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function objectKeys(record: Record<string, number> | undefined): string[] {
  return Object.entries(record ?? {})
    .filter(([, count]) => count > 0)
    .map(([key]) => key)
    .sort();
}

function compactText(parts: Array<string | string[] | undefined>, maxChars = 4200): string {
  const text = parts
    .flatMap((part) => Array.isArray(part) ? part : [part])
    .filter((part): part is string => Boolean(part?.trim()))
    .join('\n');
  return truncate(text.replace(/\s+/g, ' ').trim(), maxChars);
}

function trimItems(items: string[] | undefined, maxItems: number, maxChars: number): string[] {
  return (items ?? []).slice(0, maxItems).map((item) => truncate(item, maxChars));
}

function titleFromMarkdown(markdown: string, fallback: string): string {
  return /^#\s+(.+?)\s*$/m.exec(markdown)?.[1].trim() ?? fallback;
}

function shaderIdsFromMarkdown(markdown: string, knownShaderIds: Set<string>): string[] {
  const ids = new Set<string>();
  const deepDocPattern = /01-深读源文档\/逐篇分析\/([A-Za-z0-9]+)-/g;
  for (const match of markdown.matchAll(deepDocPattern)) {
    if (knownShaderIds.has(match[1])) ids.add(match[1]);
  }
  const inlineCodePattern = /`([A-Za-z0-9]{5,6})`/g;
  for (const match of markdown.matchAll(inlineCodePattern)) {
    if (knownShaderIds.has(match[1])) ids.add(match[1]);
  }
  return [...ids].sort();
}

function conceptSourcePaths(manifest: TeachingManifestFile): string[] {
  const manualFiles = manifest.files.map((file) => file.path);
  if (!existsSync(technicalClustersDir)) return manualFiles;
  return manualFiles;
}

async function listTechnicalClusterFiles(): Promise<string[]> {
  if (!existsSync(technicalClustersDir)) return [];
  const files = await readdir(technicalClustersDir);
  return files
    .filter((file) => file.endsWith('.md') && file !== '说明.md')
    .map((file) => repoPath(join(technicalClustersDir, file)))
    .sort();
}

async function buildConceptChunks(
  manifest: TeachingManifestFile,
  knownShaderIds: Set<string>,
): Promise<AiLearningChunk[]> {
  const files = uniqueSorted([...conceptSourcePaths(manifest), ...(await listTechnicalClusterFiles())]);
  const chunks: AiLearningChunk[] = [];

  for (const path of files) {
    const abs = resolve(repoRoot, path);
    if (!existsSync(abs)) continue;
    const markdown = await readFile(abs, 'utf8');
    const title = titleFromMarkdown(markdown, basename(path, '.md'));
    const shaderIds = shaderIdsFromMarkdown(markdown, knownShaderIds).slice(0, 80);
    const isCluster = path.includes('/技术簇/');
    const cleaned = cleanMarkdown(markdown);
    const chunkId = `${isCluster ? 'technical-cluster' : 'manual'}:${path.replace(/^curation\/02-知识系统\/深度教学手册\//, '').replace(/\.md$/, '')}`;

    chunks.push({
      schema_version: 1,
      chunk_id: chunkId,
      chunk_type: 'concept',
      title,
      language: 'zh',
      source_paths: [path],
      shader_ids: shaderIds,
      source_urls: [],
      topics: isCluster ? ['technical-cluster'] : ['深度教学手册'],
      retrieval_intent: isCluster
        ? ['按技术簇理解一类 shader', '查代表案例、变体案例、边界案例和练习路线', '给 AI 改写任务提供技术边界']
        : ['按教学章节学习 shader 技术', '查零基础前置阅读和章节路线', '给 AI 检索提供概念上下文'],
      searchable_text: compactText([title, cleaned], 1600),
      payload: {
        document_kind: isCluster ? 'technical_cluster' : 'teaching_manual',
        excerpt: truncate(cleaned, 900),
        linked_shader_ids: shaderIds,
      },
    });
  }

  return chunks;
}

function buildCaseChunk(record: KnowledgeRecord, learning?: LearningRecord): AiLearningChunk {
  const inputTypes = objectKeys(record.input_types);
  const passTypes = objectKeys(record.pass_types);
  const sourcePaths = uniqueSorted([
    record.document_path,
    record.local_folder,
    ...(record.source_files ?? []),
    record.render_sample,
  ]);
  const title = `${record.name} (${record.id})`;

  return {
    schema_version: 1,
    chunk_id: `case:${record.id}`,
    chunk_type: 'case',
    title,
    language: 'zh',
    source_paths: sourcePaths,
    shader_ids: [record.id],
    source_urls: [record.source_url],
    topics: uniqueSorted([...(record.topics ?? []), ...(record.shadertoy_tags ?? [])]),
    learning_stage: learning?.primary_stage,
    primary_chapter: learning?.primary_chapter,
    difficulty: learning?.difficulty,
    role: learning?.role,
    preview_capability: record.preview_capability,
    retrieval_intent: [
      '查单个 shader 的做法和学习定位',
      '给效果改写任务找可复用结构',
      '给前端详情页和 AI 上下文包提供案例证据',
    ],
    searchable_text: compactText([
      title,
      record.zh_subtitle,
      learning?.primary_stage_title,
      learning?.primary_chapter_title,
      learning?.secondary_chapter_titles,
      learning?.why_learn,
      learning?.key_takeaways,
      record.rewritten_summary,
      record.visual_summary,
      record.code_explanation_sections?.map((section) => `${section.heading} ${section.content}`),
      record.code_understanding,
      record.reusable_tips,
      record.limitations,
      record.second_pass_review,
      record.quality_audit,
      learning?.practice_prompts,
      record.preview_capability_label,
      record.preview_capability_notes,
      inputTypes,
      passTypes,
    ], 1800),
    payload: {
      identity: {
        id: record.id,
        name: record.name,
        zh_subtitle: record.zh_subtitle,
        author: record.author,
        source_url: record.source_url,
        likes: record.likes,
      },
      learning: learning ? {
        stage: learning.primary_stage_title,
        chapter: learning.primary_chapter_title,
        secondary_chapters: learning.secondary_chapter_titles,
        difficulty: learning.difficulty,
        role: learning.role,
        priority: learning.priority,
        why_learn: truncate(learning.why_learn, 700),
        key_takeaways: trimItems(learning.key_takeaways, 8, 260),
        prerequisites: learning.prerequisites,
        practice_prompts: trimItems(learning.practice_prompts, 8, 260),
      } : undefined,
      implementation: {
        summary: truncate(record.rewritten_summary || record.visual_summary, 800),
        code_understanding: truncate(record.code_understanding, 1000),
        code_explanation_sections: (record.code_explanation_sections ?? []).map((section) => ({
          heading: section.heading,
          content: truncate(section.content, section.heading === '整体流程伪代码' ? 2400 : 3200),
        })),
        reusable_tips: trimItems(record.reusable_tips, 8, 260),
        limitations: trimItems(record.limitations, 8, 260),
        pass_types: record.pass_types ?? {},
        input_types: record.input_types ?? {},
      },
      preview: {
        capability: record.preview_capability,
        label: record.preview_capability_label,
        notes: record.preview_capability_notes ?? [],
        missing_media_inputs: record.missing_media_inputs ?? [],
      unsupported_inputs: record.unsupported_inputs ?? [],
      },
      paths: {
        document_path: record.document_path,
        local_folder: record.local_folder,
        render_sample: record.render_sample,
        source_files: record.source_files ?? [],
      },
    },
  };
}

function relatedIntent(entry: RelatedEntry, seed?: KnowledgeRecord): string[] {
  const intents = ['比较同类 shader 的差异', '给用户改写需求找参考案例'];
  if (seed?.topics.includes('water-terrain-nature')) intents.push('比较水体、地形或自然场景实现');
  if (seed?.topics.includes('lighting-materials')) intents.push('比较材质、反射、折射或光照实现');
  if (seed?.topics.includes('audio-sound')) intents.push('比较音频输入、Sound pass 或音画同步案例');
  if (entry.related.some((item) => item.matched_terms.some((term) => term.includes('preview:')))) {
    intents.push('按预览能力筛选可本地打开的相似案例');
  }
  return intents;
}

function buildComparisonChunk(
  entry: RelatedEntry,
  recordsById: Map<string, KnowledgeRecord>,
  learningById: Map<string, LearningRecord>,
): AiLearningChunk {
  const seed = recordsById.get(entry.id);
  const learning = learningById.get(entry.id);
  const related = entry.related.slice(0, 5).map((item) => {
    const record = recordsById.get(item.id);
    const relatedLearning = learningById.get(item.id);
    return {
      id: item.id,
      name: item.name,
      zh_subtitle: item.zh_subtitle,
      score: item.score,
      matched_terms: item.matched_terms.slice(0, 16),
      primary_chapter: relatedLearning?.primary_chapter_title,
      summary: truncate(record?.rewritten_summary || record?.visual_summary || '', 550),
      source_url: item.source_url,
      document_path: item.document_path,
    };
  });

  return {
    schema_version: 1,
    chunk_id: `comparison:${entry.id}`,
    chunk_type: 'comparison',
    title: `${entry.name} 的同类案例对照`,
    language: 'zh',
    source_paths: uniqueSorted([seed?.document_path ?? '', ...related.map((item) => item.document_path)]),
    shader_ids: uniqueSorted([entry.id, ...related.map((item) => item.id)]),
    source_urls: uniqueSorted([seed?.source_url ?? '', ...related.map((item) => item.source_url)]),
    topics: uniqueSorted([...(seed?.topics ?? []), ...(seed?.shadertoy_tags ?? [])]),
    learning_stage: learning?.primary_stage,
    primary_chapter: learning?.primary_chapter,
    difficulty: learning?.difficulty,
    role: learning?.role,
    preview_capability: seed?.preview_capability,
    retrieval_intent: relatedIntent(entry, seed),
    searchable_text: compactText([
      `${entry.name} ${entry.zh_subtitle ?? ''}`,
      seed?.rewritten_summary,
      seed?.code_understanding,
      related.map((item) => `${item.name} ${item.zh_subtitle ?? ''} ${item.primary_chapter ?? ''} ${item.summary ?? ''} ${item.matched_terms.join(' ')}`),
    ], 1600),
    payload: {
      seed: seed ? {
        id: seed.id,
        name: seed.name,
        zh_subtitle: seed.zh_subtitle,
        summary: truncate(seed.rewritten_summary || seed.visual_summary, 800),
        primary_chapter: learning?.primary_chapter_title,
        source_url: seed.source_url,
        document_path: seed.document_path,
      } : {
        id: entry.id,
        name: entry.name,
        zh_subtitle: entry.zh_subtitle,
      },
      related,
      reading_note: 'matched_terms 是相似性证据，不等于最终人工分类；需要结合深读文档判断真实差异。',
    },
  };
}

function hasExternalOrRuntimeDependency(record: KnowledgeRecord, preview?: PreviewCapabilityRecord): boolean {
  const inputTypes = objectKeys(record.input_types);
  const watchedInputs = new Set(['music', 'musicstream', 'mic', 'video', 'webcam', 'volume', 'cubemap', 'texture', 'keyboard']);
  if (inputTypes.some((type) => watchedInputs.has(type))) return true;
  if ((record.pass_types?.sound ?? 0) > 0) return true;
  if (record.preview_capability && record.preview_capability !== 'complete') return true;
  if (preview?.severity && preview.severity !== 'ok') return true;
  return false;
}

function hasLicenseOrReuseRisk(record: KnowledgeRecord): boolean {
  const text = compactText([
    record.rights_flags ?? [],
    record.limitations,
    record.second_pass_review,
    record.quality_audit,
  ], 2000).toLowerCase();
  return /cc|creative commons|restricted|license|licence|版权|授权|noncommercial|by-nc|by-sa|rights/.test(text);
}

function buildRiskChunk(
  record: KnowledgeRecord,
  learning: LearningRecord | undefined,
  preview: PreviewCapabilityRecord | undefined,
): AiLearningChunk {
  const riskTexts = compactText([
    record.preview_capability_label,
    record.preview_capability_notes,
    preview?.notes,
    record.missing_media_inputs,
    record.unsupported_inputs,
    record.limitations,
    record.second_pass_review,
    record.quality_audit,
    record.rights_flags,
    objectKeys(record.input_types).map((type) => `input:${type}`),
    objectKeys(record.pass_types).map((type) => `pass:${type}`),
  ]);

  return {
    schema_version: 1,
    chunk_id: `risk:${record.id}`,
    chunk_type: 'risk',
    title: `${record.name} 的运行依赖与改写风险`,
    language: 'zh',
    source_paths: uniqueSorted([record.document_path, record.local_folder, ...(record.source_files ?? [])]),
    shader_ids: [record.id],
    source_urls: [record.source_url],
    topics: uniqueSorted([...(record.topics ?? []), 'preview-risk', 'reuse-risk']),
    learning_stage: learning?.primary_stage,
    primary_chapter: learning?.primary_chapter,
    difficulty: learning?.difficulty,
    role: learning?.role,
    preview_capability: record.preview_capability,
    retrieval_intent: [
      '判断本地预览失败或降级原因',
      '判断媒体、音频、volume、cubemap 或交互依赖',
      '判断改写、复用和授权风险',
    ],
    searchable_text: compactText([
      `${record.name} ${record.zh_subtitle ?? ''}`,
      riskTexts,
      record.rewritten_summary,
      learning?.why_learn,
    ], 1500),
    payload: {
      preview: {
        status: record.preview_capability,
        label: record.preview_capability_label,
        severity: preview?.severity,
        notes: uniqueSorted([...(record.preview_capability_notes ?? []), ...(preview?.notes ?? [])]),
        missing_media_inputs: uniqueSorted([...(record.missing_media_inputs ?? []), ...(preview?.missing_media_inputs ?? [])]),
        unsupported_inputs: uniqueSorted([...(record.unsupported_inputs ?? []), ...(preview?.unsupported_inputs ?? [])]),
      },
      runtime_dependencies: {
        pass_types: record.pass_types ?? {},
        input_types: record.input_types ?? {},
        supported_inputs: preview?.supported_inputs ?? [],
      },
      reuse_boundaries: {
        limitations: trimItems(record.limitations, 8, 260),
        rights_flags: record.rights_flags ?? [],
        license_or_reuse_risk_detected: hasLicenseOrReuseRisk(record),
      },
      recommended_action: '先打开深读文档确认源码采样证据，再看预览能力和输入类型；媒体/音频/volume/cubemap 类案例需要准备 fallback 或明确标注缺口。',
    },
  };
}

function renderGuide(chunks: AiLearningChunk[], manifestPath: string): string {
  const countByType = chunks.reduce<Record<ChunkType, number>>((acc, chunk) => {
    acc[chunk.chunk_type] += 1;
    return acc;
  }, { concept: 0, case: 0, comparison: 0, risk: 0 });

  return [
    '# AI 学习 Chunk',
    '',
    '这层索引把教学手册、技术簇、单 shader 深读、同类对照和运行风险拆成 AI 可直接检索的 JSONL chunk。它不是替代深读文档，而是给 RAG/agent 先定位“该读哪类知识、看哪些案例、差异在哪里、能不能本地预览或改写”。',
    '',
    '## 输出',
    '',
    `- JSONL：\`${repoPath(outputJsonl)}\``,
    `- Manifest：\`${manifestPath}\``,
    '',
    '## Chunk 类型',
    '',
    '| 类型 | 数量 | 用途 |',
    '|---|---:|---|',
    `| concept | ${countByType.concept} | 教学章节和技术簇，用来回答“先学什么、概念边界是什么”。 |`,
    `| case | ${countByType.case} | 单个 shader 的学习定位、实现摘要、源码路径和练习方向。 |`,
    `| comparison | ${countByType.comparison} | 从 related-index 派生的同类案例对照，用来找参考和差异。 |`,
    `| risk | ${countByType.risk} | 媒体/音频/volume/cubemap/交互/授权/预览风险，用来判断能否直接预览或改写。 |`,
    '',
    '## 字段约定',
    '',
    '- `chunk_id`：稳定 ID，例如 `case:Ms2SD1`、`comparison:Ms2SD1`。',
    '- `chunk_type`：`concept`、`case`、`comparison`、`risk`。',
    '- `retrieval_intent`：这条 chunk 适合回答的问题类型。',
    '- `searchable_text`：给全文检索或 embedding 的压缩中文上下文。',
    '- `payload`：结构化证据，保留路径、章节、预览能力、输入类型和同类案例。',
    '- `source_paths` / `source_urls`：返回给用户或 agent 继续深读的权威来源。',
    '',
    '## 推荐使用方式',
    '',
    '1. 用户问“我要某种效果”时，先检索 `concept` 和 `case`，确定技术簇和代表案例。',
    '2. 用户问“这个 shader 能不能改成某效果”时，追加检索 `comparison`，找相似案例和可替代路径。',
    '3. 用户问“为什么黑屏/没有声音/能不能换资源”时，优先检索 `risk`。',
    '4. 输出答案时把 chunk 当路由层，最终判断仍回到 `curation/01-深读源文档/逐篇分析/*.md` 和源码。',
    '',
    '## 命令',
    '',
    '```powershell',
    'npm run knowledge:chunks',
    'npm run knowledge:chunk-query -- --q="液态玻璃 折射" --limit=8',
    'npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context',
    'npm run knowledge:chunk-query -- --shader=Ms2SD1 --type=comparison --json',
    '```',
    '',
    '常用筛选：',
    '',
    '- `--type concept|case|comparison|risk`',
    '- `--shader Ms2SD1`',
    '- `--chapter natural.water-ocean`',
    '- `--preview complete`',
    '- `--context` 输出可直接给 AI 使用的上下文包。',
    '',
  ].join('\n');
}

async function main(): Promise<void> {
  await mkdir(generatedDir, { recursive: true });

  const records = await readJson<KnowledgeRecord[]>(join(generatedDir, 'shader-index.json'));
  const learningMap = await readJson<LearningMapFile>(join(generatedDir, 'shader-learning-map.json'));
  const relatedIndex = await readJson<RelatedIndexFile>(join(generatedDir, 'related-index.json'));
  const previewCapabilities = await readJson<PreviewCapabilityFile>(join(generatedDir, 'preview-capabilities.json'));
  const teachingManifest = await readJson<TeachingManifestFile>(join(generatedDir, '深度教学手册-manifest.json'));

  const recordsById = new Map(records.map((record) => [record.id, record]));
  const knownShaderIds = new Set(records.map((record) => record.id));
  const learningById = new Map(learningMap.records.map((record) => [record.id, record]));
  const previewById = new Map(previewCapabilities.capabilities.map((record) => [record.id, record]));

  const conceptChunks = await buildConceptChunks(teachingManifest, knownShaderIds);
  const caseChunks = records.map((record) => buildCaseChunk(record, learningById.get(record.id)));
  const comparisonChunks = relatedIndex.entries.map((entry) => buildComparisonChunk(entry, recordsById, learningById));
  const riskChunks = records
    .filter((record) => hasExternalOrRuntimeDependency(record, previewById.get(record.id)) || hasLicenseOrReuseRisk(record))
    .map((record) => buildRiskChunk(record, learningById.get(record.id), previewById.get(record.id)));

  const chunks = [...conceptChunks, ...caseChunks, ...comparisonChunks, ...riskChunks];
  const countByType = chunks.reduce<Record<ChunkType, number>>((acc, chunk) => {
    acc[chunk.chunk_type] += 1;
    return acc;
  }, { concept: 0, case: 0, comparison: 0, risk: 0 });

  const manifest = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    source: {
      shader_index: 'curation/02-知识系统/机器索引/shader-index.json',
      shader_learning_map: 'curation/02-知识系统/机器索引/shader-learning-map.json',
      related_index: 'curation/02-知识系统/机器索引/related-index.json',
      preview_capabilities: 'curation/02-知识系统/机器索引/preview-capabilities.json',
      teaching_manual_manifest: 'curation/02-知识系统/机器索引/深度教学手册-manifest.json',
      technical_clusters: 'curation/02-知识系统/深度教学手册/技术簇/*.md',
    },
    outputs: {
      ai_learning_chunks_jsonl: repoPath(outputJsonl),
      ai_learning_chunks_manifest: repoPath(outputManifest),
      ai_learning_chunks_guide: repoPath(outputGuide),
    },
    totals: {
      chunks: chunks.length,
      by_type: countByType,
      shaders: records.length,
      concept_sources: conceptChunks.length,
      risk_shader_count: riskChunks.length,
    },
    contract: {
      concept: '教学章节和技术簇，回答学习路线、概念边界、代表案例。',
      case: '单 shader 证据，回答做法、亮点、源码路径、练习方向。',
      comparison: '同类案例对照，回答相似 shader 差异和替代参考。',
      risk: '运行/媒体/预览/复用风险，回答黑屏、缺声音、资源替换和授权边界。',
    },
  };

  await writeFile(outputJsonl, `${chunks.map((chunk) => JSON.stringify(chunk)).join('\n')}\n`, 'utf8');
  await writeFile(outputManifest, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  await writeFile(outputGuide, renderGuide(chunks, repoPath(outputManifest)), 'utf8');

  console.log(`Generated ${chunks.length} AI learning chunks`);
  console.log(`- concept: ${countByType.concept}`);
  console.log(`- case: ${countByType.case}`);
  console.log(`- comparison: ${countByType.comparison}`);
  console.log(`- risk: ${countByType.risk}`);
  console.log(`Wrote ${repoPath(outputJsonl)}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
