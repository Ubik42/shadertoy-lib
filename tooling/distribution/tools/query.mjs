import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packageRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const indexPath = resolve(packageRoot, 'curation/02-知识系统/机器索引/shader-index.json');
const pathMapPath = resolve(packageRoot, 'curation/02-知识系统/机器索引/shader-learning-path-map.json');

function parseArgs(argv) {
  const options = { limit: 8 };
  for (const arg of argv) {
    if (arg === '--json') options.json = true;
    else if (arg === '--full') options.full = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg.startsWith('--id=')) options.id = arg.slice(5).trim();
    else if (arg.startsWith('--q=')) options.query = arg.slice(4).trim();
    else if (arg.startsWith('--chapter=')) options.chapter = arg.slice(10).trim();
    else if (arg.startsWith('--limit=')) options.limit = Math.max(1, Number.parseInt(arg.slice(8), 10) || 8);
    else if (!arg.startsWith('-') && !options.query) options.query = arg.trim();
  }
  return options;
}

function help() {
  process.stdout.write([
    'Shadertoy Learning Kit query',
    '',
    'Usage:',
    '  node tools/query.mjs --id=Ms2SD1 --full',
    '  node tools/query.mjs --q=水体 --limit=5',
    '  node tools/query.mjs --chapter=volume-natural.water-wave-surfaces',
    '  node tools/query.mjs --q=折射 --json',
    '',
    'Options:',
    '  --id=ID        exact Shadertoy id',
    '  --q=TEXT       search title, summary, tags and teaching sections',
    '  --chapter=ID   filter primary or secondary learning chapter',
    '  --limit=N      maximum results, default 8',
    '  --full         print all four teaching sections',
    '  --json         emit merged machine-readable records',
    '',
  ].join('\n'));
}

function normalize(value) {
  return String(value || '').toLocaleLowerCase('zh-CN');
}

function scoreRecord(record, path, query) {
  if (!query) return 1;
  const needle = normalize(query);
  let score = 0;
  if (normalize(record.id) === needle) score += 1000;
  if (normalize(record.name).includes(needle)) score += 160;
  if (normalize(record.zh_subtitle).includes(needle)) score += 150;
  if (normalize(record.author).includes(needle)) score += 80;
  if ((record.topics || []).some((item) => normalize(item).includes(needle))) score += 60;
  if ((record.shadertoy_tags || []).some((item) => normalize(item).includes(needle))) score += 60;
  if (normalize(record.rewritten_summary).includes(needle)) score += 45;
  if (normalize(record.visual_summary).includes(needle)) score += 20;
  if (normalize(path?.primary_chapter_title).includes(needle)) score += 80;
  if ((path?.secondary_chapter_titles || []).some((item) => normalize(item).includes(needle))) score += 35;
  if ((record.code_explanation_sections || []).some((item) => normalize(item.content).includes(needle))) score += 15;
  return score;
}

function mergedRecord(record, path) {
  return {
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    author: record.author,
    source_url: record.source_url,
    document_path: record.document_path,
    source_files: record.source_files,
    render_sample: record.render_sample,
    learning_order: path?.learning_order,
    difficulty: path?.difficulty,
    role: path?.role,
    primary_stage: path?.primary_stage,
    primary_stage_title: path?.primary_stage_title,
    primary_chapter: path?.primary_chapter,
    primary_chapter_title: path?.primary_chapter_title,
    secondary_chapters: path?.secondary_chapters,
    public_logic_refs: path?.public_logic_refs,
    summary: record.rewritten_summary,
    code_explanation_sections: record.code_explanation_sections,
    reusable_tips: record.reusable_tips,
    limitations: record.limitations,
    rights_flags: record.rights_flags,
  };
}

function printHuman(items, full) {
  for (const [index, item] of items.entries()) {
    process.stdout.write(
      (index + 1) + '. [' + item.id + '] ' + item.name + ' / ' + (item.zh_subtitle || '') + '\n'
      + '   学习位置: ' + (item.primary_stage_title || '-') + ' > ' + (item.primary_chapter_title || '-') + '\n'
      + '   难度/顺序: ' + (item.difficulty ?? '-') + ' / ' + (item.learning_order ?? '-') + '\n'
      + '   深读: ' + item.document_path + '\n'
      + '   原站: ' + item.source_url + '\n'
      + '   摘要: ' + item.summary + '\n',
    );
    if (full) {
      for (const section of item.code_explanation_sections || []) {
        process.stdout.write('\n   ## ' + section.heading + '\n\n' + section.content + '\n');
      }
    }
    process.stdout.write('\n');
  }
}

const options = parseArgs(process.argv.slice(2));
if (options.help || (!options.id && !options.query && !options.chapter)) {
  help();
  process.exit(options.help ? 0 : 1);
}

const records = JSON.parse(await readFile(indexPath, 'utf8'));
const pathMap = JSON.parse(await readFile(pathMapPath, 'utf8'));
const pathsById = new Map(pathMap.records.map((record) => [record.id, record]));

const matches = records
  .map((record) => {
    const path = pathsById.get(record.id);
    return { record, path, score: scoreRecord(record, path, options.id || options.query) };
  })
  .filter((item) => !options.id || item.record.id === options.id)
  .filter((item) => !options.chapter || (
    item.path?.primary_chapter === options.chapter
    || item.path?.secondary_chapters?.includes(options.chapter)
  ))
  .filter((item) => item.score > 0)
  .sort((a, b) => b.score - a.score || (a.path?.learning_order ?? 9999) - (b.path?.learning_order ?? 9999))
  .slice(0, options.limit)
  .map((item) => mergedRecord(item.record, item.path));

if (options.json) {
  process.stdout.write(JSON.stringify(matches, null, 2) + '\n');
} else {
  printHuman(matches, options.full || Boolean(options.id));
}

if (matches.length === 0) process.exitCode = 2;
