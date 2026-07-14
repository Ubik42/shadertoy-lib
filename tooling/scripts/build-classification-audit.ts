import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

interface LearningTaxonomy {
  stages: Array<{
    id: string;
    order: number;
    title: string;
    goal: string;
    chapters: Array<{ id: string; title: string; goal: string }>;
  }>;
}

interface LearningRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle: string;
  source_url: string;
  document_path: string;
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
  visual_category?: string;
  technique_paths: string[];
  preview_capability?: string;
  review_status: string;
  evidence?: {
    manual_reasons?: string[];
    score_signals?: Array<{ chapter: string; score: number; reason: string }>;
    summary_excerpt?: string;
  };
}

interface LearningMap {
  generated_at: string;
  total: number;
  reviewed_count: number;
  records: LearningRecord[];
}

interface ShaderTaxonomyRecord {
  id: string;
  sequence: number;
  primary_visual_label_path: string;
  secondary_label_paths: string[];
  confidence: number;
  evidence?: {
    matched_terms?: string[];
  };
}

interface ShaderTaxonomy {
  records: ShaderTaxonomyRecord[];
}

interface ReviewQueueItem {
  id: string;
  sequence: number;
  priority: string;
  categories: string[];
  reasons: string[];
}

interface ReviewQueue {
  queue: ReviewQueueItem[];
}

interface ClassificationIssue {
  code: string;
  severity: 'P1' | 'P2' | 'P3';
  title: string;
  detail: string;
}

interface AuditedRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle: string;
  source_url: string;
  document_path: string;
  primary_stage: string;
  primary_stage_title: string;
  primary_chapter: string;
  primary_chapter_title: string;
  secondary_chapter_titles: string[];
  visual_category?: string;
  visual_confidence?: number;
  difficulty: number;
  role: string;
  priority: number;
  preview_capability?: string;
  technique_paths: string[];
  why_learn: string;
  issues: ClassificationIssue[];
}

const repoRoot = resolve(process.cwd());
const learningMapPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-learning-map.json');
const learningTaxonomyPath = resolve(repoRoot, 'curation/02-知识系统/learning-taxonomy-v1.json');
const shaderTaxonomyPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-taxonomy.json');
const reviewQueuePath = resolve(repoRoot, 'artifacts/reports/review-queue.json');
const overviewOutPath = resolve(repoRoot, 'docs/用户阅读/1000个Shader学习分类总览.md');
const auditOutPath = resolve(repoRoot, 'docs/用户阅读/1000个Shader分类质量审计.md');
const auditJsonOutPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/classification-audit.json');

const roleLabel: Record<string, string> = {
  tutorial: '教程',
  reference: '参考',
  core: '核心',
  'case-study': '案例',
  advanced: '进阶',
  capstone: '封顶',
};

const broadChapterThreshold = 45;

async function main(): Promise<void> {
  const learningMap = await readJson<LearningMap>(learningMapPath);
  const learningTaxonomy = await readJson<LearningTaxonomy>(learningTaxonomyPath);
  const shaderTaxonomy = await readJson<ShaderTaxonomy>(shaderTaxonomyPath);
  const reviewQueue = await readOptionalJson<ReviewQueue>(reviewQueuePath, { queue: [] });

  const visualById = new Map(shaderTaxonomy.records.map((record) => [record.id, record]));
  const reviewById = new Map(reviewQueue.queue.map((item) => [item.id, item]));
  const chapterCounts = countBy(learningMap.records, (record) => record.primary_chapter);
  const auditedRecords = learningMap.records.map((record) =>
    auditRecord(record, visualById.get(record.id), reviewById.get(record.id), chapterCounts.get(record.primary_chapter) ?? 0),
  );

  await writeText(overviewOutPath, renderOverview(learningMap, learningTaxonomy, auditedRecords, chapterCounts));
  await writeText(auditOutPath, renderAuditReport(learningMap, learningTaxonomy, auditedRecords, chapterCounts));
  await writeText(
    auditJsonOutPath,
    `${JSON.stringify(
      {
        schema_version: 1,
        generated_at: new Date().toISOString(),
        sources: {
          learning_map: 'curation/02-知识系统/机器索引/shader-learning-map.json',
          learning_taxonomy: 'curation/02-知识系统/learning-taxonomy-v1.json',
          shader_taxonomy: 'curation/02-知识系统/机器索引/shader-taxonomy.json',
          review_queue: 'artifacts/reports/review-queue.json',
        },
        total: auditedRecords.length,
        issue_counts: countIssues(auditedRecords),
        runtime_boundary_count: auditedRecords.filter(isHighPriorityRuntimeBoundary).length,
        records: auditedRecords.map((record) => ({
          sequence: record.sequence,
          id: record.id,
          name: record.name,
          primary_chapter: record.primary_chapter,
          primary_chapter_title: record.primary_chapter_title,
          visual_category: record.visual_category,
          visual_confidence: record.visual_confidence,
          difficulty: record.difficulty,
          role: record.role,
          priority: record.priority,
          preview_capability: record.preview_capability,
          issues: record.issues,
        })),
      },
      null,
      2,
    )}\n`,
  );

  console.log(`[classification:audit] overview=${overviewOutPath}`);
  console.log(`[classification:audit] report=${auditOutPath}`);
  console.log(`[classification:audit] json=${auditJsonOutPath}`);
}

