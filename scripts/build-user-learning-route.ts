import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { relative, resolve } from 'node:path';

interface TaxonomyChapter {
  id: string;
  title: string;
  goal: string;
  concepts: string[];
  practice: string[];
}

interface TaxonomyStage {
  id: string;
  order: number;
  title: string;
  goal: string;
  chapters: TaxonomyChapter[];
}

interface LearningTaxonomy {
  stages: TaxonomyStage[];
}

type LearningRole = 'tutorial' | 'reference' | 'core' | 'case-study' | 'advanced' | 'capstone';

interface LearningRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle: string;
  author: string;
  source_url: string;
  document_path: string;
  likes: number | null;
  primary_chapter: string;
  primary_chapter_title: string;
  primary_stage: string;
  primary_stage_title: string;
  secondary_chapter_titles: string[];
  difficulty: number;
  role: LearningRole;
  priority: number;
  why_learn: string;
  key_takeaways: string[];
  prerequisites: string[];
  practice_prompts: string[];
  preview_capability?: string;
  preview_capability_label?: string;
  review_status: string;
}

interface LearningMapFile {
  generated_at: string;
  total: number;
  records: LearningRecord[];
}

const repoRoot = resolve(process.cwd());
const taxonomyPath = resolve(repoRoot, 'curation/knowledge/learning-taxonomy-v1.json');
const learningMapPath = resolve(repoRoot, 'curation/knowledge/generated/shader-learning-map.json');
const outRoot = resolve(repoRoot, 'docs/user-reading');
const outIndexPath = resolve(outRoot, 'shader-learning-route-1000.md');
const outStageDir = resolve(outRoot, 'shader-learning-route-1000');

const roleLabels: Record<LearningRole, string> = {
  tutorial: '入门教程',
  reference: '参考词典',
  core: '核心样本',
  'case-study': '案例拆解',
  advanced: '进阶案例',
  capstone: '综合作品',
};

const roleOrder: Record<LearningRole, number> = {
  tutorial: 0,
  core: 1,
  reference: 2,
  'case-study': 3,
  advanced: 4,
  capstone: 5,
};

const stageFileNames: Record<string, string> = {
  foundation: '01-foundation.md',
  geometry: '02-geometry.md',
  material: '03-material.md',
  natural: '04-natural.md',
  systems: '05-systems.md',
  composition: '06-composition.md',
};

function mdPath(fromFile: string, targetPath: string): string {
  return relative(resolve(fromFile, '..'), resolve(repoRoot, targetPath)).replace(/\\/g, '/');
}

function escapeCell(value: string): string {
  return value.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
}

function shortText(value: string, maxLength = 96): string {
  const compact = value.replace(/\s+/g, ' ').trim();
  if (compact.length <= maxLength) return compact;
  return `${compact.slice(0, maxLength - 1)}…`;
}

function shaderLink(record: LearningRecord, fromFile: string): string {
  const deepPath = mdPath(fromFile, record.document_path);
  return `[#${record.sequence} ${escapeCell(record.name)}](${deepPath})`;
}

function sortForLearning(a: LearningRecord, b: LearningRecord): number {
  return (
    a.difficulty - b.difficulty ||
    roleOrder[a.role] - roleOrder[b.role] ||
    b.priority - a.priority ||
    a.sequence - b.sequence
  );
}

function formatShaderRow(record: LearningRecord, fromFile: string): string {
  const shader = shaderLink(record, fromFile);
  const source = `[原站](${record.source_url})`;
  const subtitle = escapeCell(record.zh_subtitle || '');
  const why = escapeCell(shortText(record.why_learn));
  const takeaways = escapeCell(shortText(record.key_takeaways.slice(0, 2).join('；'), 72));
  const preview = escapeCell(record.preview_capability_label || previewLabel(record.preview_capability));
  return `| ${record.sequence} | ${shader}<br>${subtitle} | ${record.difficulty} | ${roleLabels[record.role]} | ${why} | ${takeaways} | ${preview} | ${source} |`;
}

function previewLabel(capability?: string): string {
  if (capability === 'complete') return '完整可预览';
  if (capability === 'visual-only') return '视觉可读';
  if (capability === 'unsupported') return '需补支持';
  if (capability === 'missing-media') return '缺媒体';
  return capability || '';
}

function chapterId(stageId: string, chapterIdValue: string): string {
  return `${stageId}.${chapterIdValue}`;
}

