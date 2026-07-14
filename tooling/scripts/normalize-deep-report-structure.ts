import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

interface TopLevelSection {
  heading: string;
  content: string;
}

interface TitledSubsection {
  heading: string;
  content: string;
  index: number;
}

const repoRoot = process.cwd();
const deepDir = resolve(repoRoot, 'curation/01-深读源文档/逐篇分析');
const onlyId = process.argv.find((arg) => arg.startsWith('--id='))?.slice('--id='.length);

const teachingHeadings = new Set([
  '学习地图定位',
  '教学拆解',
  '教学拆解建议',
  '后续教学拆解',
  '学习拆解与改写',
  '学习拆解与前端展示补充',
]);

function trimBlock(value: string): string {
  return value.replace(/\r/g, '').replace(/^\s*\n|\n\s*$/g, '');
}

function parseTopLevelSections(markdown: string): { preamble: string; sections: TopLevelSection[] } {
  const preamble: string[] = [];
  const sections: TopLevelSection[] = [];
  let current: TopLevelSection | undefined;

  for (const line of markdown.replace(/\r/g, '').split('\n')) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = { heading: heading[1].trim(), content: '' };
      sections.push(current);
      continue;
    }

    if (current) {
      current.content += `${line}\n`;
    } else {
      preamble.push(line);
    }
  }

  return {
    preamble: trimBlock(preamble.join('\n')),
    sections: sections.map((section) => ({ ...section, content: trimBlock(section.content) })),
  };
}

function sectionContent(sections: TopLevelSection[], ...headings: string[]): string {
  for (const heading of headings) {
    const section = sections.find((item) => item.heading === heading);
    if (section?.content) return section.content;
  }
  return '';
}

function renderTitledSubsection(heading: string, content: string): string {
  return content ? `### ${heading}\n\n${content}` : '';
}

function normalizeTeachingHeading(heading: string): string {
  return heading === '学习地图定位' ? '学习拆解与改写' : heading;
}

function reorderOtherSubsections(content: string): string {
  const preamble: string[] = [];
  const subsections: TitledSubsection[] = [];
  let current: TitledSubsection | undefined;

  for (const line of content.split('\n')) {
    const heading = /^###\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = { heading: heading[1].trim(), content: '', index: subsections.length };
      subsections.push(current);
      continue;
    }
    if (current) current.content += `${line}\n`;
    else preamble.push(line);
  }

  if (subsections.length === 0) return content;
  const priority = (heading: string): number => heading === '可复用技巧' ? 0 : heading === '局限' ? 1 : 2;
  const ordered = [...subsections].sort((a, b) => priority(a.heading) - priority(b.heading) || a.index - b.index);
  return [
    trimBlock(preamble.join('\n')),
    ...ordered.map((section) => renderTitledSubsection(section.heading, trimBlock(section.content))),
  ].filter(Boolean).join('\n\n');
}

function normalize(markdown: string): string {
  const { preamble, sections } = parseTopLevelSections(markdown);
  const isCanonical = sections.some((section) => section.heading === '代码理解与教学拆解');
  const intro = sectionContent(sections, '简介', '重写简介');
  const visual = sectionContent(sections, '视觉理解', '视觉判断');
  const codeAndTeaching = isCanonical
    ? sectionContent(sections, '代码理解与教学拆解')
    : [
      renderTitledSubsection('整体流程伪代码', '> 需要阅读本地 GLSL 后，按最终伪代码规范人工补写。'),
      renderTitledSubsection('逻辑梳理', sectionContent(sections, '代码理解')),
      renderTitledSubsection('关键算法', '> 待伪代码编号确定后，按相同编号人工补写。'),
      renderTitledSubsection('难点效果怎样形成', '> 需要结合源码和视觉结果人工补写。'),
    ].filter(Boolean).join('\n\n');

  const otherInformation = isCanonical
    ? reorderOtherSubsections(sectionContent(sections, '其他信息'))
    : [
      ...sections.filter((section) => ['可复用技巧', '局限'].includes(section.heading)),
      ...sections.filter((section) => ![
        '简介',
        '重写简介',
        '视觉理解',
        '视觉判断',
        '代码理解',
        '代码理解与教学拆解',
        '其他信息',
        '可复用技巧',
        '局限',
      ].includes(section.heading) && !teachingHeadings.has(section.heading)),
      ...sections.filter((section) => teachingHeadings.has(section.heading)),
    ]
      .map((section) => renderTitledSubsection(normalizeTeachingHeading(section.heading), section.content))
      .filter(Boolean)
      .join('\n\n');

  return [
    preamble,
    '## 简介',
    intro,
    '## 视觉理解',
    visual,
    '## 代码理解与教学拆解',
    codeAndTeaching,
    '## 其他信息',
    otherInformation,
    '',
  ].join('\n\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

async function main(): Promise<void> {
  const files = (await readdir(deepDir))
    .filter((file) => file.endsWith('.md'))
    .filter((file) => !onlyId || file.startsWith(`${onlyId}-`))
    .sort((a, b) => a.localeCompare(b));

  let changed = 0;
  for (const file of files) {
    const target = join(deepDir, file);
    const original = await readFile(target, 'utf8');
    const next = normalize(original);
    if (next === original.replace(/\r/g, '')) continue;
    await writeFile(target, next, 'utf8');
    changed += 1;
  }

  console.log(`[curation:normalize-reports] ${changed}/${files.length} reports normalized${onlyId ? ` for ${onlyId}` : ''}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