function auditRecord(
  record: LearningRecord,
  visual: ShaderTaxonomyRecord | undefined,
  review: ReviewQueueItem | undefined,
  chapterCount: number,
): AuditedRecord {
  const issues: ClassificationIssue[] = [];
  const visualConfidence = visual?.confidence;
  const manualReasons = record.evidence?.manual_reasons ?? [];
  const techniqueCount = record.technique_paths.filter((path) => !path.includes('/运行能力/')).length;

  void chapterCount;

  if (visualConfidence !== undefined && visualConfidence < 0.8) {
    issues.push({
      code: 'low-visual-confidence',
      severity: record.priority >= 90 && visualConfidence < 0.75 ? 'P2' : 'P3',
      title: '视觉主分类低置信度',
      detail: `视觉分类置信度 ${visualConfidence.toFixed(2)}，需要结合截图和深读文档确认。`,
    });
  }

  if (manualReasons.length < 2) {
    issues.push({
      code: 'thin-manual-reason',
      severity: record.priority >= 90 ? 'P2' : 'P3',
      title: '人工分类理由偏薄',
      detail: `当前理由 ${manualReasons.length} 条，建议补“为什么放这里”和“为什么不是相邻章节”。`,
    });
  }

  if (record.secondary_chapters.length === 0) {
    issues.push({
      code: 'missing-secondary-chapter',
      severity: 'P3',
      title: '缺少辅助学习章节',
      detail: '只有主学习章节，后续检索和对照阅读不够稳定。',
    });
  }

  if (review) {
    issues.push({
      code: 'review-queue-runtime-risk',
      severity: review.priority === 'P1' ? 'P1' : 'P2',
      title: '仍在质量队列中',
      detail: `${review.categories.join('、')}：${review.reasons.slice(0, 2).join('；')}`,
    });
  }

  if (record.role === 'tutorial' && record.difficulty >= 4) {
    issues.push({
      code: 'tutorial-too-hard',
      severity: 'P2',
      title: '教程角色与难度冲突',
      detail: `教程样本难度为 ${record.difficulty}，需要确认是教程入口还是进阶课件。`,
    });
  }

  if (record.role === 'capstone' && record.difficulty < 4) {
    issues.push({
      code: 'capstone-too-easy',
      severity: 'P2',
      title: '封顶角色与难度冲突',
      detail: `封顶样本难度为 ${record.difficulty}，需要确认是否应改为核心案例。`,
    });
  }

  if (techniqueCount >= 14) {
    issues.push({
      code: 'technique-overload',
      severity: 'P3',
      title: '技术标签过载',
      detail: `当前非运行能力技术路径 ${techniqueCount} 条，可能需要区分核心技术和附带技术。`,
    });
  }

  const mismatch = detectHardMismatch(record, visual?.primary_visual_label_path);
  if (mismatch) issues.push(mismatch);

  return {
    sequence: record.sequence,
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    source_url: record.source_url,
    document_path: record.document_path,
    primary_stage: record.primary_stage,
    primary_stage_title: record.primary_stage_title,
    primary_chapter: record.primary_chapter,
    primary_chapter_title: record.primary_chapter_title,
    secondary_chapter_titles: record.secondary_chapter_titles,
    visual_category: visual?.primary_visual_label_path ?? record.visual_category,
    visual_confidence: visualConfidence,
    difficulty: record.difficulty,
    role: record.role,
    priority: record.priority,
    preview_capability: record.preview_capability,
    technique_paths: record.technique_paths,
    why_learn: record.why_learn,
    issues,
  };
}

