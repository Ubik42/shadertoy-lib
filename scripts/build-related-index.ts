import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { loadKnowledgeStore, relatedShaders } from '../src/knowledge/search.js';

interface RelatedIndexEntry {
  id: string;
  name: string;
  zh_subtitle?: string;
  related: Array<{
    id: string;
    name: string;
    zh_subtitle?: string;
    score: number;
    matched_terms: string[];
    topics: string[];
    source_url: string;
    document_path: string;
  }>;
}

interface RelatedIndexFile {
  schema_version: 1;
  generated_at: string;
  total: number;
  related_per_shader: number;
  entries: RelatedIndexEntry[];
}

const args = process.argv.slice(2);

function getArgValue(name: string): string | undefined {
  const exactIndex = args.indexOf(name);
  if (exactIndex >= 0) return args[exactIndex + 1];

  const prefix = `${name}=`;
  const value = args.find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : undefined;
}

async function main(): Promise<void> {
  const repoRoot = resolve(process.cwd());
  const output = getArgValue('--out') ?? 'curation/knowledge/generated/related-index.json';
  const relatedPerShader = Math.max(1, Number.parseInt(getArgValue('--limit') ?? '8', 10));
  const maxMatchedTerms = Math.max(1, Number.parseInt(getArgValue('--max-matched-terms') ?? '16', 10));
  const store = await loadKnowledgeStore(repoRoot);

  const entries: RelatedIndexEntry[] = store.records.map((record) => ({
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    related: relatedShaders(store, { id: record.id, limit: relatedPerShader }).map((result) => ({
      id: result.record.id,
      name: result.record.name,
      zh_subtitle: result.record.zh_subtitle,
      score: Number(result.score.toFixed(3)),
      matched_terms: result.matched_terms.slice(0, maxMatchedTerms),
      topics: result.record.topics,
      source_url: result.record.source_url,
      document_path: result.record.document_path,
    })),
  }));

  const payload: RelatedIndexFile = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    total: entries.length,
    related_per_shader: relatedPerShader,
    entries,
  };

  const outPath = resolve(repoRoot, output);
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(payload)}\n`, 'utf8');
  console.log(`[related-index] wrote ${entries.length} entries to ${output}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
