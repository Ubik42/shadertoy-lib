import { resolve } from 'node:path';
import { Catalog } from '../src/ingest/catalog.js';

const targetDir = resolve(process.cwd(), process.argv[2] ?? 'assets/sample-shaders');
const catalog = new Catalog(targetDir);
await catalog.load();
console.log(`[catalog] rebuilt indexes in ${targetDir}`);
