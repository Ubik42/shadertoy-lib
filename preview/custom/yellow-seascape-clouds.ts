const canvas = document.querySelector<HTMLCanvasElement>('#shader-canvas');
const statusElement = document.querySelector<HTMLElement>('#render-status');

if (!canvas || !statusElement) {
  throw new Error('Preview canvas or status element is missing.');
}

declare global {
  interface Window {
    __yellowSeascapeReady?: { ok: boolean; message: string };
  }
}

const vertexSource = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentSource = `
precision highp float;

uniform vec3 iResolution;
uniform float iTime;

const int NUM_STEPS = 32;
const float PI = 3.14159265359;
const float EPSILON = 1e-3;
#define EPSILON_NRM (0.09 / iResolution.x)

const int ITER_GEOMETRY = 3;
const int ITER_FRAGMENT = 5;
const float SEA_HEIGHT = 0.6;
const float SEA_CHOPPY = 4.0;
const float SEA_SPEED = 0.55;
const float SEA_FREQ = 0.16;
const vec3 SEA_BASE = vec3(0.24, 0.14, 0.025);
const vec3 SEA_WATER_COLOR = vec3(1.0, 0.70, 0.13) * 0.78;
#define SEA_TIME (1.0 + iTime * SEA_SPEED)
const mat2 octave_m = mat2(1.6, 1.2, -1.2, 1.6);

float hash(vec2 p) {
  float h = dot(p, vec2(127.1, 311.7));
  return fract(sin(h) * 43758.5453123);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return -1.0 + 2.0 * mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.52;
  for (int i = 0; i < 5; i++) {
    value += amplitude * (noise2(p) * 0.5 + 0.5);
    p = octave_m * p + vec2(7.1, 3.4);
    amplitude *= 0.52;
  }
  return value;
}

vec3 sunDirection() {
  return normalize(vec3(-0.35, 0.58, 0.73));
}

float diffuse(vec3 n, vec3 l, float p) {
  return pow(dot(n, l) * 0.4 + 0.6, p);
}

float specular(vec3 n, vec3 l, vec3 e, float s) {
  float nrm = (s + 8.0) / (PI * 8.0);
  return pow(max(dot(reflect(e, n), l), 0.0), s) * nrm;
}

float cloudMask(vec3 rd) {
  float vertical = smoothstep(0.0, 0.18, rd.y) * (1.0 - smoothstep(0.70, 0.96, rd.y));
  if (vertical <= 0.0) return 0.0;

  vec2 plane = rd.xz / max(rd.y + 0.24, 0.08);
  plane *= 0.56;
  plane += vec2(iTime * 0.016, -iTime * 0.006);

  float body = fbm(plane);
  float detail = fbm(plane * 3.15 + vec2(14.2, -3.8));
  float wisps = fbm(plane * 8.0 + 19.0);
  float cloud = smoothstep(0.48, 0.70, body + detail * 0.30);
  cloud += smoothstep(0.62, 0.86, detail + wisps * 0.24) * 0.26;
  cloud += smoothstep(0.50, 0.64, body) * 0.08;
  return clamp(cloud * vertical, 0.0, 1.0);
}

vec3 getSkyColor(vec3 rd) {
  vec3 sun = sunDirection();
  float y = clamp(rd.y, 0.0, 1.0);
  vec3 horizon = vec3(1.0, 0.61, 0.26);
  vec3 zenith = vec3(0.34, 0.52, 0.84);
  vec3 sky = mix(horizon, zenith, pow(y, 0.42));

  float sunCore = max(dot(rd, sun), 0.0);
  sky += vec3(1.0, 0.57, 0.18) * pow(sunCore, 8.0) * 0.22;
  sky += vec3(1.0, 0.88, 0.58) * pow(sunCore, 240.0) * 1.35;

  float clouds = cloudMask(rd);
  vec3 cloudShade = mix(vec3(0.72, 0.45, 0.22), vec3(1.0, 0.95, 0.74), clamp(y * 2.3, 0.0, 1.0));
  float cloudLight = 0.62 + 0.38 * pow(max(dot(rd, sun), 0.0), 3.0);
  sky = mix(sky, cloudShade * cloudLight + vec3(0.12, 0.08, 0.03), clouds * 0.9);

  float haze = exp(-max(rd.y, 0.0) * 6.5);
  sky = mix(sky, vec3(0.95, 0.63, 0.30), haze * 0.16);
  return sky;
}

float seaOctave(vec2 uv, float choppy) {
  uv += noise2(uv);
  vec2 wv = 1.0 - abs(sin(uv));
  vec2 swv = abs(cos(uv));
  wv = mix(wv, swv, wv);
  return pow(1.0 - pow(wv.x * wv.y, 0.65), choppy);
}

float map(vec3 p) {
  float freq = SEA_FREQ;
  float amp = SEA_HEIGHT;
  float choppy = SEA_CHOPPY;
  vec2 uv = p.xz;
  uv.x *= 0.75;

  float h = 0.0;
  for (int i = 0; i < ITER_GEOMETRY; i++) {
    float d = seaOctave((uv + SEA_TIME) * freq, choppy);
    d += seaOctave((uv - SEA_TIME) * freq, choppy);
    h += d * amp;
    uv *= octave_m;
    freq *= 1.9;
    amp *= 0.22;
    choppy = mix(choppy, 1.0, 0.2);
  }
  return p.y - h;
}

float mapDetailed(vec3 p) {
  float freq = SEA_FREQ;
  float amp = SEA_HEIGHT;
  float choppy = SEA_CHOPPY;
  vec2 uv = p.xz;
  uv.x *= 0.75;

  float h = 0.0;
  for (int i = 0; i < ITER_FRAGMENT; i++) {
    float d = seaOctave((uv + SEA_TIME) * freq, choppy);
    d += seaOctave((uv - SEA_TIME) * freq, choppy);
    h += d * amp;
    uv *= octave_m;
    freq *= 1.9;
    amp *= 0.22;
    choppy = mix(choppy, 1.0, 0.2);
  }
  return p.y - h;
}

vec3 getSeaColor(vec3 p, vec3 n, vec3 l, vec3 eye, vec3 dist) {
  float fresnel = clamp(1.0 - dot(n, -eye), 0.0, 1.0);
  fresnel = min(fresnel * fresnel * fresnel, 0.55);

  vec3 reflected = getSkyColor(reflect(eye, n));
  vec3 refracted = SEA_BASE + diffuse(n, l, 72.0) * SEA_WATER_COLOR * 0.18;
  vec3 color = mix(refracted, reflected, fresnel);

  float atten = max(1.0 - dot(dist, dist) * 0.001, 0.0);
  color += SEA_WATER_COLOR * (p.y - SEA_HEIGHT) * 0.22 * atten;
  color += vec3(1.0, 0.72, 0.21) * specular(n, l, eye, 520.0 * inversesqrt(dot(dist, dist) + 0.001));

  return color;
}

vec3 getNormal(vec3 p, float eps) {
  vec3 n;
  n.y = mapDetailed(p);
  n.x = mapDetailed(vec3(p.x + eps, p.y, p.z)) - n.y;
  n.z = mapDetailed(vec3(p.x, p.y, p.z + eps)) - n.y;
  n.y = eps;
  return normalize(n);
}

float heightMapTracing(vec3 ori, vec3 dir, out vec3 p) {
  float tm = 0.0;
  float tx = 1000.0;
  float hx = map(ori + dir * tx);
  if (hx > 0.0) {
    p = ori + dir * tx;
    return tx;
  }

  float hm = map(ori);
  for (int i = 0; i < NUM_STEPS; i++) {
    float tmid = mix(tm, tx, hm / (hm - hx));
    p = ori + dir * tmid;
    float hmid = map(p);
    if (hmid < 0.0) {
      tx = tmid;
      hx = hmid;
    } else {
      tm = tmid;
      hm = hmid;
    }
    if (abs(hmid) < EPSILON) break;
  }
  return mix(tm, tx, hm / (hm - hx));
}

mat3 fixedCamera(vec3 ro, vec3 ta) {
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = normalize(cross(uu, ww));
  return mat3(uu, vv, ww);
}

vec3 renderPixel(vec2 fragCoord) {
  vec2 uv = fragCoord / iResolution.xy;
  uv = uv * 2.0 - 1.0;
  uv.x *= iResolution.x / iResolution.y;

  vec3 ori = vec3(0.0, 3.15, 5.8);
  vec3 target = vec3(0.0, 0.95, -12.0);
  mat3 cam = fixedCamera(ori, target);
  vec3 dir = normalize(cam * normalize(vec3(uv, 1.85)));
  dir.y += length(uv) * 0.025;
  dir = normalize(dir);

  vec3 sky = getSkyColor(dir);
  vec3 p;
  heightMapTracing(ori, dir, p);
  vec3 dist = p - ori;
  vec3 n = getNormal(p, dot(dist, dist) * EPSILON_NRM);
  vec3 light = sunDirection();
  vec3 sea = getSeaColor(p, n, light, dir, dist);

  float seaBlend = pow(smoothstep(0.015, -0.035, dir.y), 0.24);
  vec3 color = mix(sky, sea, seaBlend);
  color *= vec3(1.04, 0.96, 0.84);
  color = pow(max(color, 0.0), vec3(0.62));
  return color;
}

void main() {
  vec3 color = renderPixel(gl_FragCoord.xy);
  gl_FragColor = vec4(color, 1.0);
}
`;

