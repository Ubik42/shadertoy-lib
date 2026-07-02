import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import type { Shader, ShaderRenderPass } from '../src/ingest/types.js';

interface SavedPass {
  type: string;
  name: string;
  file: string;
  inputs?: unknown[];
  outputs?: unknown[];
}

interface SavedMeta {
  id: string;
  name: string;
  author?: string;
  description?: string;
  tags?: string[];
  publishedTimestamp?: number;
  views?: number;
  likes?: number;
  publishStatus?: number;
  flags?: number;
  ver?: string;
  passes?: SavedPass[];
}

function stripGeneratedHeader(source: string): string {
  const lines = source.replace(/^\uFEFF/, '').split(/\r?\n/);
  if (lines[0]?.startsWith('// ') && lines[1]?.startsWith('// https://www.shadertoy.com/view/')) {
    return lines.slice(3).join('\n');
  }
  return source;
}

function toRenderPass(pass: SavedPass, code: string): ShaderRenderPass {
  return {
    inputs: (pass.inputs ?? []) as ShaderRenderPass['inputs'],
    outputs: (pass.outputs ?? []) as ShaderRenderPass['outputs'],
    code,
    name: pass.name,
    description: '',
    type: pass.type,
  };
}

async function backfill(dir: string): Promise<number> {
  const dirents = await readdir(dir, { withFileTypes: true });
  let written = 0;

  for (const dirent of dirents) {
    if (!dirent.isDirectory()) continue;
    const shaderDir = join(dir, dirent.name);

    let meta: SavedMeta;
    try {
      meta = JSON.parse(await readFile(join(shaderDir, 'meta.json'), 'utf8')) as SavedMeta;
    } catch {
      continue;
    }
    if (!meta.id || !Array.isArray(meta.passes)) continue;

    const renderpass: ShaderRenderPass[] = [];
    for (const pass of meta.passes) {
      const source = await readFile(join(shaderDir, pass.file), 'utf8');
      renderpass.push(toRenderPass(pass, stripGeneratedHeader(source)));
    }

    const shader: Shader = {
      ver: meta.ver ?? '0.1',
      info: {
        id: meta.id,
        date: String(meta.publishedTimestamp ?? 0),
        viewed: meta.views ?? 0,
        name: meta.name,
        username: meta.author ?? '',
        description: meta.description ?? '',
        likes: meta.likes ?? 0,
        published: meta.publishStatus ?? 1,
        flags: meta.flags ?? 0,
        usePreview: 0,
        tags: meta.tags ?? [],
        hasliked: 0,
      },
      renderpass,
    };

    await writeFile(join(shaderDir, 'shader.json'), JSON.stringify(shader, null, 2), 'utf8');
    written++;
  }

  return written;
}

const targetDir = resolve(process.cwd(), process.argv[2] ?? 'assets/sample-shaders');
const count = await backfill(targetDir);
console.log(`[backfill] wrote ${count} shader.json file(s) in ${targetDir}`);