function detectHardMismatch(record: LearningRecord, visualPath = ''): ClassificationIssue | undefined {
  const chapter = record.primary_chapter;
  const visual = visualPath;
  const title = '学习主类与视觉主类需要复核';

  const expectations: Array<[RegExp, RegExp, string]> = [
    [/natural\.water-ocean/, /水体|海面|液体|玻璃|自然与环境/, '水体章节通常应落在水体、液体、玻璃/折射或自然环境视觉类。'],
    [/natural\.clouds-fog-volume/, /云|雾|烟|天空|大气|星云|体积|自然与环境|宇宙|UI|教学|教程|技法|建筑|室内|房间|抽象|流线|能量|生物|细胞|有机/, '云雾体积章节通常应落在天空大气、烟雾、星云、体积、体积光场景、能量体积、有机密度体或教学技法视觉类。'],
    [/natural\.terrain-landscape/, /地形|山|峡谷|沙漠|雪|冰|洞穴|自然与环境|建筑|能量|火山|岩浆|地貌/, '地形自然章节通常应落在地形、洞穴、自然环境、冰雪/火山或大型场景类。'],
    [/material\.pbr-brdf/, /PBR|金属|材质|物体|光照|UI|教学|教程|技法|自然与环境|地形|洞穴|场景/, 'PBR/BRDF/路径追踪章节可以落在材质物体，也可以落在用来承载光照学习的洞穴、地形或完整场景。'],
    [/systems\.audio-interaction/, /音频|声音|音乐|交互|UI|游戏|抽象|宇宙|生物|自然与环境|水体|海面|图像后处理|水彩|风格化|教程|技法|机械|装置|显示设备|建筑|室内|房间/, '音频交互章节要确认声音是核心驱动、输入契约或数据载体，不只是元数据输入。'],
    [/composition\.large-scene-organization/, /场景|建筑|城市|自然|宇宙|角色|生物|人物|材质|物体|游戏|教学|风格化|水彩|素描/, '大型场景组织章节应有明确的场景/对象/系统组织价值。'],
  ];

  for (const [chapterPattern, visualPattern, detail] of expectations) {
    if (chapterPattern.test(chapter) && visual && !visualPattern.test(visual)) {
      return {
        code: 'learning-visual-hard-mismatch',
        severity: 'P2',
        title,
        detail: `${detail} 当前视觉主类：${visual}`,
      };
    }
  }

  return undefined;
}

function renderOverview(
  learningMap: LearningMap,
  taxonomy: LearningTaxonomy,
  records: AuditedRecord[],
  chapterCounts: Map<string, number>,
): string {
  const lines: string[] = [];
  lines.push('# 1000 个 Shader 学习分类总览');
  lines.push('');
  lines.push(`生成时间：${new Date().toISOString()}`);
  lines.push('');
  lines.push('这份文档是给人看的单文件学习分类一览。每个 shader 只出现一次，按“学习阶段 -> 学习章节 -> shader”组织；它比按热度排序的附录更适合检查分类是否合理。');
  lines.push('');
  lines.push(`- Shader 总数：${learningMap.total}`);
  lines.push(`- 已有学习分类：${records.length}`);
  lines.push(`- 已人工覆盖记录：${learningMap.reviewed_count}`);
  lines.push('- 主线分类：学习主分类');
  lines.push('- 辅助信息：视觉主类、技术标签数量、运行能力、分类疑点');
  lines.push('');
  lines.push('## 图例');
  lines.push('');
  lines.push('| 字段 | 含义 |');
  lines.push('|---|---|');
  lines.push('| 难度 | 1 入门，5 封顶复杂案例 |');
  lines.push('| 角色 | 教程、参考、核心、案例、进阶、封顶 |');
  lines.push('| 疑点 | 自动审计发现的分类复核点；没有疑点不代表最终完美，只代表没有命中当前规则 |');
  lines.push('');

  for (const stage of taxonomy.stages.sort((a, b) => a.order - b.order)) {
    const stageRecords = records.filter((record) => record.primary_stage === stage.id);
    lines.push(`## ${stage.order}. ${stage.title}（${stageRecords.length}）`);
    lines.push('');
    lines.push(stage.goal);
    lines.push('');

    for (const chapter of stage.chapters) {
      const chapterId = `${stage.id}.${chapter.id}`;
      const chapterRecords = records.filter((record) => record.primary_chapter === chapterId).sort((a, b) => a.sequence - b.sequence);
      lines.push(`### ${chapter.title}（${chapterRecords.length}）`);
      lines.push('');
      lines.push(chapter.goal);
      lines.push('');
      if ((chapterCounts.get(chapterId) ?? 0) > broadChapterThreshold) {
        lines.push(`> 分类审计提示：本章样本数超过 ${broadChapterThreshold}，后续需要继续按技术簇和学习梯度拆细。`);
        lines.push('');
      }
      lines.push('| 序号 | Shader | 中文副标题 | 难度/角色/优先级 | 视觉主类 | 技术标签 | 疑点 | 文档 |');
      lines.push('|---:|---|---|---|---|---:|---|---|');
      for (const record of chapterRecords) {
        lines.push(
          `| ${record.sequence} | ${escapeTable(record.name)} | ${escapeTable(record.zh_subtitle)} | ${record.difficulty}/${roleLabel[record.role] ?? record.role}/${record.priority} | ${escapeTable(shortCategory(record.visual_category))} | ${record.technique_paths.length} | ${escapeTable(issueSummary(record))} | [doc](../../${encodeMarkdownPath(record.document_path)}) |`,
        );
      }
      lines.push('');
    }
  }

  return `${lines.join('\n')}\n`;
}

