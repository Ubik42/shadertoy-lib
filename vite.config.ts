import { readFile, stat } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';

interface ObsidianShaderNoteEntry {
  sequence: number;
  title: string;
  visual_tag: string;
  user_note: string;
}

interface ObsidianShaderNotesFile {
  schema_version: 1;
  source: string;
  updated_at: string;
  total: number;
  entries: ObsidianShaderNoteEntry[];
}

const obsidianShaderToyFile = 'D:/Obsidian/3D/TA/渲染TA/ShaderToy.md';

function sendJson(res: import('node:http').ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function parseObsidianShaderNotes(content: string, updatedAt: string): ObsidianShaderNotesFile {
  const start = '<!-- shadertoy-manual-visual-tags:start -->';
  const end = '<!-- shadertoy-manual-visual-tags:end -->';
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);
  const block = startIndex >= 0 && endIndex > startIndex
    ? content.slice(startIndex + start.length, endIndex)
    : content;

  const entries: ObsidianShaderNoteEntry[] = [];
  for (const rawLine of block.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;

    const noteMatch = line.match(/\s+备注[:：]\s*(.*)$/u);
    const entryText = noteMatch?.index === undefined ? line : line.slice(0, noteMatch.index).trimEnd();
    const match = entryText.match(/^(\d+)\.\s+(.+?)\s+(#shader\/\S+)$/u);
    if (!match) continue;

    entries.push({
      sequence: Number(match[1]),
      title: match[2].trim(),
      visual_tag: match[3].replace(/&/g, '_'),
      user_note: noteMatch?.[1]?.trim() ?? '',
    });
  }

  return {
    schema_version: 1,
    source: obsidianShaderToyFile,
    updated_at: updatedAt,
    total: entries.length,
    entries,
  };
}

function obsidianShaderNotesApi(): Plugin {
  return {
    name: 'shader-obsidian-notes-api',
    configureServer(server) {
      server.middlewares.use('/preview/api/obsidian-shader-notes', async (req, res) => {
        try {
          if (req.method !== 'GET') {
            sendJson(res, 405, { error: 'method_not_allowed' });
            return;
          }

          const [content, fileStat] = await Promise.all([
            readFile(obsidianShaderToyFile, 'utf8'),
            stat(obsidianShaderToyFile),
          ]);
          sendJson(res, 200, parseObsidianShaderNotes(content, fileStat.mtime.toISOString()));
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          sendJson(res, 500, { error: message, source: obsidianShaderToyFile });
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [obsidianShaderNotesApi()],
});
