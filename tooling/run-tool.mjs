import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [, , relativeEntry, ...args] = process.argv;
if (!relativeEntry) {
  throw new Error('Usage: run-tool.mjs <entry-file> [...args]');
}

const toolingRoot = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(toolingRoot, '..');
const entryFile = resolve(toolingRoot, relativeEntry);

process.chdir(repoRoot);
process.argv = [process.argv[0], entryFile, ...args];
await import(pathToFileURL(entryFile).href);
