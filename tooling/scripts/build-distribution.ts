import { execFile } from 'node:child_process';
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { basename, dirname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

interface CodeExplanationSection {
  heading: string;
  content: string;
}

interface KnowledgeRecord {
  id: string;
  name: string;
  document_path: string;
  source_files?: string[];
  pass_types?: Record<string, number>;
  render_available?: boolean;
  rights_flags?: string[];
  code_explanation_sections?: CodeExplanationSection[];
}

interface LearningPathMap {
  records: Array<{
    primary_stage: string;
    primary_chapter: string;
  }>;
  stages: Array<{
    chapters?: unknown[];
  }>;
}

const execFileAsync = promisify(execFile);
const scriptDir = dirname(fileURLToPath(import.meta.url));
const toolingDir = resolve(scriptDir, '..');
const repoRoot = resolve(toolingDir, '..');
const packageName = 'shadertoy-learning-kit-v2';
const outputRoot = resolve(repoRoot, 'artifacts/distribution');
const packageDir = resolve(outputRoot, packageName);
const archivePath = resolve(outputRoot, packageName + '.zip');
const templatesDir = resolve(toolingDir, 'distribution');
const indexRelative = 'curation/02-知识系统/机器索引/shader-index.json';
const pathMapRelative = 'curation/02-知识系统/机器索引/shader-learning-path-map.json';
const canonicalHeadings = ['整体流程伪代码', '逻辑梳理', '关键算法', '难点效果怎样形成'];

function normalizedPath(file: string): string {
  return file.replace(/\\/g, '/');
}

function isInside(parent: string, child: string): boolean {
  const rel = relative(parent, child);
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function assertFile(file: string): Promise<void> {
  const info = await stat(file);
  if (!info.isFile()) throw new Error('Expected a file: ' + normalizedPath(relative(repoRoot, file)));
}

async function runFrontendBuild(): Promise<void> {
  const viteEntry = resolve(repoRoot, 'frontend/node_modules/vite/bin/vite.js');
  await assertFile(viteEntry);
  const result = await execFileAsync(process.execPath, [viteEntry, 'build'], {
    cwd: resolve(repoRoot, 'frontend'),
    maxBuffer: 20 * 1024 * 1024,
  });
  if (result.stdout.trim()) process.stdout.write(result.stdout);
  if (result.stderr.trim()) process.stderr.write(result.stderr);
}

function frontendSourceFilter(source: string): boolean {
  const rel = normalizedPath(relative(resolve(repoRoot, 'frontend'), source));
  if (rel === '') return true;
  const segments = rel.split('/');
  if (segments.includes('node_modules') || segments.includes('dist')) return false;
  if (segments.includes('.vite')) return false;
  return !/\.(?:log|err\.log)$/.test(rel);
}

function distributionContentFilter(source: string): boolean {
  const segments = normalizedPath(relative(repoRoot, source)).split('/');
  return !segments.includes('.vscode') && !segments.includes('.DS_Store');
}

async function copyRequired(source: string, destination: string, filter?: (source: string) => boolean): Promise<void> {
  await stat(source);
  await mkdir(dirname(destination), { recursive: true });
  await cp(source, destination, { recursive: true, filter, force: true });
}

function markdownSection(markdown: string, level: number, heading: string): string {
  const lines: string[] = [];
  let collecting = false;

  for (const line of markdown.replace(/\r/g, '').split('\n')) {
    const match = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (match) {
      const currentLevel = match[1].length;
      if (collecting && currentLevel <= level) break;
      if (currentLevel === level && match[2].trim() === heading) {
        collecting = true;
        continue;
      }
    }
    if (collecting) lines.push(line);
  }

  return lines.join('\n').trim();
}

function renderDistributedDeepReport(markdown: string, documentPath: string): string {
  const title = /^#\s+(.+?)\s*$/m.exec(markdown)?.[1]?.trim();
  const introduction = markdownSection(markdown, 2, '简介');
  const visual = markdownSection(markdown, 2, '视觉理解');
  const teaching = markdownSection(markdown, 2, '代码理解与教学拆解');
  const otherInformation = markdownSection(markdown, 2, '其他信息');
  const reusableTips = markdownSection(otherInformation, 3, '可复用技巧');
  const limitations = markdownSection(otherInformation, 3, '局限');

  if (!title || !introduction || !visual || !teaching || !reusableTips || !limitations) {
    throw new Error('Deep report is missing a reader-facing section: ' + documentPath);
  }

  return [
    `# ${title}`,
    '## 简介',
    introduction,
    '## 视觉理解',
    visual,
    '## 代码理解与教学拆解',
    teaching,
    '## 其他信息',
    '### 可复用技巧',
    reusableTips,
    '### 局限',
    limitations,
  ].join('\n\n') + '\n';
}

async function writeDistributedDeepReports(records: KnowledgeRecord[]): Promise<void> {
  for (const record of records) {
    const source = resolve(repoRoot, record.document_path);
    const destination = resolve(packageDir, record.document_path);
    if (!isInside(repoRoot, source) || !isInside(packageDir, destination)) {
      throw new Error('Deep report path escaped an allowed root: ' + record.document_path);
    }
    const distributed = renderDistributedDeepReport(await readFile(source, 'utf8'), record.document_path);
    await mkdir(dirname(destination), { recursive: true });
    await writeFile(destination, distributed, 'utf8');
  }
}

async function listFileStats(root: string): Promise<{ count: number; bytes: number }> {
  let count = 0;
  let bytes = 0;

  async function visit(dir: string): Promise<void> {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const file = resolve(dir, entry.name);
      if (entry.isDirectory()) {
        await visit(file);
      } else if (entry.isFile()) {
        count += 1;
        bytes += (await stat(file)).size;
      }
    }
  }

  await visit(root);
  return { count, bytes };
}

function validateTeachingIndex(records: KnowledgeRecord[]): void {
  const invalid = records.filter((record) => {
    const sections = record.code_explanation_sections ?? [];
    return sections.length !== canonicalHeadings.length
      || sections.some((section, index) => (
        section.heading !== canonicalHeadings[index]
        || section.content.trim().length === 0
      ));
  });
  if (records.length !== 1000 || invalid.length > 0) {
    throw new Error(
      'Distribution requires 1000 records with the canonical four teaching sections; total='
      + records.length + ', invalid=' + invalid.length,
    );
  }
}

async function validatePackage(records: KnowledgeRecord[]): Promise<void> {
  await assertFile(resolve(packageDir, 'README.md'));
  await assertFile(resolve(packageDir, 'SKILL.md'));
  await assertFile(resolve(packageDir, 'RIGHTS.md'));
  await assertFile(resolve(packageDir, 'preview/index.html'));
  await assertFile(resolve(packageDir, indexRelative));
  await assertFile(resolve(packageDir, 'assets/love-top-1000/index.json'));

  for (const record of records) {
    await assertFile(resolve(packageDir, record.document_path));
    const distributedReport = await readFile(resolve(packageDir, record.document_path), 'utf8');
    const topLevelHeadings = [...distributedReport.matchAll(/^##\s+(.+?)\s*$/gm)].map((match) => match[1]);
    const expectedHeadings = ['简介', '视觉理解', '代码理解与教学拆解', '其他信息'];
    if (JSON.stringify(topLevelHeadings) !== JSON.stringify(expectedHeadings)) {
      throw new Error('Distributed deep report contains a non-public section: ' + record.document_path);
    }
    if (/^###\s+(?:学习拆解与改写|二次复查记录|质量审计记录)\s*$/m.test(distributedReport)) {
      throw new Error('Distributed deep report contains internal review text: ' + record.document_path);
    }
    for (const sourceFile of record.source_files ?? []) {
      await assertFile(resolve(packageDir, sourceFile));
    }
  }

  const legacyPath = resolve(packageDir, '中文注释GLSL');
  try {
    await stat(legacyPath);
    throw new Error('Legacy annotated GLSL directory must not be distributed');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
  }
}

async function writeManifest(records: KnowledgeRecord[], pathMap: LearningPathMap): Promise<void> {
  const rights: Record<string, number> = {};
  for (const record of records) {
    for (const flag of record.rights_flags ?? []) rights[flag] = (rights[flag] ?? 0) + 1;
  }

  const stats = await listFileStats(packageDir);
  const populatedChapters = new Set(pathMap.records.map((record) => record.primary_chapter));
  const populatedStages = new Set(pathMap.records.map((record) => record.primary_stage));
  const manifest = {
    schema_version: 1,
    package: packageName,
    package_version: '2.0.0',
    generated_at: new Date().toISOString(),
    corpus: {
      shaders: records.length,
      shader_source_files: records.reduce((sum, record) => sum + (record.source_files?.length ?? 0), 0),
      shader_passes: records.reduce(
        (sum, record) => sum + Object.values(record.pass_types ?? {}).reduce((passSum, count) => passSum + count, 0),
        0,
      ),
      render_samples: records.filter((record) => record.render_available).length,
    },
    learning_path: {
      stages: pathMap.stages.length,
      populated_stages: populatedStages.size,
      taxonomy_chapters: pathMap.stages.reduce((sum, stage) => sum + (stage.chapters?.length ?? 0), 0),
      populated_chapters: populatedChapters.size,
    },
    teaching_contract: {
      headings: canonicalHeadings,
      complete_records: records.length,
      invalid_records: 0,
    },
    rights_flags: rights,
    restricted_sources: records
      .filter((record) => record.rights_flags?.includes('restricted_source'))
      .map((record) => ({ id: record.id, name: record.name })),
    payload: {
      files_before_manifest: stats.count,
      bytes_before_manifest: stats.bytes,
    },
    entrypoints: {
      browser: 'http://127.0.0.1:4178/preview/',
      human: 'README.md',
      agent: 'SKILL.md',
      query: 'node tools/query.mjs --help',
      shader_index: indexRelative,
      learning_path_index: pathMapRelative,
    },
  };

  await writeFile(
    resolve(packageDir, 'PACKAGE-MANIFEST.json'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8',
  );
}

async function createArchive(): Promise<void> {
  await rm(archivePath, { force: true });
  const tarCommand = process.platform === 'win32' ? 'tar.exe' : 'tar';
  await execFileAsync(tarCommand, ['-a', '-c', '-f', basename(archivePath), packageName], {
    cwd: outputRoot,
    maxBuffer: 20 * 1024 * 1024,
  });
  await assertFile(archivePath);
}

async function main(): Promise<void> {
  if (!isInside(repoRoot, packageDir) || !isInside(repoRoot, archivePath)) {
    throw new Error('Distribution output escaped the repository root');
  }

  const records = await readJson<KnowledgeRecord[]>(resolve(repoRoot, indexRelative));
  const pathMap = await readJson<LearningPathMap>(resolve(repoRoot, pathMapRelative));
  validateTeachingIndex(records);

  await runFrontendBuild();
  await mkdir(outputRoot, { recursive: true });
  await rm(packageDir, { recursive: true, force: true });
  await mkdir(packageDir, { recursive: true });

  for (const file of ['README.md', 'SKILL.md', 'RIGHTS.md', 'package.json', 'serve.mjs', 'start.cmd', 'start.ps1']) {
    await copyRequired(resolve(templatesDir, file), resolve(packageDir, file));
  }
  await copyRequired(resolve(templatesDir, 'tools'), resolve(packageDir, 'tools'));
  await copyRequired(
    resolve(repoRoot, 'frontend/dist/frontend/preview/index.html'),
    resolve(packageDir, 'preview/index.html'),
  );
  await copyRequired(resolve(repoRoot, 'frontend/dist/assets'), resolve(packageDir, 'assets'));
  await copyRequired(resolve(repoRoot, 'assets/love-top-1000'), resolve(packageDir, 'assets/love-top-1000'));
  await copyRequired(resolve(repoRoot, 'artifacts/render-samples'), resolve(packageDir, 'artifacts/render-samples'));
  await copyRequired(resolve(repoRoot, 'curation/01-深读源文档/说明.md'), resolve(packageDir, 'curation/01-深读源文档/说明.md'));
  await copyRequired(resolve(repoRoot, 'curation/01-深读源文档/公共逻辑'), resolve(packageDir, 'curation/01-深读源文档/公共逻辑'), distributionContentFilter);
  await writeDistributedDeepReports(records);
  await copyRequired(resolve(repoRoot, 'curation/02-知识系统'), resolve(packageDir, 'curation/02-知识系统'), distributionContentFilter);
  await copyRequired(resolve(repoRoot, 'docs'), resolve(packageDir, 'docs'), distributionContentFilter);
  await copyRequired(resolve(repoRoot, 'frontend'), resolve(packageDir, 'frontend'), frontendSourceFilter);

  await validatePackage(records);
  await writeManifest(records, pathMap);
  await createArchive();

  const packageStats = await listFileStats(packageDir);
  const archiveStats = await stat(archivePath);
  process.stdout.write(
    '[distribution] package=' + normalizedPath(relative(repoRoot, packageDir))
    + ' files=' + packageStats.count
    + ' bytes=' + packageStats.bytes + '\n',
  );
  process.stdout.write(
    '[distribution] archive=' + normalizedPath(relative(repoRoot, archivePath))
    + ' bytes=' + archiveStats.size + '\n',
  );
}

await main();
