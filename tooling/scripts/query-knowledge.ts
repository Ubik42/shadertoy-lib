import {
  type KnowledgeFilters,
  type ScoredRecord,
  buildContextPack,
  loadKnowledgeStore,
  queryKnowledge,
  relatedShaders,
} from '../src/knowledge/search.js';

const args = process.argv.slice(2);

function getArgValue(name: string): string | undefined {
  const exactIndex = args.indexOf(name);
  if (exactIndex >= 0) return args[exactIndex + 1];

  const prefix = `${name}=`;
  const value = args.find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : undefined;
}

function hasFlag(name: string): boolean {
  return args.includes(name);
}

function parseBoolArg(name: string): boolean | undefined {
  if (hasFlag(name)) return true;
  const raw = getArgValue(name)?.trim().toLowerCase();
  if (!raw) return undefined;
  if (['1', 'true', 'yes', 'y'].includes(raw)) return true;
  if (['0', 'false', 'no', 'n'].includes(raw)) return false;
  return undefined;
}

function parseFilters(topic?: string): KnowledgeFilters {
  const rights = getArgValue('--rights')
    ?.split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return {
    topic,
    hasSource: parseBoolArg('--has-source'),
    hasRender: parseBoolArg('--has-render'),
    audio: parseBoolArg('--audio'),
    preview: getArgValue('--preview'),
    rights,
  };
}

function usage(): string {
  return [
    'Usage:',
    '  npm run knowledge:query -- --q="raymarching tunnel" --limit=8',
    '  npm run knowledge:query -- --topic=raymarching-sdf --limit=12',
    '  npm run knowledge:query -- --id=XtyGWD --json',
    '  npm run knowledge:query -- --related=Ms2SD1 --limit=8 --context',
    '',
    'Options:',
    '  --q <text>          Keyword query.',
    '  --topic <id>       Filter to a normalized topic.',
    '  --id <shaderId>    Return one shader record.',
    '  --related <id>     Return shaders similar to this shader id.',
    '  --limit <n>        Result count, default 10.',
    '  --has-source       Only records with local GLSL source.',
    '  --has-render       Only records with render sample.',
    '  --audio            Only audio-related records.',
    '  --preview <status> Filter by preview capability.',
    '  --rights <flags>   Comma-separated rights/status flags.',
    '  --context          Print an AI compact context pack.',
    '  --json             Print machine-readable JSON.',
  ].join('\n');
}

function formatResult(result: ScoredRecord, index: number): string {
  const record = result.record;
  const likes = record.likes === null ? 'n/a' : String(record.likes);
  const tips = record.reusable_tips.slice(0, 2).map((tip) => `      - ${tip}`).join('\n');
  const limits = record.limitations.slice(0, 1).map((limit) => `      - ${limit}`).join('\n');
  return [
    `${index + 1}. ${record.name} [${record.id}] score=${result.score.toFixed(1)} likes=${likes}`,
    record.zh_subtitle ? `   subtitle: ${record.zh_subtitle}` : '',
    `   author: ${record.author}`,
    `   topics: ${record.topics.join(', ')}`,
    `   tags: ${record.shadertoy_tags.join(', ') || 'n/a'}`,
    record.preview_capability_label ? `   preview: ${record.preview_capability_label}` : '',
    `   url: ${record.source_url}`,
    `   doc: ${record.document_path}`,
    `   render: ${record.render_sample || 'n/a'}`,
    `   source: ${(record.source_files ?? []).join(', ') || record.local_folder}`,
    `   summary: ${record.rewritten_summary || record.visual_summary || 'n/a'}`,
    tips ? `   reusable:\n${tips}` : '',
    limits ? `   limitation:\n${limits}` : '',
    `   matched: ${result.matched_terms.join(', ') || 'n/a'}`,
  ].filter(Boolean).join('\n');
}

async function main(): Promise<void> {
  const query = getArgValue('--q') ?? '';
  const topic = getArgValue('--topic');
  const id = getArgValue('--id');
  const related = getArgValue('--related');
  const limit = Math.max(1, Number(getArgValue('--limit') ?? 10));
  const asJson = hasFlag('--json');
  const asContext = hasFlag('--context');

  if (!query && !topic && !id && !related) {
    console.log(usage());
    return;
  }

  const store = await loadKnowledgeStore();
  const filters = parseFilters(topic);
  const results = related
    ? relatedShaders(store, { id: related, limit, filters })
    : queryKnowledge(store, { q: query, topic, id, limit, filters });

  if (asJson) {
    console.log(JSON.stringify({
      query: query || undefined,
      topic,
      id,
      related,
      filters,
      count: results.length,
      results,
      context_pack: asContext ? buildContextPack(results) : undefined,
    }, null, 2));
    return;
  }

  if (asContext) {
    console.log(buildContextPack(results));
    return;
  }

  const header = [
    query ? `query="${query}"` : undefined,
    topic ? `topic="${topic}"` : undefined,
    id ? `id="${id}"` : undefined,
    related ? `related="${related}"` : undefined,
  ].filter(Boolean).join(' ');

  console.log(`Knowledge results ${header} count=${results.length}`);
  if (results.length === 0) return;
  console.log('');
  console.log(results.map(formatResult).join('\n\n'));
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
