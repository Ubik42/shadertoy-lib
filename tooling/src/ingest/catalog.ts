import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

export interface CatalogEntry {
  id: string;
  /** Folder name relative to the shaders dir, e.g. "0002034-ssjyWc-Lover_2". */
  folder: string;
  name: string;
  views: number;
  likes: number;
  author: string;
  /** Publish date, ISO yyyy-mm-dd. */
  published: string;
  tags: string[];
  url?: string;
  shaderFile?: string;
  thumbnail?: string;
}

const INDEX_FILE = 'index.md';
const INDEX_JSON_FILE = 'index.json';
const cell = (s: string) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ').trim();

/**
 * Maintains `index.md` — the single human-readable catalog of every scraped
 * shader — and provides the dedup set. On load it parses existing rows AND
 * scans on-disk folders (reading their meta.json) so the index self-heals and
 * dedup stays correct even when shaders were added by different crawl modes.
 */
export class Catalog {
  private map = new Map<string, CatalogEntry>();

  constructor(private readonly dir: string) {}

  async load(): Promise<void> {
    await this.parseIndexFile();
    await this.healFromDisk();
    // Persist any repairs discovered on disk.
    await this.write();
    console.log(`[catalog] ${this.map.size} shader(s) already indexed`);
  }

  has(id: string): boolean {
    return this.map.has(id);
  }

  get size(): number {
    return this.map.size;
  }

  async add(entry: CatalogEntry): Promise<void> {
    this.map.set(entry.id, entry);
    await this.write();
  }

  /** Parse existing index.md rows; the id is embedded in the folder column. */
  private async parseIndexFile(): Promise<void> {
    let text: string;
    try {
      text = await readFile(join(this.dir, INDEX_FILE), 'utf8');
    } catch {
      return;
    }
    for (const line of text.split('\n')) {
      const m = line.match(/^\|\s*\d+\s*\|\s*\[([^\]]+)\]/);
      if (!m) continue;
      const folder = m[1];
      const idMatch = folder.match(/^\d+-([0-9A-Za-z]{5,8})-/);
      if (idMatch && !this.map.has(idMatch[1])) {
        // Minimal entry; healFromDisk fills richer data from meta.json.
        this.map.set(idMatch[1], {
          id: idMatch[1],
          folder,
          name: '',
          views: 0,
          likes: 0,
          author: '',
          published: '',
          tags: [],
          shaderFile: 'shader.json',
        });
      }
    }
  }

  /** Scan shader folders and (re)build entries from their meta.json. */
  private async healFromDisk(): Promise<void> {
    let dirents;
    try {
      dirents = await readdir(this.dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const d of dirents) {
      if (!d.isDirectory()) continue;
      try {
        const meta = JSON.parse(
          await readFile(join(this.dir, d.name, 'meta.json'), 'utf8'),
        );
        if (!meta?.id) continue;
        this.map.set(meta.id, {
          id: meta.id,
          folder: d.name,
          name: meta.name ?? '',
          views: meta.views ?? meta.viewed ?? 0,
          likes: meta.likes ?? 0,
          author: meta.author ?? meta.username ?? '',
          published: (meta.publishedAt ?? meta.createdAt ?? '').slice(0, 10),
          tags: meta.tags ?? [],
          url: meta.url,
          shaderFile: meta.shaderFile ?? 'shader.json',
          thumbnail: meta.thumbnail,
        });
      } catch {
        /* folder without a valid meta.json — skip */
      }
    }
  }

  private async write(): Promise<void> {
    await mkdir(this.dir, { recursive: true });
    const rows = [...this.map.values()].sort((a, b) => b.likes - a.likes);
    const updatedAt = new Date().toISOString();

    const header =
      `# Shader Index\n\n` +
      `> Auto-generated catalog of scraped Shadertoy shaders.\n` +
      `> Total: **${rows.length}** shaders. Updated: ${updatedAt}\n\n` +
      `| # | Folder | Name | Author | Views | Likes | Published | Tags |\n` +
      `|---|--------|------|--------|------:|------:|-----------|------|\n`;

    const body = rows
      .map((e, i) => {
        const link = `[${cell(e.folder)}](${encodeURI(e.folder)}/)`;
        return `| ${i + 1} | ${link} | ${cell(e.name)} | ${cell(e.author)} | ${e.views} | ${e.likes} | ${cell(e.published)} | ${cell(e.tags.join(', '))} |`;
      })
      .join('\n');

    await writeFile(join(this.dir, INDEX_FILE), header + body + '\n', 'utf8');
    await writeFile(
      join(this.dir, INDEX_JSON_FILE),
      JSON.stringify({ updatedAt, total: rows.length, shaders: rows }, null, 2),
      'utf8',
    );
  }
}
