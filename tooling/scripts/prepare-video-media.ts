import { execFile } from 'node:child_process';
import { readdir, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, resolve } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const require = createRequire(import.meta.url);
const ffmpegPath = require('ffmpeg-static') as string | null;
const repoRoot = process.cwd();
const mediaDir = resolve(repoRoot, 'assets/love-top-1000/_media/media/a');

async function fileMtime(path: string): Promise<number> {
  return stat(path).then((value) => value.mtimeMs).catch(() => 0);
}

async function main(): Promise<void> {
  if (!ffmpegPath) throw new Error('ffmpeg-static did not provide a binary for this platform.');

  const sources = (await readdir(mediaDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && extname(entry.name).toLowerCase() === '.ogv')
    .map((entry) => resolve(mediaDir, entry.name));

  let converted = 0;
  let reused = 0;
  for (const source of sources) {
    const destination = source.slice(0, -extname(source).length) + '.webm';
    if (await fileMtime(destination) >= await fileMtime(source)) {
      reused += 1;
      continue;
    }

    await execFileAsync(ffmpegPath, [
      '-y',
      '-hide_banner',
      '-loglevel', 'error',
      '-i', source,
      '-map', '0:v:0',
      '-c:v', 'libvpx-vp9',
      '-crf', '30',
      '-b:v', '0',
      '-pix_fmt', 'yuv420p',
      '-an',
      '-deadline', 'good',
      '-cpu-used', '2',
      destination,
    ]);

    if (await fileMtime(destination) === 0) {
      throw new Error('Video compatibility output was not created: ' + destination);
    }
    converted += 1;
  }

  console.log(`[media:video-compat] ogv=${sources.length} converted=${converted} reused=${reused}`);
}

main().catch((error) => {
  console.error('[media:video-compat:fatal]', error);
  process.exitCode = 1;
});
