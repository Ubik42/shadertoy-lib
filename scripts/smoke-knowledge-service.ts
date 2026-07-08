import assert from 'node:assert/strict';
import { startKnowledgeServer } from '../src/knowledge/server.js';

interface JsonMap {
  [key: string]: unknown;
}

async function getJson(url: string): Promise<JsonMap> {
  const res = await fetch(url);
  assert.equal(res.ok, true, `${url} -> HTTP ${res.status}`);
  return await res.json() as JsonMap;
}

async function getText(url: string): Promise<string> {
  const res = await fetch(url);
  assert.equal(res.ok, true, `${url} -> HTTP ${res.status}`);
  return await res.text();
}

async function postJson(url: string, body: unknown): Promise<JsonMap> {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  assert.equal(res.ok, true, `${url} -> HTTP ${res.status}`);
  return await res.json() as JsonMap;
}

function resultId(result: unknown): string | undefined {
  if (!result || typeof result !== 'object') return undefined;
  const record = (result as { record?: unknown }).record;
  if (!record || typeof record !== 'object') return undefined;
  return (record as { id?: unknown }).id as string | undefined;
}

function resultIds(results: unknown): string[] {
  return Array.isArray(results) ? results.map(resultId).filter((id): id is string => Boolean(id)) : [];
}

async function main(): Promise<void> {
  const running = await startKnowledgeServer({ port: 0 });
  const base = `http://${running.host}:${running.port}`;

  try {
    const health = await getJson(`${base}/health`);
    assert.equal(health.ok, true);
    assert.equal(health.records, running.store.records.length);
    assert.equal(health.search_records, running.store.index.records.length);

    const search = await getJson(`${base}/search?q=liquid%20glass%20refraction&limit=2&context=true`);
    assert.equal(search.count, 2);
    assert.equal(resultId((search.results as unknown[])[0]), '3tfcRS');
    assert.match(String(search.context_pack), /Liquid in glass/);

    const zhGlass = await getJson(`${base}/search?q=${encodeURIComponent('液态玻璃 折射')}&limit=5`);
    assert.ok(resultIds(zhGlass.results).includes('3tfcRS'));

    const character = await getJson(`${base}/search?q=selfie%20girl%20character%20sdf&limit=5`);
    assert.ok(resultIds(character.results).includes('WsSBzh'));

    const shader = await getJson(`${base}/shader/Ms2SD1`);
    assert.equal((shader.record as { id?: string }).id, 'Ms2SD1');
    assert.equal((shader.record as { name?: string }).name, 'Seascape');

    const related = await getJson(`${base}/related/Ms2SD1?limit=3&context=true`);
    assert.equal(related.count, 3);
    assert.notEqual(resultId((related.results as unknown[])[0]), 'Ms2SD1');
    assert.match(String(related.context_pack), /topics:/);

    const topics = await getJson(`${base}/topics`);
    assert.ok(Number(topics.count) > 0);

    const context = await getText(`${base}/context?q=ocean%20water&limit=2`);
    assert.match(context, /# .+ \([A-Za-z0-9]{6}\)/);
    assert.match(context, /topics:/);

    const postContext = await postJson(`${base}/context`, {
      task: 'make an ocean glass shader',
      ids: ['Ms2SD1', '3tfcRS'],
      max_chars: 4000,
    });
    assert.equal(postContext.count, 2);
    assert.equal(resultId((postContext.results as unknown[])[0]), 'Ms2SD1');
    assert.match(String(postContext.context_pack), /Seascape/);
    assert.match(String(postContext.context_pack), /Liquid in glass/);

    console.log(`[knowledge:smoke] ok port=${running.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => {
      running.server.close((err) => err ? reject(err) : resolve());
    });
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