function setStatus(message: string, ready = false): void {
  statusElement.textContent = message;
  statusElement.classList.toggle('is-ready', ready);
  window.__yellowSeascapeReady = { ok: ready, message };
}

const gl = canvas.getContext('webgl', {
  alpha: false,
  antialias: false,
  depth: false,
  preserveDrawingBuffer: true,
});

if (!gl) {
  setStatus('WebGL is not available in this browser.');
  throw new Error('WebGL is not available.');
}

function compileShader(type: number, source: string): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Failed to create shader.');

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error.';
    gl.deleteShader(shader);
    throw new Error(log);
  }

  return shader;
}

function createProgram(): WebGLProgram {
  const vertex = compileShader(gl.VERTEX_SHADER, vertexSource);
  const fragment = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) throw new Error('Failed to create WebGL program.');

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(program) || 'Unknown WebGL link error.';
    gl.deleteProgram(program);
    throw new Error(log);
  }

  return program;
}

let program: WebGLProgram;

try {
  program = createProgram();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  setStatus(`Shader compile failed:\n${message}`);
  throw error;
}

const positionLocation = gl.getAttribLocation(program, 'position');
const resolutionLocation = gl.getUniformLocation(program, 'iResolution');
const timeLocation = gl.getUniformLocation(program, 'iTime');
const buffer = gl.createBuffer();

if (!buffer || positionLocation < 0 || !resolutionLocation || !timeLocation) {
  setStatus('Failed to bind shader uniforms or attributes.');
  throw new Error('Failed to bind shader uniforms or attributes.');
}

gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.useProgram(program);
gl.enableVertexAttribArray(positionLocation);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

function resizeCanvas(): void {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const rect = canvas.getBoundingClientRect();
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
    gl.viewport(0, 0, width, height);
  }
}

const startedAt = performance.now();
let readyAnnounced = false;

function render(now: number): void {
  resizeCanvas();
  const time = (now - startedAt) / 1000;
  gl.useProgram(program);
  gl.uniform3f(resolutionLocation, canvas.width, canvas.height, 1);
  gl.uniform1f(timeLocation, time);
  gl.drawArrays(gl.TRIANGLES, 0, 3);

  if (!readyAnnounced && time > 0.5) {
    readyAnnounced = true;
    setStatus('Rendering: fixed camera, yellow sea, procedural clouds.', true);
  }

  window.requestAnimationFrame(render);
}

window.addEventListener('resize', resizeCanvas);
setStatus('Compiling shader...');
window.requestAnimationFrame(render);

export {};
