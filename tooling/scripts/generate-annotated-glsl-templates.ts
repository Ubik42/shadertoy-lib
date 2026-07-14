import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..', '..');
const assetRoot = join(repoRoot, 'assets', 'love-top-1000');
const outputRoot = join(repoRoot, 'curation', '01-深读源文档', '中文注释源码');

type Target = {
  shader: string;
  sourceFolder: string;
  file: string;
  notes: Array<[string, string]>;
};

const targets: Target[] = [
  {
    shader: '3tfcRS-Liquid_in_glass',
    sourceFolder: '000179-3tfcRS-Liquid_in_glass',
    file: 'buffer_a.glsl',
    notes: [
      ['// Generic Helpers/Constants', '// 通用常量：键盘、天空盒、折射和 alpha 合成。'],
      ['// Quaternion helpers', '// 容器旋转：四元数在世界空间与容器局部空间之间转换。'],
      ['// Reading/writing state', '// 反馈状态表：Buffer A 前五个 texel 保存交互与液面状态。'],
      ['// Camera setup', '// 相机：从裁剪坐标生成世界空间观察 ray。'],
      ['// Physics, reading/writing state', '// 简化晃动：鼠标目标 -> 加速度/扭矩 -> 液面法线。'],
      ['// Geometry definitions', '// 几何：容器外壳、玻璃厚度和液面裁切各自独立。'],
      ['// Marching, lighting/materials', '// 透明 marcher：维护 air / glass / water 介质状态并处理出入界面。'],
      ['// Main render', '// 主渲染：读状态，march，再更新并写回状态 texel。'],
    ],
  },
  {
    shader: '3tfcRS-Liquid_in_glass',
    sourceFolder: '000179-3tfcRS-Liquid_in_glass',
    file: 'image.glsl',
    notes: [['void mainImage', '// Image 只呈现 Buffer A；所有状态和透明计算都在 Buffer A 完成。\nvoid mainImage']],
  },
  {
    shader: 'flGyDd-Refraction_post_proc',
    sourceFolder: '000166-flGyDd-Refraction_post_proc',
    file: 'buffer_a.glsl',
    notes: [
      ['float df(vec3 p)', '// 几何与材质：距离查询同时更新 g_mat 和 g_beer。\nfloat df(vec3 p)'],
      ['float rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii)', '// 出口追踪：dfactor 为 -1 时，从透明体内部寻找出射面。\nfloat rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii)'],
      ['vec3 render(vec3 ro, vec3 rd)', '// 光线路径：有限 bounce 中维护 inside/outside、Fresnel、折射和 Beer 吸收。\nvec3 render(vec3 ro, vec3 rd)'],
    ],
  },
  {
    shader: 'flGyDd-Refraction_post_proc',
    sourceFolder: '000166-flGyDd-Refraction_post_proc',
    file: 'buffer_b.glsl',
    notes: [['vec3 dblur', '// 后处理：从 Buffer A 读取 HDR 颜色并以旋转采样扩散高亮。\nvec3 dblur']],
  },
  {
    shader: 'flGyDd-Refraction_post_proc',
    sourceFolder: '000166-flGyDd-Refraction_post_proc',
    file: 'image.glsl',
    notes: [['vec3 aces_approx', '// 显示变换：ACES 压缩 HDR，再转到 sRGB。\nvec3 aces_approx']],
  },
  {
    shader: '4d3GW7-2015_12_12',
    sourceFolder: '000152-4d3GW7-2015_12_12',
    file: 'image.glsl',
    notes: [
      ['vec2 mapRefract', '// 外壳 SDF：透明 icosahedron 只负责首次折射。\nvec2 mapRefract'],
      ['vec2 mapSolid', '// 内部 SDF：折射 ray 命中旋转球/盒后才计算实体着色。\nvec2 mapSolid'],
      ['void mainImage', '// 单次折射主路径：相机 -> 外壳 -> refract -> 内部实体或背景。\nvoid mainImage'],
    ],
  },
];

async function main(): Promise<void> {
  const shaderFiles = new Map<string, string[]>();
  for (const target of targets) {
    const sourcePath = join(assetRoot, target.sourceFolder, target.file);
    let source = await readFile(sourcePath, 'utf8');
    for (const [needle, replacement] of target.notes) source = source.replace(needle, replacement);
    const header = [
      '/*',
      ' * 中文注释教学版。原始可执行源码位于：',
      ` * assets/love-top-1000/${target.sourceFolder}/${target.file}`,
      ' * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。',
      ' */',
      '',
    ].join('\n');
    const outputPath = join(outputRoot, target.shader, target.file);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${header}${source.trimEnd()}\n`, 'utf8');
    shaderFiles.set(target.shader, [...(shaderFiles.get(target.shader) ?? []), target.file]);
    console.log(`generated ${outputPath}`);
  }

  const manifest = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    source_root: 'curation/01-深读源文档/中文注释源码',
    shaders: [...shaderFiles].map(([folder, files]) => ({
      id: folder.split('-', 1)[0],
      folder,
      files,
    })),
  };
  await writeFile(join(outputRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
