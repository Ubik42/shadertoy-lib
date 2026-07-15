import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, relative, resolve } from 'node:path';

type Severity = 'error' | 'warning';

interface Diagnostic {
  severity: Severity;
  message: string;
}

interface ReportResult {
  path: string;
  diagnostics: Diagnostic[];
  pseudocodeLines: number;
  markerCount: number;
  logicSteps: number;
}

const repoRoot = process.cwd();
const reportsRoot = resolve(repoRoot, 'curation/01-深读源文档/逐篇分析');
const fixedHeadings = ['整体流程伪代码', '逻辑梳理', '关键算法', '难点效果怎样形成'];
const placeholderPattern = /待补|待伪代码|需要阅读本地\s+GLSL|人工补写|待读取源码/i;
const ablationPattern = /删掉|删除|删去|去掉|关闭|移除|拿掉|替换|只保留|禁用|设为\s*0/i;
const vagueFunctionPattern = /^f(?:处理|计算|变换|渲染|获取数据|计算颜色|执行模拟)$/;
const atomicFunctionPattern = /\bf(?:取绝对值|正弦|余弦|取模|归一化|钳制|最小值|最大值|点积|长度|平方根|幂)\s*\(/;
const requireV2 = process.argv.slice(2).includes('--v2');

function usage(): never {
  console.error(
    'Usage: npm --prefix tooling run curation:validate-teaching -- [--v2] <report.md...>\n' +
      '       npm --prefix tooling run curation:validate-teaching -- [--v2] --all',
  );
  process.exit(2);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function occurrences(text: string, pattern: RegExp): number {
  return [...text.matchAll(pattern)].length;
}

function extractSection(text: string, level: number, heading: string): string | undefined {
  const hashes = '#'.repeat(level);
  const headingPattern = new RegExp(`^${hashes} ${escapeRegExp(heading)}\\r?$`, 'm');
  const match = headingPattern.exec(text);
  if (!match) return undefined;

  const contentStart = match.index + match[0].length;
  const nextHeading = new RegExp(`^#{1,${level}} \\S.*$`, 'm');
  const rest = text.slice(contentStart);
  const next = nextHeading.exec(rest);
  return rest.slice(0, next?.index ?? rest.length).trim();
}

function numbersFrom(text: string, pattern: RegExp): number[] {
  return [...text.matchAll(pattern)].map((match) => Number(match[1]));
}

function isSequential(numbers: number[]): boolean {
  return numbers.every((value, index) => value === index + 1);
}

function normalizePublicLogicName(value: string): string {
  const withoutNote = value.split(/[（(]/, 1)[0] ?? value;
  return withoutNote
    .replace(/\.md$/i, '')
    .replace(/[\s·・_\-—–，,、：:；;。.!！?？/\\]/g, '')
    .toLowerCase();
}

function decodeLink(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function resolveReportPaths(args: string[]): string[] {
  if (args.length === 0 || args.includes('--help') || args.includes('-h')) usage();

  if (args.includes('--all')) {
    return readdirSync(reportsRoot, { withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
      .map((entry) => resolve(reportsRoot, entry.name))
      .sort((a, b) => a.localeCompare(b));
  }

  return [...new Set(args.filter((arg) => !arg.startsWith('--')).map((arg) => resolve(repoRoot, arg)))];
}

function validatePath(path: string): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const relativeToReports = relative(reportsRoot, path);
  if (relativeToReports.startsWith('..') || resolve(reportsRoot, relativeToReports) !== path) {
    diagnostics.push({ severity: 'error', message: 'path is outside the deep-report directory' });
  }
  if (!existsSync(path)) diagnostics.push({ severity: 'error', message: 'report file does not exist' });
  if (!path.endsWith('.md')) diagnostics.push({ severity: 'error', message: 'report path must end with .md' });
  return diagnostics;
}

function validateReport(path: string): ReportResult {
  const diagnostics = validatePath(path);
  if (diagnostics.some((item) => item.severity === 'error')) {
    return { path, diagnostics, pseudocodeLines: 0, markerCount: 0, logicSteps: 0 };
  }

  const text = readFileSync(path, 'utf8');
  const localFolder = /^local_folder:\s*(.+)\s*$/m.exec(text)?.[1]?.trim();
  if (!localFolder) {
    diagnostics.push({ severity: 'error', message: 'missing YAML local_folder' });
  } else if (!existsSync(resolve(repoRoot, localFolder))) {
    diagnostics.push({ severity: 'error', message: `local_folder does not exist: ${localFolder}` });
  }

  const teachingHeadingCount = occurrences(text, /^## 代码理解与教学拆解\r?$/gm);
  if (teachingHeadingCount !== 1) {
    diagnostics.push({
      severity: 'error',
      message: `expected one teaching section, found ${teachingHeadingCount}`,
    });
  }

  const teaching = extractSection(text, 2, '代码理解与教学拆解') ?? '';
  const headingPositions = fixedHeadings.map((heading) => ({
    heading,
    count: occurrences(teaching, new RegExp(`^### ${escapeRegExp(heading)}\\r?$`, 'gm')),
    index: teaching.search(new RegExp(`^### ${escapeRegExp(heading)}\\r?$`, 'm')),
  }));

  for (const item of headingPositions) {
    if (item.count !== 1) {
      diagnostics.push({
        severity: 'error',
        message: `expected one "### ${item.heading}", found ${item.count}`,
      });
    }
  }
  const existingPositions = headingPositions.filter((item) => item.index >= 0).map((item) => item.index);
  if (existingPositions.some((value, index) => index > 0 && value <= existingPositions[index - 1])) {
    diagnostics.push({ severity: 'error', message: 'teaching subsections are out of order' });
  }
  if (/^### 当前代码阅读\r?$/m.test(teaching)) {
    diagnostics.push({ severity: 'error', message: 'legacy "当前代码阅读" remains in the teaching section' });
  }
  if (placeholderPattern.test(teaching)) {
    diagnostics.push({ severity: 'error', message: 'teaching section still contains placeholder text' });
  }

  const pseudocode = extractSection(teaching, 3, '整体流程伪代码') ?? '';
  const logic = extractSection(teaching, 3, '逻辑梳理') ?? '';
  const algorithms = extractSection(teaching, 3, '关键算法') ?? '';
  const difficultEffect = extractSection(teaching, 3, '难点效果怎样形成') ?? '';
  const fence = /```[^\r\n]*\r?\n([\s\S]*?)```/.exec(pseudocode)?.[1] ?? '';
  if (!fence) diagnostics.push({ severity: 'error', message: 'missing fenced pseudocode block' });

  const pseudocodeLines = fence.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
  const markers = numbersFrom(fence, /\[(\d+)\]/g);
  const algorithmNumbers = numbersFrom(algorithms, /^\*\*(\d+)\./gm);
  if (markers.length === 0) diagnostics.push({ severity: 'error', message: 'pseudocode has no [n] markers' });
  if (!isSequential(markers)) {
    diagnostics.push({ severity: 'error', message: `pseudocode markers are not sequential: ${markers.join(', ')}` });
  }
  if (!isSequential(algorithmNumbers)) {
    diagnostics.push({
      severity: 'error',
      message: `key-algorithm numbers are not sequential: ${algorithmNumbers.join(', ')}`,
    });
  }
  if (markers.join(',') !== algorithmNumbers.join(',')) {
    diagnostics.push({
      severity: 'error',
      message: `marker/algorithm mismatch: [${markers.join(', ')}] vs [${algorithmNumbers.join(', ')}]`,
    });
  }

  const logicNumbers = numbersFrom(logic, /^(\d+)\.\s+/gm);
  if (logicNumbers.length < 5 || logicNumbers.length > 9) {
    diagnostics.push({ severity: 'error', message: `logic outline must have 5-9 steps, found ${logicNumbers.length}` });
  }
  if (!isSequential(logicNumbers)) {
    diagnostics.push({ severity: 'error', message: `logic steps are not sequential: ${logicNumbers.join(', ')}` });
  }
  if (!ablationPattern.test(difficultEffect)) {
    diagnostics.push({ severity: 'warning', message: 'no explicit ablation/replacement wording found in difficult-effect section' });
  }

  const functionDefinitions = [...fence.matchAll(/^函数\s+([^\s(（]+)/gm)].map((match) => match[1]);
  for (const name of functionDefinitions) {
    if (!name.startsWith('f')) {
      diagnostics.push({ severity: 'error', message: `pseudocode function definition lacks f prefix: ${name}` });
    }
    if (requireV2 && vagueFunctionPattern.test(name)) {
      diagnostics.push({ severity: 'error', message: `v2 pseudocode function name is too vague: ${name}` });
    }
  }

  if (requireV2) {
    const contractHeadings = ['输入', '输出', '核心数据', '顶层流程'];
    const headingPositions = contractHeadings.map((heading) => ({
      heading,
      index: fence.search(new RegExp(`^${heading}\\s*$`, 'm')),
    }));
    for (const item of headingPositions) {
      if (item.index < 0) diagnostics.push({ severity: 'error', message: `v2 pseudocode is missing "${item.heading}"` });
    }
    const existingHeadingPositions = headingPositions.filter((item) => item.index >= 0).map((item) => item.index);
    if (existingHeadingPositions.some((value, index) => index > 0 && value <= existingHeadingPositions[index - 1])) {
      diagnostics.push({ severity: 'error', message: 'v2 pseudocode contract headings are out of order' });
    }
    const coreDataStart = headingPositions.find((item) => item.heading === '核心数据')?.index ?? -1;
    const topFlowStart = headingPositions.find((item) => item.heading === '顶层流程')?.index ?? -1;
    const coreData = coreDataStart >= 0 && topFlowStart > coreDataStart
      ? fence.slice(coreDataStart, topFlowStart)
      : '';
    if (!/(?:标量|位置|方向|距离|颜色|权重|遮罩|采样器|状态|标识|尺寸)/.test(coreData)) {
      diagnostics.push({ severity: 'error', message: 'v2 core-data contract has no recognized data nature' });
    }
    if (!/^一句话心智模型[：:].+$/m.test(logic)) {
      diagnostics.push({ severity: 'error', message: 'v2 logic outline is missing a one-sentence mental model' });
    }
    if (logicNumbers.length > 0 && occurrences(logic, /^\d+\.\s+\*\*[^*]+\*\*/gm) !== logicNumbers.length) {
      diagnostics.push({ severity: 'error', message: 'v2 logic steps must start with bold teaching titles' });
    }
    if (/执行上述(?:流程|步骤|过程)/.test(fence)) {
      diagnostics.push({ severity: 'error', message: 'v2 top-level flow asks readers to execute an earlier block out of order' });
    }
    if (atomicFunctionPattern.test(fence)) {
      diagnostics.push({ severity: 'error', message: 'v2 pseudocode wraps an atomic math operation in a teaching f-function' });
    }
    const inputStart = headingPositions.find((item) => item.heading === '输入')?.index ?? -1;
    const outputStart = headingPositions.find((item) => item.heading === '输出')?.index ?? -1;
    const inputs = inputStart >= 0 && outputStart > inputStart ? fence.slice(inputStart, outputStart) : '';
    if (/\b帧号\b/.test(fence.slice(Math.max(topFlowStart, 0))) && !/帧号/.test(inputs)) {
      diagnostics.push({ severity: 'error', message: 'v2 top-level flow uses frame index without declaring it as input' });
    }
  }

  const declarations = [...fence.matchAll(/^引用 公共逻辑::(.+)$/gm)].map((match) => match[1].trim());
  const links = [...algorithms.matchAll(/\[([^\]]+)\]\(([^)]+公共逻辑\/[^)]+\.md)\)/g)].map((match) => ({
    label: match[1].trim(),
    target: decodeLink(match[2].trim()),
  }));
  const linkedNames = new Set(
    links.flatMap((link) => [normalizePublicLogicName(link.label), normalizePublicLogicName(basename(link.target))]),
  );

  for (const declaration of declarations) {
    if (!linkedNames.has(normalizePublicLogicName(declaration))) {
      diagnostics.push({ severity: 'error', message: `public-logic declaration has no matching link: ${declaration}` });
    }
  }
  for (const link of links) {
    const target = resolve(dirname(path), link.target);
    if (!existsSync(target)) diagnostics.push({ severity: 'error', message: `public-logic link does not exist: ${link.target}` });
  }
  if (links.length > 0 && declarations.length === 0) {
    diagnostics.push({ severity: 'warning', message: 'public-logic link exists without a pseudocode declaration' });
  }

  for (const heading of ['其他信息', '可复用技巧', '局限']) {
    const level = heading === '其他信息' ? 2 : 3;
    if (!new RegExp(`^${'#'.repeat(level)} ${heading}\\r?$`, 'm').test(text)) {
      diagnostics.push({ severity: 'error', message: `missing ${'#'.repeat(level)} ${heading}` });
    }
  }

  return {
    path,
    diagnostics,
    pseudocodeLines,
    markerCount: markers.length,
    logicSteps: logicNumbers.length,
  };
}

function main(): void {
  const paths = resolveReportPaths(process.argv.slice(2));
  const results = paths.map(validateReport);
  let errorCount = 0;
  let warningCount = 0;

  for (const result of results) {
    const displayPath = relative(repoRoot, result.path).replaceAll('\\', '/');
    const errors = result.diagnostics.filter((item) => item.severity === 'error');
    const warnings = result.diagnostics.filter((item) => item.severity === 'warning');
    errorCount += errors.length;
    warningCount += warnings.length;
    console.log(
      `[${errors.length === 0 ? 'OK' : 'FAIL'}] ${displayPath} ` +
        `(pseudo=${result.pseudocodeLines}, markers=${result.markerCount}, logic=${result.logicSteps})`,
    );
    for (const diagnostic of result.diagnostics) {
      console.log(`  ${diagnostic.severity}: ${diagnostic.message}`);
    }
  }

  console.log(`Checked ${results.length} report(s): ${errorCount} error(s), ${warningCount} warning(s).`);
  if (errorCount > 0) process.exitCode = 1;
}

main();
