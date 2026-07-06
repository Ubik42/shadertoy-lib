import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

interface ShaderLearningTaxonomyRecord {
  id: string;
  sequence: number;
  name: string;
  zh_subtitle?: string;
  primary_learning_label_path: string;
  manual_override: boolean;
}

interface ShaderLearningTaxonomyFile {
  schema_version: 1;
  generated_at: string;
  total: number;
  records: ShaderLearningTaxonomyRecord[];
}

const repoRoot = resolve(process.cwd());
const learningTaxonomyFile = resolve(repoRoot, 'curation/knowledge/generated/shader-learning-taxonomy.json');
const obsidianFile = 'D:/Obsidian/3D/TA/渲染TA/ShaderToy.md';
const startMarker = '<!-- shadertoy-manual-learning-tags:start -->';
const endMarker = '<!-- shadertoy-manual-learning-tags:end -->';

function cleanLineText(value: string): string {
  return value
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/[|]/g, '_')
    .trim();
}

function tagSegment(value: string): string {
  return value
    .trim()
    .replace(/\s*\/\s*/g, '_')
    .replace(/\s+/g, '')
    .replace(/[＃#\[\]|^]/g, '');
}

function learningTag(labelPath: string): string {
  const parts = labelPath
    .replace(/\s*>\s*/g, '/')
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts[0] === '学习主题') parts[0] = '学习路径';
  return `#shader/${parts.map(tagSegment).filter(Boolean).join('/')}`;
}

function renderLearningBlock(records: ShaderLearningTaxonomyRecord[], generatedAt: string): string {
  const lines = [
    '## ShaderToy 手动学习路径分类',
    '',
    `当前学习分类同步到第${records.length}条`,
    '',
    `生成来源：\`curation/knowledge/generated/shader-learning-taxonomy.json\`，生成时间：${generatedAt}`,
    '',
    startMarker,
    ...records
      .slice()
      .sort((a, b) => a.sequence - b.sequence)
      .map((record) => {
        const title = cleanLineText(record.zh_subtitle || record.name);
        const note = record.manual_override ? '人工覆盖' : '';
        return `${record.sequence}. ${title} ${learningTag(record.primary_learning_label_path)} 备注：${note}`;
      }),
    endMarker,
  ];

  return lines.join('\n');
}

function replaceOrAppendBlock(content: string, block: string): string {
  const startIndex = content.indexOf(startMarker);
  const endIndex = content.indexOf(endMarker);
  if (startIndex >= 0 && endIndex > startIndex) {
    const headingStart = content.lastIndexOf('## ShaderToy 手动学习路径分类', startIndex);
    const replaceStart = headingStart >= 0 ? headingStart : startIndex;
    return `${content.slice(0, replaceStart).trimEnd()}\n\n${block}\n${content.slice(endIndex + endMarker.length).trimStart()}`;
  }

  const visualEnd = '<!-- shadertoy-manual-visual-tags:end -->';
  const visualEndIndex = content.indexOf(visualEnd);
  if (visualEndIndex >= 0) {
    const insertAt = visualEndIndex + visualEnd.length;
    return `${content.slice(0, insertAt).trimEnd()}\n\n${block}\n${content.slice(insertAt).trimStart()}`;
  }

  return `${content.trimEnd()}\n\n${block}\n`;
}

async function main(): Promise<void> {
  const [taxonomyContent, obsidianContent] = await Promise.all([
    readFile(learningTaxonomyFile, 'utf8'),
    readFile(obsidianFile, 'utf8'),
  ]);
  const taxonomy = JSON.parse(taxonomyContent) as ShaderLearningTaxonomyFile;
  const block = renderLearningBlock(taxonomy.records, taxonomy.generated_at);
  const nextContent = replaceOrAppendBlock(obsidianContent, block);
  await writeFile(obsidianFile, nextContent, 'utf8');
  console.log(`[obsidian:learning-taxonomy] synced ${taxonomy.records.length} records to ${obsidianFile}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
