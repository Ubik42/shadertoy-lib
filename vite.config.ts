import { readFile, stat } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';

interface ObsidianShaderNoteEntry {
  sequence: number;
  title: string;
  visual_tag: string;
  user_note: string;
}

interface ObsidianShaderLearningEntry {
  sequence: number;
  title: string;
  learning_tag: string;
  user_note: string;
}

interface ObsidianShaderNotesFile {
  schema_version: 1;
  source: string;
  updated_at: string;
  total: number;
  entries: ObsidianShaderNoteEntry[];
  learning_total: number;
  learning_entries: ObsidianShaderLearningEntry[];
}

const obsidianShaderToyFile = 'D:/Obsidian/3D/TA/渲染TA/ShaderToy.md';

function sendJson(res: import('node:http').ServerResponse, status: number, payload: unknown): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function parseTaggedBlock(content: string, start: string, end: string): Array<{
  sequence: number;
  title: string;
  tag: string;
  user_note: string;
}> {
  const startIndex = content.indexOf(start);
  const endIndex = content.indexOf(end);
  const block = startIndex >= 0 && endIndex > startIndex
    ? content.slice(startIndex + start.length, endIndex)
    : '';

  const entries: Array<{
    sequence: number;
    title: string;
    tag: string;
    user_note: string;
  }> = [];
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
      tag: match[3].replace(/&/g, '_'),
      user_note: noteMatch?.[1]?.trim() ?? '',
    });
  }

  return entries;
}

function parseObsidianShaderNotes(content: string, updatedAt: string): ObsidianShaderNotesFile {
  const visualEntries = parseTaggedBlock(
    content,
    '<!-- shadertoy-manual-visual-tags:start -->',
    '<!-- shadertoy-manual-visual-tags:end -->',
  );
  const learningEntries = parseTaggedBlock(
    content,
    '<!-- shadertoy-manual-learning-tags:start -->',
    '<!-- shadertoy-manual-learning-tags:end -->',
  );

  return {
    schema_version: 1,
    source: obsidianShaderToyFile,
    updated_at: updatedAt,
    total: visualEntries.length,
    entries: visualEntries.map((entry) => ({
      sequence: entry.sequence,
      title: entry.title,
      visual_tag: entry.tag,
      user_note: entry.user_note,
    })),
    learning_total: learningEntries.length,
    learning_entries: learningEntries.map((entry) => ({
      sequence: entry.sequence,
      title: entry.title,
      learning_tag: entry.tag,
      user_note: entry.user_note,
    })),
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
