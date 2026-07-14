import type { ShadertoyShader } from '@reindernijhoff/shadertoy';

type MediaMappingFunction = (shadertoyUrl: string) => string | string[] | undefined | null;

interface RenderPassInput {
  filepath?: string;
  type?: string;
  channel?: number;
}

interface PreviewRenderPass {
  code?: string;
  inputs?: RenderPassInput[];
  name?: string;
  type?: string;
}

type PreviewShader = ShadertoyShader & {
  renderpass?: PreviewRenderPass[];
};

interface TextureBinding {
  texture: WebGLTexture;
  width: number;
  height: number;
}

export interface ShaderSoundPlayerOptions {
  durationSeconds?: number;
  mediaMapping?: MediaMappingFunction;
  onStatus?: (message: string) => void;
}

export class ShaderSoundPlayer {
  private audioContext: AudioContext | null = null;
  private source: AudioBufferSourceNode | null = null;
  private cache = new Map<string, AudioBuffer>();
  private readonly durationSeconds: number;
  private readonly mediaMapping?: MediaMappingFunction;
  private readonly onStatus?: (message: string) => void;

  constructor(options: ShaderSoundPlayerOptions = {}) {
    this.durationSeconds = options.durationSeconds ?? 30;
    this.mediaMapping = options.mediaMapping;
    this.onStatus = options.onStatus;
  }

  hasSoundPass(shader: PreviewShader): boolean {
    return Boolean(shader.renderpass?.some((pass) => pass.type === 'sound'));
  }

  async play(shaderId: string, shader: PreviewShader): Promise<boolean> {
    const soundPass = shader.renderpass?.find((pass) => pass.type === 'sound');
    if (!soundPass) throw new Error('这个 shader 没有 sound pass。');

    this.stop();
    this.audioContext ??= new AudioContext();
    const audioContext = this.audioContext;
    const resumePromise = audioContext.state === 'suspended'
      ? audioContext.resume().catch(() => undefined)
      : Promise.resolve();

    const cacheKey = `${shaderId}:${this.durationSeconds}`;
    let buffer = this.cache.get(cacheKey);
    if (!buffer) {
      this.setStatus(`生成 ${this.durationSeconds}s 音频...`);
      buffer = await this.renderSoundBuffer(shader);
      this.cache.set(cacheKey, buffer);
    }

    this.setStatus('准备播放...');
    await this.waitForResume(resumePromise);
    if (audioContext.state !== 'running') {
      this.setStatus('音频已生成，请再点播放授权');
      return false;
    }

    this.source = audioContext.createBufferSource();
    this.source.buffer = buffer;
    this.source.connect(audioContext.destination);
    this.source.onended = () => {
      if (this.source) {
        this.source.disconnect();
        this.source = null;
        this.setStatus('声音已停止');
      }
    };
    this.source.start();
    this.setStatus('正在播放 sound pass');
    return true;
  }

  stop(): void {
    if (!this.source) return;
    try {
      this.source.stop();
    } catch {
      // Already stopped by the browser.
    }
    this.source.disconnect();
    this.source = null;
    this.setStatus('声音已停止');
  }

  destruct(): void {
    this.stop();
    this.cache.clear();
  }

  private setStatus(message: string): void {
    this.onStatus?.(message);
  }

  private async waitForResume(resumePromise: Promise<unknown>): Promise<void> {
    await Promise.race([
      resumePromise,
      new Promise((resolve) => {
        window.setTimeout(resolve, 1500);
      }),
    ]);
  }

