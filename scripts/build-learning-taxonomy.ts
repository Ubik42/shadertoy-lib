import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { KnowledgeRecord } from '../src/knowledge/search.js';

interface TaxonomyNode {
  id: string;
  label: string;
  children?: TaxonomyNode[];
}

interface LearningTaxonomyFile {
  schema_version: number;
  name: string;
  description: string;
  roots: TaxonomyNode[];
}

interface FlatNode {
  id: string;
  path: string;
  label: string;
  label_path: string;
  depth: number;
  parent_path?: string;
  children: string[];
}

interface ExistingTaxonomyRecord {
  id: string;
  primary_visual_path: string;
  primary_visual_label_path: string;
  secondary_paths: string[];
  secondary_label_paths: string[];
  all_paths: string[];
  confidence: number;
}

interface ExistingTaxonomyFile {
  total: number;
  records: ExistingTaxonomyRecord[];
}

interface OverrideRecord {
  id: string;
  primary_learning_path: string;
  secondary_learning_paths?: string[];
  note?: string;
}

interface OverrideFile {
  schema_version: number;
  overrides: OverrideRecord[];
}

interface MatchSignal {
  pattern: RegExp;
  label: string;
  weight: number;
}

interface LearningRule {
  path: string;
  signals?: MatchSignal[];
  topicBoosts?: string[];
  taxonomyBoosts?: string[];
  passBoosts?: string[];
  inputBoosts?: string[];
  statusBoosts?: string[];
}

interface LearningRuleResult {
  path: string;
  score: number;
  matched_terms: string[];
}

interface ClassifiedLearningRecord {
  id: string;
  sequence: number;
  name: string;
  zh_subtitle?: string;
  author: string;
  likes: number | null;
  source_url: string;
  document_path: string;
  primary_learning_path: string;
  primary_learning_label_path: string;
  secondary_learning_paths: string[];
  secondary_learning_label_paths: string[];
  all_learning_paths: string[];
  stage: string;
  difficulty: string;
  confidence: number;
  manual_override: boolean;
  override_note?: string;
  source_visual_path?: string;
  source_visual_label_path?: string;
  evidence: {
    score: number;
    matched_terms: string[];
    topics: string[];
    shadertoy_tags: string[];
    taxonomy_paths: string[];
    pass_types: Record<string, number>;
    input_types: Record<string, number>;
    preview_capability?: string;
    deep_status?: string;
  };
}

interface ReviewQueueRecord {
  id: string;
  sequence: number;
  name: string;
  zh_subtitle?: string;
  priority: 'P0' | 'P1' | 'P2';
  score: number;
  primary_learning_label_path: string;
  confidence: number;
  reasons: string[];
  source_url: string;
  document_path: string;
}

const repoRoot = resolve(process.cwd());
const shaderIndexFile = resolve(repoRoot, 'curation/knowledge/generated/shader-index.json');
const existingTaxonomyFile = resolve(repoRoot, 'curation/knowledge/generated/shader-taxonomy.json');
const learningTaxonomyFile = resolve(repoRoot, 'curation/knowledge/learning-taxonomy-v1.json');
const overrideFile = resolve(repoRoot, 'curation/knowledge/learning-classification-overrides.json');
const learningOutFile = resolve(repoRoot, 'curation/knowledge/generated/shader-learning-taxonomy.json');
const treeOutFile = resolve(repoRoot, 'curation/knowledge/generated/learning-taxonomy-tree.json');
const mapOutFile = resolve(repoRoot, 'curation/knowledge/learning-taxonomy-map.md');
const reviewJsonFile = resolve(repoRoot, 'reports/learning-taxonomy-review-queue.json');
const reviewMdFile = resolve(repoRoot, 'docs/learning-taxonomy-review-queue.md');

