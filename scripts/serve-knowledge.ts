import { startKnowledgeServer } from '../src/knowledge/server.js';

const args = process.argv.slice(2);

function getArgValue(name: string): string | undefined {
  const exactIndex = args.indexOf(name);
  if (exactIndex >= 0) return args[exactIndex + 1];

  const prefix = `${name}=`;
  const value = args.find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : undefined;
}

async function main(): Promise<void> {
  const host = getArgValue('--host') ?? process.env.KNOWLEDGE_HOST ?? '127.0.0.1';
  const port = Number.parseInt(getArgValue('--port') ?? process.env.KNOWLEDGE_PORT ?? '8765', 10);
  const running = await startKnowledgeServer({ host, port });

  console.log(`[knowledge] serving ${running.store.records.length} shader records`);
  console.log(`[knowledge] ${running.endpoints.join('\n[knowledge] ')}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