  private async renderSoundBuffer(shader: PreviewShader): Promise<AudioBuffer> {
    const audioContext = this.audioContext;
    if (!audioContext) throw new Error('AudioContext 尚未初始化。');

    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      preserveDrawingBuffer: true,
      stencil: false,
    });
    if (!gl) throw new Error('当前浏览器没有可用的 WebGL2，无法生成 sound pass。');

    const sampleRate = 44100;
    const totalSamples = Math.floor(this.durationSeconds * sampleRate);
    const blockSize = Math.min(Math.max(1024, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number), 8192);
    canvas.width = blockSize;
    canvas.height = 1;

    const program = this.createProgram(gl, this.vertexShaderSource(), this.fragmentShaderSource(shader));
    const positionBuffer = gl.createBuffer();
    if (!positionBuffer) throw new Error('无法创建音频渲染顶点缓冲。');

    gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const positionLocation = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(program);

    const fallbackTexture = this.createFallbackTexture(gl);
    const textures = await this.loadSoundTextures(gl, shader, fallbackTexture);
    this.bindTextures(gl, program, textures);

    const iSampleRate = gl.getUniformLocation(program, 'iSampleRate');
    const iBlockOffset = gl.getUniformLocation(program, 'iBlockOffset');
    const iResolution = gl.getUniformLocation(program, 'iResolution');
    const iDate = gl.getUniformLocation(program, 'iDate');
    const iFrame = gl.getUniformLocation(program, 'iFrame');
    const iTime = gl.getUniformLocation(program, 'iTime');
    const iTimeDelta = gl.getUniformLocation(program, 'iTimeDelta');
    const iMouse = gl.getUniformLocation(program, 'iMouse');
    const iChannelResolution = gl.getUniformLocation(program, 'iChannelResolution[0]');
    const iChannelTime = gl.getUniformLocation(program, 'iChannelTime[0]');

    gl.uniform1f(iSampleRate, sampleRate);
    gl.uniform3f(iResolution, blockSize, 1, 1);
    gl.uniform1i(iFrame, 0);
    gl.uniform1f(iTime, 0);
    gl.uniform1f(iTimeDelta, 1 / 60);
    gl.uniform4f(iMouse, 0, 0, 0, 0);
    gl.uniform4fv(iDate, this.currentDateVector());
    gl.uniform3fv(iChannelResolution, new Float32Array(textures.flatMap((texture) => [texture.width, texture.height, 1])));
    gl.uniform1fv(iChannelTime, new Float32Array([0, 0, 0, 0]));

    const buffer = audioContext.createBuffer(2, totalSamples, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);
    const pixels = new Uint8Array(blockSize * 4);

    gl.viewport(0, 0, blockSize, 1);
    for (let offset = 0; offset < totalSamples; offset += blockSize) {
      const count = Math.min(blockSize, totalSamples - offset);
      gl.uniform1f(iBlockOffset, offset);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, blockSize, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      for (let index = 0; index < count; index += 1) {
        const pixel = index * 4;
        left[offset + index] = this.decodeSample(pixels[pixel], pixels[pixel + 1]);
        right[offset + index] = this.decodeSample(pixels[pixel + 2], pixels[pixel + 3]);
      }

      if (offset % (blockSize * 8) === 0) {
        const progress = Math.min(100, Math.round((offset / totalSamples) * 100));
        this.setStatus(`生成音频 ${progress}%`);
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
    }

    for (const texture of new Set(textures.map((binding) => binding.texture))) gl.deleteTexture(texture);
    gl.deleteProgram(program);
    gl.deleteBuffer(positionBuffer);

    this.setStatus('音频已生成');
    return buffer;
  }

  private vertexShaderSource(): string {
    return `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;
  }

  private fragmentShaderSource(shader: PreviewShader): string {
    const commonCode = shader.renderpass?.find((pass) => pass.type === 'common')?.code ?? '';
    const soundCode = shader.renderpass?.find((pass) => pass.type === 'sound')?.code ?? '';
    const code = `${commonCode}\n\n${soundCode}`;
    if (!/mainSound\s*\(/.test(code)) {
      throw new Error('sound pass 中没有找到 mainSound。');
    }

    return `#version 300 es
precision highp float;
precision highp int;

uniform float iSampleRate;
uniform float iBlockOffset;
uniform vec3 iResolution;
uniform float iTime;
uniform float iTimeDelta;
uniform int iFrame;
uniform vec4 iMouse;
uniform vec4 iDate;
uniform float iChannelTime[4];
uniform vec3 iChannelResolution[4];
uniform sampler2D iChannel0;
uniform sampler2D iChannel1;
uniform sampler2D iChannel2;
uniform sampler2D iChannel3;

out vec4 outColor;

#define texture2D texture
#define HW_PERFORMANCE 0

${code}

float encodeHighByte(float value) {
  return floor(value / 256.0) / 255.0;
}

float encodeLowByte(float value) {
  return mod(value, 256.0) / 255.0;
}

void main() {
  float sampleIndex = iBlockOffset + floor(gl_FragCoord.x);
  int samp = int(sampleIndex);
  float time = sampleIndex / iSampleRate;
  vec2 sound = clamp(mainSound(samp, time), -1.0, 1.0);
  vec2 encoded = floor((sound * 0.5 + 0.5) * 65535.0 + 0.5);
  outColor = vec4(
    encodeHighByte(encoded.x),
    encodeLowByte(encoded.x),
    encodeHighByte(encoded.y),
    encodeLowByte(encoded.y)
  );
}`;
  }

  private createProgram(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string): WebGLProgram {
    const vertex = this.compileShader(gl, gl.VERTEX_SHADER, vertexSource);
    const fragment = this.compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
    const program = gl.createProgram();
    if (!program) throw new Error('无法创建音频 shader program。');

    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);

    gl.deleteShader(vertex);
    gl.deleteShader(fragment);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      const log = gl.getProgramInfoLog(program) ?? 'unknown link error';
      gl.deleteProgram(program);
      throw new Error(`sound pass 链接失败: ${log}`);
    }

    return program;
  }

  private compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader {
    const shader = gl.createShader(type);
    if (!shader) throw new Error('无法创建音频 shader。');
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(shader) ?? 'unknown compile error';
      gl.deleteShader(shader);
      throw new Error(`sound pass 编译失败: ${log}`);
    }
    return shader;
  }

  private async loadSoundTextures(
    gl: WebGL2RenderingContext,
    shader: PreviewShader,
    fallback: TextureBinding,
  ): Promise<TextureBinding[]> {
    const bindings = [fallback, fallback, fallback, fallback];
    const soundPass = shader.renderpass?.find((pass) => pass.type === 'sound');
    for (const input of soundPass?.inputs ?? []) {
      const channel = input.channel ?? -1;
      if (channel < 0 || channel > 3 || input.type !== 'texture' || !input.filepath) continue;
      bindings[channel] = await this.loadTexture(gl, input.filepath).catch(() => fallback);
    }
    return bindings;
  }

  private bindTextures(gl: WebGL2RenderingContext, program: WebGLProgram, bindings: TextureBinding[]): void {
    for (let channel = 0; channel < 4; channel += 1) {
      gl.activeTexture(gl.TEXTURE0 + channel);
      gl.bindTexture(gl.TEXTURE_2D, bindings[channel].texture);
      gl.uniform1i(gl.getUniformLocation(program, `iChannel${channel}`), channel);
    }
  }

  private async loadTexture(gl: WebGL2RenderingContext, filepath: string): Promise<TextureBinding> {
    const url = this.resolveMediaUrl(filepath);
    const image = await this.loadImage(url);
    const texture = gl.createTexture();
    if (!texture) throw new Error('无法创建音频输入纹理。');

    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

    return { texture, width: image.naturalWidth || image.width, height: image.naturalHeight || image.height };
  }

  private resolveMediaUrl(filepath: string): string {
    const mapped = this.mediaMapping?.(filepath);
    if (typeof mapped === 'string') return mapped;
    return `https://www.shadertoy.com${filepath}`;
  }

  private async loadImage(url: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`音频输入纹理加载失败: ${url}`));
      image.src = url;
    });
  }

  private createFallbackTexture(gl: WebGL2RenderingContext): TextureBinding {
    const size = 256;
    const data = new Uint8Array(size * size * 4);
    let seed = 1;
    for (let index = 0; index < data.length; index += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const value = seed & 255;
      data[index] = value;
      data[index + 1] = (value * 37) & 255;
      data[index + 2] = (value * 73) & 255;
      data[index + 3] = 255;
    }

    const texture = gl.createTexture();
    if (!texture) throw new Error('无法创建音频 fallback 纹理。');
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);

    return { texture, width: size, height: size };
  }

  private decodeSample(high: number, low: number): number {
    return ((high * 256 + low) / 65535) * 2 - 1;
  }

  private currentDateVector(): Float32Array {
    const date = new Date();
    return new Float32Array([
      date.getFullYear(),
      date.getMonth() + 1,
      date.getDate(),
      date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds(),
    ]);
  }
}