const learningRules: LearningRule[] = [
  rule('learning.foundation.shader-basics', 26, ['坐标|时间|颜色|调色|palette|iTime|iResolution|uv|fragCoord|color ramp|gradient'], ['shader-fundamentals']),
  rule('learning.foundation.two-d-shapes-text', 30, ['2D SDF|二维 SDF|sdCircle|sdBox|glyph|font|text|字体|文字|数字|runes'], ['shader-fundamentals', 'interaction-game-ui'], ['visual.ui-game-education.font-text', 'technique.geometry.two-d-sdf']),
  rule('learning.foundation.noise-patterns', 20, ['hash|random|noise|fbm|voronoi|truchet|tiling|pattern|噪声|随机|平铺|程序纹理'], ['procedural-noise', 'patterns-geometry'], ['technique.procedural-signal', 'visual.abstract-pattern.tiling-voronoi', 'visual.abstract-pattern.noise-texture']),
  rule('learning.foundation.reference-tutorial', 44, ['tutorial|lesson|reference|introduction|basic|presentation|learn|教程|课件|函数|技法图鉴|utility'], ['shader-fundamentals'], ['visual.ui-game-education.tutorial-reference']),

  rule('learning.geometry-space.sdf-raymarching', 34, ['raymarch|sphere.?trac|sdf|distance field|距离场|map\\s*\\('], ['raymarching-sdf'], ['technique.geometry.sdf-raymarching']),
  rule('learning.geometry-space.heightfield-terrain', 38, ['heightfield|height map|terrain|sea_octave|water|ocean|地形|高度场|海面|水体'], ['water-terrain-nature'], ['technique.geometry.heightfield', 'visual.nature.water', 'visual.nature.terrain']),
  rule('learning.geometry-space.analytic-intersection', 44, ['intersect|analytic|bilinear|box\\s*\\(|plane intersection|解析求交|视差感|空间层次'], [], ['technique.geometry.analytic-intersection']),
  rule('learning.geometry-space.fractal-folding', 38, ['fractal|fold|menger|mandel|julia|kleinian|kali|ifs|分形|折叠'], ['fractal-folding'], ['technique.procedural-signal.fractal-folding', 'visual.abstract-pattern.fractal']),
  rule('learning.geometry-space.voxel-grid', 38, ['voxel|DDA|grid traversal|体素|网格遍历'], [], ['technique.geometry.voxel-grid']),
  rule('learning.geometry-space.curves-skeletons', 34, ['bezier|curve|segment|skeleton|bone|mocap|animation|曲线|线段|骨架|动作'], [], ['technique.geometry.curve-segment', 'visual.organic-character.skeleton-motion']),

  rule('learning.material-light.normal-shadow-ao', 28, ['normal|shadow|ambient occlusion|\\bAO\\b|soft shadow|法线|阴影|遮蔽'], ['lighting-materials'], ['technique.rendering-material.normal-shadow-ao']),
  rule('learning.material-light.reflection-refraction-transparency', 42, ['reflection|refraction|fresnel|transparent|translucent|glass|crystal|water drop|droplet|reflect|refract|反射|折射|透明|半透明|水滴|玻璃'], ['lighting-materials'], ['technique.rendering-material.reflection-refraction-fresnel', 'visual.material-object.glass-crystal-gem']),
  rule('learning.material-light.pbr-brdf', 42, ['PBR|BRDF|GGX|microfacet|roughness|metallic|importance sampling|重要性采样|金属'], ['lighting-materials', 'path-tracing'], ['technique.rendering-material.pbr-brdf', 'visual.material-object.metal-pbr']),
  rule('learning.material-light.sss-organic', 42, ['subsurface|\\bSSS\\b|skin|wax|snail|organic|translucency|次表面|皮肤|蜡质|有机|湿润'], ['lighting-materials'], ['technique.rendering-material.subsurface-scattering', 'visual.material-object.wax-skin-sss', 'visual.organic-character']),
  rule('learning.material-light.volumetric-clouds', 52, ['volumetric|cloud|fog|smoke|density|scattering|体积|云|雾|密度|散射'], ['volumetric-clouds'], ['technique.rendering-material.volumetric-rendering', 'visual.nature.sky-atmosphere']),
  rule('learning.material-light.path-tracing', 46, ['path.?trac|monte.?carlo|bounce|denois|global illumination|路径追踪|全局光照'], ['path-tracing'], ['technique.rendering-material.path-tracing']),

  rule('learning.state-systems.multi-pass-feedback', 24, ['multi.?pass|buffer [a-d]|feedback|previous frame|texelFetch|多 pass|反馈|上一帧'], ['multi-pass-feedback'], ['technique.state-simulation.multi-pass', 'technique.state-simulation.feedback-buffer'], ['buffer']),
  rule('learning.state-systems.simulation-fluid', 52, ['fluid|advection|velocity|pressure|navier|reaction.?diffusion|流体|速度场|压力场|反应扩散'], ['simulation-fluid'], ['technique.state-simulation.fluid', 'technique.state-simulation.reaction-diffusion']),
  rule('learning.state-systems.particles-ca', 38, ['particle|particles|cellular automata|game of life|粒子|元胞自动机'], ['simulation-fluid'], ['technique.state-simulation.particles', 'technique.state-simulation.cellular-automata']),
  rule('learning.state-systems.audio-visual', 42, ['music|musicstream|FFT|spectrum|sound pass|mainSound|audio|音频|频谱|声音'], ['audio-sound'], ['technique.media-input.music-fft', 'technique.media-input.sound-pass'], ['sound'], ['music', 'musicstream', 'mic']),
  rule('learning.state-systems.interaction-game-ui', 38, ['keyboard|mouse|iMouse|game|UI|GUI|menu|button|interactive|键盘|鼠标|游戏|交互|界面'], ['interaction-game-ui'], ['visual.ui-game-education.game', 'visual.ui-game-education.icon-interface', 'visual.ui-game-education.interaction-demo'], [], ['keyboard']),
  rule('learning.state-systems.media-volume-input', 16, ['video|webcam|cubemap|volume|sampler3D|视频|摄像头|体积资源|外部输入'], [], ['technique.media-input.video', 'technique.media-input.mic-webcam', 'technique.media-input.cubemap'], [], ['video', 'webcam', 'mic', 'volume']),

  rule('learning.composition-style.nature-environment', 24, ['sea|ocean|water|terrain|mountain|forest|grass|cloud|sky|aurora|自然|水体|地形|天空|植被'], ['water-terrain-nature', 'volumetric-clouds'], ['visual.nature']),
  rule('learning.composition-style.character-organic', 24, ['character|creature|animal|human|face|snail|cell|organic|角色|生物|人物|细胞'], [], ['visual.organic-character']),
  rule('learning.composition-style.architecture-mechanical', 24, ['city|building|room|corridor|machine|gear|architecture|mechanical|建筑|城市|机械'], [], ['visual.material-object.architecture-city-interior', 'visual.material-object.mechanical-device']),
  rule('learning.composition-style.abstract-demoscene', 22, ['abstract|demoscene|neon|glow|kaleidoscope|fractal|orb|抽象|霓虹|发光'], ['space-energy'], ['visual.abstract-pattern', 'visual.cosmic-sci-fi.energy-laser-plasma']),
  rule('learning.composition-style.postprocess-stylization', 26, ['postprocess|blur|bokeh|bloom|CRT|VHS|glitch|watercolor|sketch|tone.?map|后处理|风格化|故障|素描'], ['postprocessing'], ['visual.postprocess-media', 'technique.postprocess']),

  rule('learning.engineering.optimization-codegolf', 32, ['fast|performance|optimization|code.?golf|chars|\\b4k\\b|短代码|优化|性能'], ['optimization-code-golf']),
  rule('learning.engineering.large-case-study', 22, ['complete|full|large|pipeline|完整案例|大型|工程'], [], ['learning.advanced']),
  rule('learning.engineering.runtime-limitations', 28, ['missing media|preview issue|local_preview_issue|visual-only|黑屏|白屏|权限|媒体缺失'], [], ['runtime.missing-media', 'runtime.visual-only', 'runtime.preview-issue']),
  rule('learning.engineering.rights-reuse', 26, ['restricted|copyright|CC BY-NC-SA|noncommercial|rights|版权|复用限制'], [], ['learning.rights-limited']),
];

