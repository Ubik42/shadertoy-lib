import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

type LearningRole = 'tutorial' | 'reference' | 'core' | 'case-study' | 'advanced' | 'capstone';

interface LearningRecord {
  id: string;
  name: string;
  zh_subtitle: string;
  document_path: string;
  primary_chapter: string;
  difficulty: number;
  role: LearningRole;
  priority: number;
  sequence: number;
  learning_order: number;
  complexity?: { lesson_level: number; score: number };
}

interface LearningMap {
  generated_at: string;
  total: number;
  reviewed_count: number;
  records: LearningRecord[];
}

interface TaxonomyChapter {
  id: string;
  title: string;
  goal: string;
  prerequisites?: string[];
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

const repoRoot = resolve(import.meta.dirname, '..', '..');
const taxonomyPath = join(repoRoot, 'curation', '02-知识系统', 'learning-path-taxonomy-v2.json');
const learningMapPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-learning-map.json');
const outputPath = join(repoRoot, 'curation', '02-知识系统', '1000个Shader学习地图与分类树.md');

const roleLabel: Record<LearningRole, string> = {
  tutorial: '教程',
  reference: '参考',
  core: '核心',
  'case-study': '案例',
  advanced: '进阶',
  capstone: '封顶',
};

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

function reportLink(record: LearningRecord): string {
  return `../${record.document_path.replace(/^curation\//, '')}`;
}

function escapeMarkdown(value: string): string {
  return value.replace(/\r?\n/g, ' ').replace(/\|/g, '/').trim();
}

function sortChapter(records: LearningRecord[]): LearningRecord[] {
  return [...records].sort((a, b) => a.learning_order - b.learning_order || a.sequence - b.sequence);
}

function renderTree(taxonomy: LearningTaxonomy, learningMap: LearningMap): string {
  const recordsByChapter = new Map<string, LearningRecord[]>();
  const chapterTitleByPath = new Map<string, string>();
  for (const stage of taxonomy.stages) {
    for (const chapter of stage.chapters) chapterTitleByPath.set(`${stage.id}.${chapter.id}`, chapter.title);
  }
  for (const record of learningMap.records) {
    const records = recordsByChapter.get(record.primary_chapter) ?? [];
    records.push(record);
    recordsByChapter.set(record.primary_chapter, records);
  }

  const lines = [
    '# 1000 个 Shader 学习地图与分类树',
    '',
    `生成时间：${learningMap.generated_at}`,
    '',
    `这是唯一的全量技术学习树：${learningMap.total} 个 Shader 每个只放入一个主学习章节，阶段和章节按技术前置从片元基础排到完整作品。`,
    `主分类来自 GLSL 源码与深读报告中的主导算法；章节内按技术复杂度、Pass 管线和逐篇复核难度从浅入深排序。当前地图记录覆盖：${learningMap.reviewed_count}/${learningMap.total}。`,
    '',
    '## 阅读顺序',
    '',
    ...taxonomy.stages.map((stage) => `- 第 ${stage.order} 阶段：${stage.title}`),
    '',
    '## 完整分类树',
    '',
  ];

  for (const stage of taxonomy.stages) {
    const stageRecords = learningMap.records.filter((record) => record.primary_chapter.startsWith(`${stage.id}.`));
    lines.push(`## 第 ${stage.order} 阶段：${stage.title}（${stageRecords.length}）`, '', stage.goal, '');

    for (const chapter of stage.chapters) {
      const chapterPath = `${stage.id}.${chapter.id}`;
      const records = sortChapter(recordsByChapter.get(chapterPath) ?? []);
      lines.push(`### ${stage.order}.${stage.chapters.indexOf(chapter) + 1} ${chapter.title}（${records.length}）`, '', chapter.goal, '');
      const prerequisiteTitles = (chapter.prerequisites ?? []).map((path) => chapterTitleByPath.get(path) ?? path);
      if (prerequisiteTitles.length > 0) lines.push(`前置：${prerequisiteTitles.join(' -> ')}`, '');
      for (const record of records) {
        const title = escapeMarkdown(record.name);
        const subtitle = escapeMarkdown(record.zh_subtitle);
        const lessonLevel = record.complexity?.lesson_level ?? record.difficulty;
        lines.push(`- [\`${record.id}\` ${title}](${reportLink(record)})：${subtitle}。学习序 ${record.learning_order}，L${lessonLevel}，${roleLabel[record.role]}`);
      }
      lines.push('');
    }
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

async function main(): Promise<void> {
  const [taxonomy, learningMap] = await Promise.all([
    readJson<LearningTaxonomy>(taxonomyPath),
    readJson<LearningMap>(learningMapPath),
  ]);
  const content = renderTree(taxonomy, learningMap);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, content, 'utf8');
  console.log(`[learning:tree] wrote ${outputPath} (${learningMap.total} shaders)`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