function renderAuditReport(
  learningMap: LearningMap,
  taxonomy: LearningTaxonomy,
  records: AuditedRecord[],
  chapterCounts: Map<string, number>,
): string {
  const issueCounts = countIssues(records);
  const issueRecords = records.filter((record) => record.issues.length > 0).sort(compareAuditRecord);
  const runtimeBoundaryRecords = records.filter(isHighPriorityRuntimeBoundary).sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
  const p1 = issueRecords.filter((record) => record.issues.some((issue) => issue.severity === 'P1')).length;
  const p2 = issueRecords.filter((record) => record.issues.some((issue) => issue.severity === 'P2')).length;
  const p3 = issueRecords.filter((record) => record.issues.every((issue) => issue.severity === 'P3')).length;
  const lines: string[] = [];

  lines.push('# 1000 个 Shader 分类质量审计');
  lines.push('');
  lines.push(`生成时间：${new Date().toISOString()}`);
  lines.push('');
  lines.push('## 结论');
  lines.push('');
  lines.push('当前分类已经完成全库覆盖，但下一阶段重点不是继续追数量，而是把“学习主分类”打磨成可信教材骨架。每个 shader 后续都应该能回答三件事：它主要学什么、为什么不是相邻章节、和哪些同类案例对照阅读。');
  lines.push('');
  lines.push(`- 总数：${learningMap.total}`);
  lines.push(`- 学习分类记录：${records.length}`);
  lines.push(`- 当前命中审计疑点：${issueRecords.length}`);
  lines.push(`- 高优先级运行边界：${runtimeBoundaryRecords.length}（单独列出，不计入分类疑点）`);
  lines.push(`- P1：${p1}`);
  lines.push(`- P2：${p2}`);
  lines.push(`- P3：${p3}`);
  lines.push('');
  lines.push('## 当前最需要做的事');
  lines.push('');
  lines.push('1. 以“学习主分类”为唯一主线，视觉分类只作为浏览辅助，技术实现只作为多选标签。');
  lines.push('2. 先处理 P1/P2 疑点：低视觉置信度、角色/难度冲突、学习章节与视觉主体硬冲突。');
  lines.push('3. 对超过 45 条的章节补技术簇拆分和推荐顺序，避免“全塞进 SDF/折叠/后处理/模拟”这类大桶。');
  lines.push('4. 每次人工改分类都要补理由：为什么放这个章节、为什么不是相邻章节、适合谁先读。');
  lines.push('5. 每批改完重建 `learning:build`、`docs:learning-route`、`classification:audit`，再看总览文档是否更清楚。');
  lines.push('');
  lines.push('## 疑点类型统计');
  lines.push('');
  lines.push('| 疑点 | 数量 |');
  lines.push('|---|---:|');
  const issueEntries = Object.entries(issueCounts).sort((a, b) => b[1] - a[1]);
  if (issueEntries.length === 0) {
    lines.push('| 无 | 0 |');
  }
  for (const [code, count] of issueEntries) {
    lines.push(`| ${code} | ${count} |`);
  }
  lines.push('');
  lines.push('## 高优先级运行边界（不计入分类疑点）');
  lines.push('');
  lines.push('这些条目学习价值很高，但本地查看器只能视觉预览、需要交互、需要音频/volume/cubemap 或存在其他运行边界；它们不代表学习分类错误。');
  lines.push('');
  lines.push('| 序号 | Shader | 运行能力 | 当前学习章节 | 视觉主类 | 文档 |');
  lines.push('|---:|---|---|---|---|---|');
  for (const record of runtimeBoundaryRecords.slice(0, 120)) {
    lines.push(
      `| ${record.sequence} | ${escapeTable(record.name)} | ${escapeTable(record.preview_capability)} | ${escapeTable(record.primary_chapter_title)} | ${escapeTable(shortCategory(record.visual_category))} | [doc](../../${encodeMarkdownPath(record.document_path)}) |`,
    );
  }
  lines.push('');
  lines.push('## 章节宽度');
  lines.push('');
  lines.push('| 阶段 | 章节 | 数量 | 处理建议 |');
  lines.push('|---|---|---:|---|');
  for (const stage of taxonomy.stages.sort((a, b) => a.order - b.order)) {
    for (const chapter of stage.chapters) {
      const chapterId = `${stage.id}.${chapter.id}`;
      const count = chapterCounts.get(chapterId) ?? 0;
      const suggestion = count > broadChapterThreshold ? '需要按技术簇继续拆读法和代表案例。' : '数量可控，重点看疑点样本。';
      lines.push(`| ${escapeTable(stage.title)} | ${escapeTable(chapter.title)} | ${count} | ${suggestion} |`);
    }
  }
  lines.push('');
  lines.push('## 优先复核队列');
  lines.push('');
  lines.push('| 序号 | Shader | 当前学习章节 | 视觉主类 | 难度/角色/优先级 | 疑点 | 文档 |');
  lines.push('|---:|---|---|---|---|---|---|');
  for (const record of issueRecords.slice(0, 180)) {
    lines.push(
      `| ${record.sequence} | ${escapeTable(record.name)} | ${escapeTable(record.primary_chapter_title)} | ${escapeTable(shortCategory(record.visual_category))} | ${record.difficulty}/${roleLabel[record.role] ?? record.role}/${record.priority} | ${escapeTable(issueSummary(record, 3))} | [doc](../../${encodeMarkdownPath(record.document_path)}) |`,
    );
  }
  lines.push('');
  lines.push('## 执行规则');
  lines.push('');
  lines.push('- P1/P2 疑点优先读深读文档和源码摘要，再决定是否改 `learning-overrides.json`。');
  lines.push('- 如果是视觉分类错，改 `scripts/build-taxonomy.ts` 的强信号/负面规则，重建 `taxonomy:build`。');
  lines.push('- 如果是学习主分类错，改 `curation/02-知识系统/learning-overrides.json`，重建 `learning:build`。');
  lines.push('- 如果只是章节太宽，不一定改主分类，优先在深度教学手册和技术簇里补“同类合并阅读”。');
  lines.push('- 如果高优先级样本本地不可完整预览，在运行边界列表中保留说明；只有分类、理由或视觉主类不可信时才进入分类疑点。');
  lines.push('');

  return `${lines.join('\n')}\n`;
}