function rule(
  path: string,
  weight: number,
  signalSources: string[] = [],
  topicBoosts: string[] = [],
  taxonomyBoosts: string[] = [],
  passBoosts: string[] = [],
  inputBoosts: string[] = [],
): LearningRule {
  return {
    path,
    signals: signalSources.map((source) => ({
      pattern: new RegExp(source, 'i'),
      label: signalLabel(source),
      weight,
    })),
    topicBoosts,
    taxonomyBoosts,
    passBoosts,
    inputBoosts,
  };
}

function signalLabel(source: string): string {
  return source
    .replace(/\\b/g, '')
    .replace(/\\s\*/g, ' ')
    .replace(/\\s\+/g, ' ')
    .replace(/\\s/g, ' ')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\.\?/g, '')
    .replace(/[?*]/g, '')
    .replace(/\\/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function flattenTaxonomy(taxonomy: LearningTaxonomyFile): Map<string, FlatNode> {
  const out = new Map<string, FlatNode>();

  function visit(node: TaxonomyNode, parents: TaxonomyNode[]): void {
    const path = [...parents.map((item) => item.id), node.id].join('.');
    const labelPath = [...parents.map((item) => item.label), node.label].join(' > ');
    out.set(path, {
      id: node.id,
      path,
      label: node.label,
      label_path: labelPath,
      depth: parents.length,
      parent_path: parents.length ? parents.map((item) => item.id).join('.') : undefined,
      children: (node.children ?? []).map((child) => `${path}.${child.id}`),
    });
    for (const child of node.children ?? []) visit(child, [...parents, node]);
  }

  for (const root of taxonomy.roots) visit(root, []);
  return out;
}

function haystack(record: KnowledgeRecord): string {
  return [
    record.name,
    record.zh_subtitle ?? '',
    record.original_description,
    record.visual_summary,
    record.code_understanding,
    record.rewritten_summary,
    ...(record.reusable_tips ?? []),
    ...(record.limitations ?? []),
    ...(record.shadertoy_tags ?? []),
    ...(record.topics ?? []),
    record.deep_status ?? '',
  ].join('\n');
}

function taxonomyPaths(record: ExistingTaxonomyRecord | undefined): string[] {
  return [...new Set([record?.primary_visual_path, ...(record?.secondary_paths ?? []), ...(record?.all_paths ?? [])].filter(Boolean) as string[])];
}

function scoreRule(ruleItem: LearningRule, record: KnowledgeRecord, text: string, paths: string[]): LearningRuleResult {
  let score = 0;
  const matched = new Set<string>();

  for (const signal of ruleItem.signals ?? []) {
    if (!signal.pattern.test(text)) continue;
    score += signal.weight;
    matched.add(signal.label);
  }

  for (const topic of ruleItem.topicBoosts ?? []) {
    if ((record.topics ?? []).includes(topic)) {
      score += 14;
      matched.add(`topic:${topic}`);
    }
  }

  for (const boostPath of ruleItem.taxonomyBoosts ?? []) {
    if (paths.some((path) => path === boostPath || path.startsWith(`${boostPath}.`))) {
      score += 16;
      matched.add(`taxonomy:${boostPath}`);
    }
  }

  for (const passType of ruleItem.passBoosts ?? []) {
    if ((record.pass_types?.[passType] ?? 0) > 0) {
      score += 18;
      matched.add(`pass:${passType}`);
    }
  }

  for (const inputType of ruleItem.inputBoosts ?? []) {
    if ((record.input_types?.[inputType] ?? 0) > 0) {
      score += 18;
      matched.add(`input:${inputType}`);
    }
  }

  return { path: ruleItem.path, score, matched_terms: [...matched].sort() };
}

function scoreRecord(record: KnowledgeRecord, existing: ExistingTaxonomyRecord | undefined): LearningRuleResult[] {
  const text = haystack(record);
  const paths = taxonomyPaths(existing);
  return learningRules
    .map((item) => scoreRule(item, record, text, paths))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
}

function fallbackPath(existing: ExistingTaxonomyRecord | undefined): string {
  const paths = taxonomyPaths(existing);
  if (paths.some((path) => path.startsWith('visual.nature'))) return 'learning.composition-style.nature-environment';
  if (paths.some((path) => path.startsWith('visual.organic-character'))) return 'learning.composition-style.character-organic';
  if (paths.some((path) => path.startsWith('visual.material-object.architecture') || path.startsWith('visual.material-object.mechanical'))) {
    return 'learning.composition-style.architecture-mechanical';
  }
  if (paths.some((path) => path.startsWith('visual.postprocess-media'))) return 'learning.composition-style.postprocess-stylization';
  if (paths.some((path) => path.startsWith('visual.abstract-pattern') || path.startsWith('visual.cosmic-sci-fi'))) {
    return 'learning.composition-style.abstract-demoscene';
  }
  return 'learning.foundation.shader-basics';
}

function labelFor(nodeByPath: Map<string, FlatNode>, path: string): string {
  return nodeByPath.get(path)?.label_path ?? path;
}

function stageFor(path: string): string {
  if (path.startsWith('learning.foundation')) return 'L0 入门与基础';
  if (path.startsWith('learning.geometry-space')) return 'L1 几何与空间';
  if (path.startsWith('learning.material-light')) return 'L2 材质与光照';
  if (path.startsWith('learning.state-systems')) return 'L3 状态系统';
  if (path.startsWith('learning.composition-style')) return 'L2 场景与风格';
  return 'L4 工程与复用';
}

function difficultyFor(record: KnowledgeRecord, paths: string[], confidence: number): string {
  const passTypes = record.pass_types ?? {};
  if (paths.some((path) => path.includes('path-tracing') || path.includes('large-case-study')) || (passTypes.buffer ?? 0) >= 3) {
    return 'advanced';
  }
  if (paths.some((path) => path.startsWith('learning.state-systems') || path.includes('volumetric') || path.includes('pbr-brdf'))) {
    return 'intermediate-plus';
  }
  if (confidence < 0.6 || (record.deep_status ?? '').includes('structured_draft')) return 'needs-review';
  if (paths.some((path) => path.startsWith('learning.foundation'))) return 'beginner';
  return 'intermediate';
}

function classify(
  record: KnowledgeRecord,
  existing: ExistingTaxonomyRecord | undefined,
  override: OverrideRecord | undefined,
  nodeByPath: Map<string, FlatNode>,
): ClassifiedLearningRecord {
  const matches = scoreRecord(record, existing);
  const best = matches[0] ?? { path: fallbackPath(existing), score: 0, matched_terms: ['fallback:visual-taxonomy'] };
  const manualPaths = override?.secondary_learning_paths ?? [];
  const primary = override?.primary_learning_path ?? best.path;
  const secondary = [
    ...new Set([
      ...manualPaths,
      ...matches.filter((item) => item.path !== primary && item.score >= 24).slice(0, 8).map((item) => item.path),
      ...engineeringPaths(record, existing),
    ]),
  ].filter((path) => path !== primary && nodeByPath.has(path));
  const allPaths = [...new Set([primary, ...secondary])].filter((path) => nodeByPath.has(path)).sort();
  const confidence = override ? 0.98 : Number(Math.max(0.42, Math.min(0.96, 0.42 + best.score / 90)).toFixed(2));

  return {
    id: record.id,
    sequence: record.sequence,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    author: record.author,
    likes: record.likes,
    source_url: record.source_url,
    document_path: record.document_path,
    primary_learning_path: primary,
    primary_learning_label_path: labelFor(nodeByPath, primary),
    secondary_learning_paths: secondary.sort(),
    secondary_learning_label_paths: secondary.sort().map((path) => labelFor(nodeByPath, path)),
    all_learning_paths: allPaths,
    stage: stageFor(primary),
    difficulty: difficultyFor(record, allPaths, confidence),
    confidence,
    manual_override: Boolean(override),
    override_note: override?.note,
    source_visual_path: existing?.primary_visual_path,
    source_visual_label_path: existing?.primary_visual_label_path,
    evidence: {
      score: override ? 999 : best.score,
      matched_terms: [
        ...new Set([
          ...(override ? [`override:${override.note ?? override.id}`] : best.matched_terms),
          ...matches.flatMap((item) => item.matched_terms.slice(0, 2)),
        ]),
      ].slice(0, 20),
      topics: record.topics ?? [],
      shadertoy_tags: record.shadertoy_tags ?? [],
      taxonomy_paths: taxonomyPaths(existing),
      pass_types: record.pass_types ?? {},
      input_types: record.input_types ?? {},
      preview_capability: record.preview_capability,
      deep_status: record.deep_status,
    },
  };
}

function engineeringPaths(record: KnowledgeRecord, existing: ExistingTaxonomyRecord | undefined): string[] {
  const paths = new Set<string>();
  const taxonomy = taxonomyPaths(existing);
  if ((record.topics ?? []).includes('optimization-code-golf') || /code.?golf|chars|短代码|优化|performance|fast/i.test(haystack(record))) {
    paths.add('learning.engineering.optimization-codegolf');
  }
  if ((record.topics ?? []).length >= 9 || (record.pass_types?.buffer ?? 0) >= 3 || (record.reusable_tips?.length ?? 0) >= 4) {
    paths.add('learning.engineering.large-case-study');
  }
  if (taxonomy.some((path) => path.startsWith('runtime.missing-media') || path.startsWith('runtime.visual-only') || path.startsWith('runtime.preview-issue'))) {
    paths.add('learning.engineering.runtime-limitations');
  }
  if (/restricted|copyright|CC BY-NC-SA|noncommercial|rights|版权|复用限制/i.test(haystack(record))) {
    paths.add('learning.engineering.rights-reuse');
  }
  return [...paths];
}

function ancestors(path: string): string[] {
  const parts = path.split('.');
  const out: string[] = [];
  for (let index = 1; index <= parts.length; index += 1) out.push(parts.slice(0, index).join('.'));
  return out;
}

function buildCounts(records: ClassifiedLearningRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const record of records) {
    for (const path of record.all_learning_paths) {
      for (const ancestor of ancestors(path)) counts[ancestor] = (counts[ancestor] ?? 0) + 1;
    }
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

function primaryCounts(records: ClassifiedLearningRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const record of records) {
    for (const ancestor of ancestors(record.primary_learning_path)) counts[ancestor] = (counts[ancestor] ?? 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

function renderTree(node: TaxonomyNode, path: string, counts: Record<string, number>, depth = 0): string[] {
  const current = path ? `${path}.${node.id}` : node.id;
  const prefix = '  '.repeat(depth);
  const lines = [`${prefix}- ${node.label} (${counts[current] ?? 0})`];
  for (const child of node.children ?? []) lines.push(...renderTree(child, current, counts, depth + 1));
  return lines;
}

function samplesFor(records: ClassifiedLearningRecord[], path: string, limit: number): ClassifiedLearningRecord[] {
  return records
    .filter((record) => record.primary_learning_path === path || record.primary_learning_path.startsWith(`${path}.`))
    .sort((a, b) => Number(b.manual_override) - Number(a.manual_override) || b.confidence - a.confidence || (b.likes ?? 0) - (a.likes ?? 0) || a.sequence - b.sequence)
    .slice(0, limit);
}

function markdownDocPath(path: string): string {
  if (path.startsWith('curation/')) return `../${path.slice('curation/'.length)}`;
  return path;
}

function buildReviewQueue(records: ClassifiedLearningRecord[]): ReviewQueueRecord[] {
  return records
    .map((record) => {
      const reasons: string[] = [];
      let score = 0;
      if (record.confidence < 0.58) {
        reasons.push('学习主分类置信度偏低。');
        score += 30;
      }
      if (record.evidence.matched_terms.some((item) => item.startsWith('fallback:'))) {
        reasons.push('当前使用 fallback 分类，需要人工确认。');
        score += 24;
      }
      if ((record.evidence.deep_status ?? '').includes('structured_draft')) {
        reasons.push('深读文档仍是结构化草稿。');
        score += 20;
      }
      if (record.sequence <= 200 && record.confidence < 0.72) {
        reasons.push('Top 200 样本学习分类不够稳定。');
        score += 16;
      }
      if (record.manual_override) {
        reasons.push('已有人工 override，可作为规则样本继续扩展。');
        score += 4;
      }
      return {
        id: record.id,
        sequence: record.sequence,
        name: record.name,
        zh_subtitle: record.zh_subtitle,
        priority: score >= 44 ? 'P0' : score >= 24 ? 'P1' : 'P2',
        score,
        primary_learning_label_path: record.primary_learning_label_path,
        confidence: record.confidence,
        reasons,
        source_url: record.source_url,
        document_path: record.document_path,
      } satisfies ReviewQueueRecord;
    })
    .filter((record) => record.score > 0)
    .sort((a, b) => b.score - a.score || a.sequence - b.sequence);
}

function renderMap(taxonomy: LearningTaxonomyFile, records: ClassifiedLearningRecord[], counts: Record<string, number>, primary: Record<string, number>, queue: ReviewQueueRecord[]): string {
  const root = taxonomy.roots[0];
  const topRows = (root.children ?? []).map((node) => `| ${node.label} | ${primary[`learning.${node.id}`] ?? 0} |`);
  const sampleSections = (root.children ?? []).flatMap((node) => {
    const path = `learning.${node.id}`;
    const samples = samplesFor(records, path, 8);
    return [
      `### ${node.label}`,
      '',
      '| Shader | ID | Likes | 主学习分类 | 难度 | 置信度 |',
      '|---|---|---:|---|---|---:|',
      ...samples.map((record) => `| [${record.name}](${markdownDocPath(record.document_path)}) | ${record.id} | ${record.likes ?? ''} | ${record.primary_learning_label_path} | ${record.difficulty} | ${record.confidence} |`),
      '',
    ];
  });

  return [
    '# Shadertoy 学习向分类 v1',
    '',
    '这份文件由 `npm run learning:taxonomy-build` 生成，主目标是回答“学这个 shader 主要学什么”。',
    '',
    '## 分类原则',
    '',
    '- 主学习分类只保留一个，用于安排学习路线和优先级。',
    '- 视觉主体分类不丢弃，而是作为学习分类的重要证据。',
    '- `learning-classification-overrides.json` 优先于规则，专门沉淀人工调整过的样本。',
    '- 低置信度和结构化草稿会进入 `docs/learning-taxonomy-review-queue.md`，适合长期慢慢修。',
    '',
    '## 总览',
    '',
    `- Shader 总数：${records.length}`,
    `- 人工 override：${records.filter((record) => record.manual_override).length}`,
    `- 平均学习路径数：${(records.reduce((sum, record) => sum + record.all_learning_paths.length, 0) / records.length).toFixed(1)}`,
    `- 待人工确认队列：${queue.length}`,
    '',
    '## 一级学习分类',
    '',
    '| 分类 | 主分类数量 |',
    '|---|---:|',
    ...topRows,
    '',
    '## 分类树计数',
    '',
    ...renderTree(root, '', primary),
    '',
    '## 代表样本',
    '',
    ...sampleSections,
    '## 人工复核队列预览',
    '',
    '| Priority | Score | Shader | ID | 主学习分类 | 置信度 | Reasons |',
    '|---|---:|---|---|---|---:|---|',
    ...queue.slice(0, 40).map((item) => `| ${item.priority} | ${item.score} | [${item.name}](${markdownDocPath(item.document_path)}) | ${item.id} | ${item.primary_learning_label_path} | ${item.confidence} | ${item.reasons.join('<br>')} |`),
    '',
    '## 机器可读文件',
    '',
    '- `generated/shader-learning-taxonomy.json`: 每个 shader 的学习主分类、辅助学习路径、难度、置信度和 evidence。',
    '- `generated/learning-taxonomy-tree.json`: 带计数的学习分类树，适合前端学习导航。',
    '- `learning-taxonomy-v1.json`: 学习分类树定义。',
    '- `learning-classification-overrides.json`: 人工覆盖表。',
    '',
  ].join('\n');
}

function renderReviewQueue(queue: ReviewQueueRecord[], total: number): string {
  const counts = {
    P0: queue.filter((item) => item.priority === 'P0').length,
    P1: queue.filter((item) => item.priority === 'P1').length,
    P2: queue.filter((item) => item.priority === 'P2').length,
  };
  return [
    '# Learning Taxonomy Review Queue',
    '',
    '这个队列用于长期修正“学习向分类”，不等同于 shader 深读完成度。',
    '',
    '## Summary',
    '',
    `- Shader records: ${total}`,
    `- Queued records: ${queue.length}`,
    `- P0: ${counts.P0}`,
    `- P1: ${counts.P1}`,
    `- P2: ${counts.P2}`,
    '',
    '## Top Queue',
    '',
    '| Priority | Score | Sequence | Shader | ID | 主学习分类 | Confidence | Reasons |',
    '|---|---:|---:|---|---|---|---:|---|',
    ...queue.slice(0, 200).map((item) => `| ${item.priority} | ${item.score} | ${item.sequence} | [${item.name}<br>${item.zh_subtitle ?? ''}](../${item.document_path}) | ${item.id} | ${item.primary_learning_label_path} | ${item.confidence} | ${item.reasons.join('<br>')} |`),
    '',
  ].join('\n');
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function readOptionalJson<T>(file: string, fallback: T): Promise<T> {
  if (!existsSync(file)) return fallback;
  return readJson<T>(file);
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function main(): Promise<void> {
  const taxonomy = await readJson<LearningTaxonomyFile>(learningTaxonomyFile);
  const records = await readJson<KnowledgeRecord[]>(shaderIndexFile);
  const existingTaxonomy = await readJson<ExistingTaxonomyFile>(existingTaxonomyFile);
  const overrides = await readOptionalJson<OverrideFile>(overrideFile, { schema_version: 1, overrides: [] });

  const nodeByPath = flattenTaxonomy(taxonomy);
  const existingById = new Map(existingTaxonomy.records.map((record) => [record.id, record]));
  const overrideById = new Map(overrides.overrides.map((record) => [record.id, record]));
  const classified = records.map((record) => classify(record, existingById.get(record.id), overrideById.get(record.id), nodeByPath));
  const counts = buildCounts(classified);
  const primary = primaryCounts(classified);
  const queue = buildReviewQueue(classified);
  const generatedAt = new Date().toISOString();

  const tree = {
    schema_version: 1,
    generated_at: generatedAt,
    taxonomy_source: 'curation/knowledge/learning-taxonomy-v1.json',
    shader_index_source: 'curation/knowledge/generated/shader-index.json',
    visual_taxonomy_source: 'curation/knowledge/generated/shader-taxonomy.json',
    node_count: nodeByPath.size,
    counts,
    primary_counts: primary,
    nodes: [...nodeByPath.values()].map((node) => ({
      ...node,
      all_path_count: counts[node.path] ?? 0,
      primary_count: primary[node.path] ?? 0,
    })),
  };

  await writeJson(learningOutFile, {
    schema_version: 1,
    generated_at: generatedAt,
    taxonomy_source: 'curation/knowledge/learning-taxonomy-v1.json',
    override_source: 'curation/knowledge/learning-classification-overrides.json',
    shader_index_source: 'curation/knowledge/generated/shader-index.json',
    visual_taxonomy_source: 'curation/knowledge/generated/shader-taxonomy.json',
    total: classified.length,
    counts,
    primary_counts: primary,
    records: classified,
  });
  await writeJson(treeOutFile, tree);
  await writeFile(mapOutFile, renderMap(taxonomy, classified, counts, primary, queue), 'utf8');
  await writeJson(reviewJsonFile, {
    schema_version: 1,
    generated_at: generatedAt,
    source: {
      learning_taxonomy: 'curation/knowledge/generated/shader-learning-taxonomy.json',
      shader_index: 'curation/knowledge/generated/shader-index.json',
    },
    totals: {
      shader_count: classified.length,
      queued_count: queue.length,
      p0: queue.filter((item) => item.priority === 'P0').length,
      p1: queue.filter((item) => item.priority === 'P1').length,
      p2: queue.filter((item) => item.priority === 'P2').length,
    },
    queue,
  });
  await writeFile(reviewMdFile, renderReviewQueue(queue, classified.length), 'utf8');

  console.log(`[learning:taxonomy-build] classified=${classified.length}`);
  console.log(`[learning:taxonomy-build] review_queue=${queue.length}`);
  console.log(`[learning:taxonomy-build] wrote ${learningOutFile.replace(`${repoRoot}\\`, '')}`);
  console.log(`[learning:taxonomy-build] wrote ${treeOutFile.replace(`${repoRoot}\\`, '')}`);
  console.log(`[learning:taxonomy-build] wrote ${mapOutFile.replace(`${repoRoot}\\`, '')}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
