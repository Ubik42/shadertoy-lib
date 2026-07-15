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
  primary_mechanism: string;
  primary_mechanism_title: string;
  primary_mechanism_order: number;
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
const taxonomyPath = join(repoRoot, 'curation', '02-知识系统', 'learning-taxonomy-v1.json');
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
    `这是唯一的全量学习树：${learningMap.total} 个 Shader 每个只放入一个主学习章节，按学习前置关系从基础语言走到完整作品。`,
    `章节内再按主代码机制分组，机制回答“画面如何被计算”，叶子按难度、学习定位、优先级和原始热度生成独立学习顺序。当前地图记录覆盖：${learningMap.reviewed_count}/${learningMap.total}。`,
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

      const mechanismGroups = new Map<string, LearningRecord[]>();
      for (const record of records) {
        const group = mechanismGroups.get(record.primary_mechanism) ?? [];
        group.push(record);
        mechanismGroups.set(record.primary_mechanism, group);
      }
      const orderedMechanisms = [...mechanismGroups.values()]
        .sort((a, b) => a[0].primary_mechanism_order - b[0].primary_mechanism_order || a[0].learning_order - b[0].learning_order);

      for (const [mechanismIndex, mechanismRecords] of orderedMechanisms.entries()) {
        const mechanismTitle = mechanismRecords[0].primary_mechanism_title;
        lines.push(`#### ${stage.order}.${stage.chapters.indexOf(chapter) + 1}.${mechanismIndex + 1} ${mechanismTitle}（${mechanismRecords.length}）`, '');
        for (const record of mechanismRecords) {
          const title = escapeMarkdown(record.name);
          const subtitle = escapeMarkdown(record.zh_subtitle);
          lines.push(`- [\`${record.id}\` ${title}](${reportLink(record)})：${subtitle}。学习序 ${record.learning_order}，难度 ${record.difficulty}，${roleLabel[record.role]}`);
        }
        lines.push('');
      }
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
