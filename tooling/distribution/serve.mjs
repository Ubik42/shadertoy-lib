import { createReadStream } from 'node:fs';
import { readFile, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { dirname, extname, isAbsolute, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const host = process.env.HOST || '127.0.0.1';
const port = Number.parseInt(process.env.PORT || '4178', 10);
const analysisRoot = 'curation/01-深读源文档/逐篇分析';
const indexPath = resolve(root, 'curation/02-知识系统/机器索引/shader-index.json');
const mimeTypes = new Map([
  ['.css', 'text/css; charset=utf-8'],
  ['.glsl', 'text/plain; charset=utf-8'],
  ['.html', 'text/html; charset=utf-8'],
  ['.ico', 'image/x-icon'],
  ['.jpeg', 'image/jpeg'],
  ['.jpg', 'image/jpeg'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.jsonl', 'application/x-ndjson; charset=utf-8'],
  ['.md', 'text/markdown; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.mp3', 'audio/mpeg'],
  ['.mp4', 'video/mp4'],
  ['.ogg', 'audio/ogg'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.txt', 'text/plain; charset=utf-8'],
  ['.wav', 'audio/wav'],
  ['.webm', 'video/webm'],
  ['.webp', 'image/webp'],
]);

let recordMapPromise;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function safeResolve(pathname) {
  const file = resolve(root, '.' + pathname);
  const rel = relative(root, file);
  if (rel.startsWith('..') || isAbsolute(rel)) throw new Error('path escapes package root');
  return file;
}

async function shaderRecords() {
  if (!recordMapPromise) {
    recordMapPromise = readFile(indexPath, 'utf8').then((content) => {
      const records = JSON.parse(content);
      return new Map(records.map((record) => [record.id, record]));
    });
  }
  return recordMapPromise;
}

function sectionEnd(lines, sectionStart) {
  const next = lines.findIndex((line, index) => index > sectionStart && /^##\s+/.test(line));
  return next === -1 ? lines.length : next;
}

function userNoteRange(lines) {
  const introStart = lines.findIndex((line) => line.trim() === '## 简介');
  if (introStart === -1) throw new Error('deep analysis is missing a ## 简介 section');
  const introEnd = sectionEnd(lines, introStart);
  const noteStart = lines.findIndex(
    (line, index) => index > introStart && index < introEnd && line.trim() === '### 用户笔记',
  );
  if (noteStart === -1) return { introEnd, noteStart, noteEnd: -1 };
  const noteEnd = lines.findIndex(
    (line, index) => index > noteStart && index < introEnd && /^#{1,3}\s+/.test(line),
  );
  return { introEnd, noteStart, noteEnd: noteEnd === -1 ? introEnd : noteEnd };
}

function readUserNote(markdown) {
  const lines = markdown.split(/\r?\n/);
  const range = userNoteRange(lines);
  return range.noteStart === -1 ? '' : lines.slice(range.noteStart + 1, range.noteEnd).join('\n').trim();
}

function writeUserNote(markdown, note) {
  const newline = markdown.includes('\r\n') ? '\r\n' : '\n';
  const lines = markdown.split(/\r?\n/);
  const range = userNoteRange(lines);
  const noteLines = note ? ['### 用户笔记', '', ...note.split(/\r?\n/), ''] : [];
  if (range.noteStart !== -1) {
    lines.splice(range.noteStart, range.noteEnd - range.noteStart, ...noteLines);
  } else if (noteLines.length > 0) {
    if (range.introEnd > 0 && lines[range.introEnd - 1] !== '') noteLines.unshift('');
    lines.splice(range.introEnd, 0, ...noteLines);
  }
  return lines.join(newline);
}

async function resolveAnalysis(id) {
  const record = (await shaderRecords()).get(id);
  if (!record?.document_path) throw new Error('shader was not found: ' + id);
  const normalized = record.document_path.replace(/\\/g, '/');
  if (!normalized.startsWith(analysisRoot + '/')) throw new Error('invalid deep-analysis path');
  return { record, file: safeResolve('/' + normalized) };
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 2 * 1024 * 1024) throw new Error('request body is too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function handleUserNotes(req, res, url) {
  if (req.method === 'GET') {
    const id = (url.searchParams.get('id') || '').trim();
    if (!id) throw new Error('shader id is required');
    const target = await resolveAnalysis(id);
    sendJson(res, 200, {
      id,
      note: readUserNote(await readFile(target.file, 'utf8')),
      document_path: target.record.document_path,
    });
    return;
  }

  if (req.method === 'PATCH' || req.method === 'POST' || req.method === 'PUT') {
    const payload = await readBody(req);
    const id = String(payload.id || '').trim();
    if (!id) throw new Error('shader id is required');
    const target = await resolveAnalysis(id);
    const note = String(payload.note || '').trim();
    const current = await readFile(target.file, 'utf8');
    const updated = writeUserNote(current, note);
    if (updated !== current) await writeFile(target.file, updated, 'utf8');
    sendJson(res, 200, { id, note, document_path: target.record.document_path });
    return;
  }

  sendJson(res, 405, { error: 'method_not_allowed' });
}

async function serveFile(req, res, pathname) {
  let file = safeResolve(pathname);
  let info;
  try {
    info = await stat(file);
    if (info.isDirectory()) {
      file = resolve(file, 'index.html');
      info = await stat(file);
    }
  } catch {
    sendJson(res, 404, { error: 'not_found', path: pathname });
    return;
  }

  const contentType = mimeTypes.get(extname(file).toLowerCase()) || 'application/octet-stream';
  const commonHeaders = {
    'Accept-Ranges': 'bytes',
    'Content-Type': contentType,
    'Cache-Control': /\.(?:json|jsonl|md|glsl)$/.test(file) ? 'no-cache' : 'public, max-age=3600',
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');

  if (range) {
    const start = range[1] ? Number.parseInt(range[1], 10) : 0;
    const end = range[2] ? Number.parseInt(range[2], 10) : info.size - 1;
    if (start > end || end >= info.size) {
      res.writeHead(416, { 'Content-Range': 'bytes */' + info.size });
      res.end();
      return;
    }
    res.writeHead(206, {
      ...commonHeaders,
      'Content-Length': end - start + 1,
      'Content-Range': 'bytes ' + start + '-' + end + '/' + info.size,
    });
    if (req.method === 'HEAD') {
      res.end();
    } else {
      createReadStream(file, { start, end }).pipe(res);
    }
    return;
  }

  res.writeHead(200, { ...commonHeaders, 'Content-Length': info.size });
  if (req.method === 'HEAD') {
    res.end();
  } else {
    createReadStream(file).pipe(res);
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://' + host);
    if (url.pathname === '/') {
      res.writeHead(302, { Location: '/preview/' });
      res.end();
      return;
    }
    if (url.pathname === '/preview') {
      res.writeHead(302, { Location: '/preview/' });
      res.end();
      return;
    }
    if (url.pathname === '/preview/api/user-notes') {
      await handleUserNotes(req, res, url);
      return;
    }
    await serveFile(req, res, decodeURIComponent(url.pathname));
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : String(error) });
  }
});

server.listen(port, host, () => {
  process.stdout.write('Shadertoy Learning Kit: http://' + host + ':' + port + '/preview/\n');
});