function buildStageDocument(
  stage: TaxonomyStage,
  records: LearningRecord[],
  outPath: string,
  indexPath: string,
): string {
  const lines: string[] = [];
  lines.push(`# ${stage.title}`);
  lines.push('');
  lines.push(`[返回 1000 个 shader 分类学习路线](${mdPath(outPath, indexPath)})`);
  lines.push('');
  lines.push(`阶段目标：${stage.goal}`);
  lines.push('');
  lines.push('## 怎么读这一阶段');
  lines.push('');
  lines.push('先读每章的“优先阅读”，建立技术骨架；再按完整列表横向比较同类案例。完整列表不是要求逐条背完，而是让你知道同类 shader 分布在哪里、哪些适合入门、哪些适合进阶或做综合参考。');
  lines.push('');

  for (const chapter of stage.chapters) {
    const fullChapterId = chapterId(stage.id, chapter.id);
    const chapterRecords = records
      .filter((record) => record.primary_chapter === fullChapterId)
      .sort(sortForLearning);
    const firstReads = chapterRecords
      .filter((record) => record.role === 'tutorial' || record.role === 'core' || record.role === 'reference')
      .slice(0, 10);
    const fallbackFirstReads = firstReads.length > 0 ? firstReads : chapterRecords.slice(0, 10);

    lines.push(`## ${chapter.title}（${chapterRecords.length}）`);
    lines.push('');
    lines.push(`学什么：${chapter.goal}`);
    lines.push('');
    lines.push(`核心概念：${chapter.concepts.join('、')}`);
    lines.push('');
    lines.push(`练习方向：${chapter.practice.join('；')}`);
    lines.push('');
    lines.push('### 优先阅读');
    lines.push('');
    if (fallbackFirstReads.length === 0) {
      lines.push('这一章当前没有主归类 shader。');
      lines.push('');
    } else {
      for (const record of fallbackFirstReads) {
        const deepPath = mdPath(outPath, record.document_path);
        lines.push(
          `- [#${record.sequence} ${record.name}](${deepPath})：${record.zh_subtitle}。${shortText(record.why_learn, 120)}`,
        );
      }
      lines.push('');
    }

    lines.push('<details>');
    lines.push(`<summary>完整列表：${chapterRecords.length} 个 shader</summary>`);
    lines.push('');
    lines.push('| # | Shader | 难度 | 定位 | 为什么学 | 关键收获 | 预览 | 链接 |');
    lines.push('|---:|---|---:|---|---|---|---|---|');
    for (const record of chapterRecords) {
      lines.push(formatShaderRow(record, outPath));
    }
    lines.push('');
    lines.push('</details>');
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

function buildIndexDocument(
  taxonomy: LearningTaxonomy,
  learningMap: LearningMapFile,
  stageCounts: Map<string, number>,
): string {
  const lines: string[] = [];
  lines.push('# 1000 个 Shader 分类学习路线');
  lines.push('');
  lines.push(`数据来源：已整理的 ${learningMap.total} 个 Shadertoy 深读条目与学习地图。`);
  lines.push('');
  lines.push('这份路线不是让你挨个打开 1000 个文件，而是先按学习目标建立路线：零基础、程序几何、材质、自然现象、状态系统、完整作品。每个阶段文档里都有“优先阅读”和“完整列表”，完整列表负责把 1000 个 shader 放进可查的学习位置。');
  lines.push('');
  lines.push('## 先按这个顺序看');
  lines.push('');
  lines.push('1. 先读 [GLSL 零基础前置课](../../curation/knowledge/teaching-manual/00-glsl-primer/README.md)，理解每个像素如何独立算颜色。');
  lines.push('2. 再读本路线的 6 个阶段，先看每章“优先阅读”。');
  lines.push('3. 遇到感兴趣的 shader，再点进它的深读文档，看做法拆解、源码理解、亮点和边界。');
  lines.push('4. 需要按专题深入时，再看 [技术簇规范](../../curation/knowledge/teaching-manual/technical-clusters/README.md)。');
  lines.push('');
  lines.push('## 阶段入口');
  lines.push('');
  lines.push('| 顺序 | 阶段 | 数量 | 先学什么 |');
  lines.push('|---:|---|---:|---|');
  for (const stage of taxonomy.stages.sort((a, b) => a.order - b.order)) {
    const stageFile = stageFileNames[stage.id];
    const count = stageCounts.get(stage.id) || 0;
    lines.push(`| ${stage.order} | [${stage.title}](shader-learning-route-1000/${stageFile}) | ${count} | ${escapeCell(stage.goal)} |`);
  }
  lines.push('');
  lines.push('## 章节总览');
  lines.push('');
  lines.push('| 阶段 | 章节 | 数量 | 学习目标 |');
  lines.push('|---|---|---:|---|');
  for (const stage of taxonomy.stages.sort((a, b) => a.order - b.order)) {
    for (const chapter of stage.chapters) {
      const fullChapterId = chapterId(stage.id, chapter.id);
      const count = learningMap.records.filter((record) => record.primary_chapter === fullChapterId).length;
      lines.push(`| ${escapeCell(stage.title)} | ${escapeCell(chapter.title)} | ${count} | ${escapeCell(chapter.goal)} |`);
    }
  }
  lines.push('');
  lines.push('## 当前版本的边界');
  lines.push('');
  lines.push('- 这是第一版总路线，已经覆盖 1000 个 shader，但仍有一部分条目的主归类来自现有学习地图和深读摘要，后续会继续人工复核。');
  lines.push('- 每个 shader 只放一个主学习位置，辅助技术会在深读文档、技术簇和前端标签里继续展开。');
  lines.push('- 这份文档解决“我从哪里开始读、同类案例在哪里”的问题；单个 shader 的细节仍以深读文档为准。');
  lines.push('');
  return `${lines.join('\n')}\n`;
}

async function main(): Promise<void> {
  const taxonomy = JSON.parse(await readFile(taxonomyPath, 'utf8')) as LearningTaxonomy;
  const learningMap = JSON.parse(await readFile(learningMapPath, 'utf8')) as LearningMapFile;
  const stageCounts = new Map<string, number>();
  for (const record of learningMap.records) {
    stageCounts.set(record.primary_stage, (stageCounts.get(record.primary_stage) || 0) + 1);
  }

  await mkdir(outStageDir, { recursive: true });
  await writeFile(outIndexPath, buildIndexDocument(taxonomy, learningMap, stageCounts), 'utf8');

  for (const stage of taxonomy.stages) {
    const stageFile = stageFileNames[stage.id] || `${stage.order}-${stage.id}.md`;
    const outPath = resolve(outStageDir, stageFile);
    const stageRecords = learningMap.records.filter((record) => record.primary_stage === stage.id);
    await writeFile(outPath, buildStageDocument(stage, stageRecords, outPath, outIndexPath), 'utf8');
  }

  console.log(`Wrote ${outIndexPath}`);
  console.log(`Wrote ${taxonomy.stages.length} stage route documents under ${outStageDir}`);
}

await main();