function compareAuditRecord(a: AuditedRecord, b: AuditedRecord): number {
  const score = (record: AuditedRecord): number =>
    record.issues.reduce((total, issue) => total + (issue.severity === 'P1' ? 100 : issue.severity === 'P2' ? 30 : 5), 0) +
    record.priority / 10 +
    record.difficulty;
  return score(b) - score(a) || a.sequence - b.sequence;
}

function countIssues(records: AuditedRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const record of records) {
    for (const issue of record.issues) {
      counts[issue.code] = (counts[issue.code] ?? 0) + 1;
    }
  }
  return counts;
}

function isHighPriorityRuntimeBoundary(record: Pick<AuditedRecord, 'priority' | 'preview_capability'>): boolean {
  return Boolean(record.priority >= 90 && record.preview_capability && record.preview_capability !== 'complete');
}

function countBy<T>(items: T[], keyFn: (item: T) => string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = keyFn(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return counts;
}

function issueSummary(record: AuditedRecord, limit = 2): string {
  if (record.issues.length === 0) return '';
  return record.issues
    .slice(0, limit)
    .map((issue) => `${issue.severity}:${issue.title}`)
    .join('；');
}

function shortCategory(value?: string): string {
  if (!value) return '';
  return value.replace(/^主分类\//, '').replace(/^技术实现\//, '');
}

function escapeTable(value: unknown): string {
  return String(value ?? '')
    .replace(/\r?\n/g, ' ')
    .replace(/\|/g, '\\|')
    .trim();
}

function encodeMarkdownPath(path: string): string {
  return path.split('/').map(encodeURIComponent).join('/');
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

async function readOptionalJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return await readJson<T>(path);
  } catch {
    return fallback;
  }
}

async function writeText(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, 'utf8');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
