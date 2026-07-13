# Voxel Terrain Minmax Traversal

```yaml
id: csscD4
name: Voxel Terrain Minmax Traversal
author: gelami
source_url: https://www.shadertoy.com/view/csscD4
local_folder: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal
thumbnail: assets/love-top-1000/000140-csscD4-Voxel_Terrain_Minmax_Traversal/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax 的查询结构。它适合作为“体素地形加速结构”“高度场转体素渲染”“cubemap 作为 GPU 数据容器”的重点案例。

## 视觉理解

本地缩略图呈现的是一段体素化峡谷/台地地形：画面下方是块状岩层和草面，远处有蓝天、云层和轻微雾化，整体像 Minecraft 风格的自然地貌，但用更连续的光照、雾和纹理细节包装。它应主要归入 terrain-nature、voxel-rendering、raytraced-landscape，而不是普通云天空或抽象纹理。

原始标签包括：3d, raytracing, terrain, voxel, quadtree, traversal, minmax。

原始描述线索明确写了“Rendering voxel terrain using minmax mipmaps/quadtree displacement mapping”，并说明鼠标可拖拽观察。这里的重点不是地形纹理本身，而是把高度场和 mip/minmax 信息塞进 cubemap 后，用 quadtree/minmax traversal 加速体素地形求交。

## 代码理解与教学拆解

### Pass 与数据流

代码结构为 Common + Cube A + Image，复杂度为 high。`Cube A` 负责把高度信息、特殊块标记和层级最大高度写进 cubemap，`Image` 再用这个 cubemap 做地形 traversal、体素命中和最终着色。原始描述使用 minmax mipmaps/quadtree displacement mapping；从本地源码看，核心缓存是 max pyramid：每个高层 cell 存下一层 2x2 邻域的最大高度，用来判断当前 ray cell 是否可能撞到地形。

主要技术归类应收敛为：voxel terrain、minmax mipmap traversal、quadtree traversal、height-field displacement、cubemap data storage、terrain shading、fake 2D clouds、voxel ambient occlusion、texture-driven material blending。

- GLSL 行数：1102
- GLSL 字节数：29339
- 主要函数名：`ACESFilm`, `CatmullRomSpline`, `ReinhardExtLuma`, `SampleCubemapLod`, `SampleCubemapLodNearest`, `asign`, `cubeID`, `cubeIntersect`, `cubeNearest`, `cubePosToUV`, `cubeUVToPos`, `getCamPath`, `getCameraMatrix`, `getClouds`, `getLodSize`, `getVoxel`, `grad`, `hash11`, `hash12`, `hash13`, `hash22`, `hash23`, `hash33`, `henyeyGreenstein`, `intersectObject`, `linearTosRGB`, `luminance`, `mainCubemap`, `mainImage`, `map`, `noise`, `palette`, `rot2D`, `sRGBToLinear`, `safeacos`, `saturate`, `shade`, `smax`, `smin`, `sphereIntersection`, `sqr`, `trace`, `turbo`, `vertexAo`, `voxelAo`

- bufferReads: 0
- textureSamples: 17
- loops: 4
- noiseMentions: 6
- raymarchMentions: 0
- sdfMentions: 5
- lightingMentions: 15
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>2:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>3:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 1:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png<br>2:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg | 0:4dX3Rr |

核心链路：

- `cubemap.glsl` 的 `mainCubemap` 按 cubemap face 写数据：face 0 存基础高度和特殊块标记，face 1 逐级从上一帧/上一层 cubemap 采样 2x2 邻域并写 max 值，形成供 traversal 使用的层级高度结构。
- `common.glsl` 提供 `cubePosToUV`、`cubeUVToPos`、`cubeIntersect`、`SampleCubemapLod`、`SampleCubemapLodNearest` 等 cubemap 数据寻址工具，把 cubemap 当作二维高度/层级数据容器使用。
- `image.glsl` 的 `trace` 是核心：从高 LOD 开始，用当前 cell 的最大高度判断射线是否可能命中地形；如果可能命中就下降 LOD，越过 cell 边界后再上升，形成类似 quadtree 的步进搜索。
- `getVoxel`、`voxelAo`、`intersectObject` 负责把高度场命中转成体素块、草等特殊交互，并在顶面/边缘加入体素 AO。
- 最终 `shade` 和 `mainImage` 混合岩石、草地、细节纹理、阴影、雾、云层、太阳散射和 ACES/sRGB 输出。云是作者注释里说明的 2D fake cloud，不是完整体积云。

### 核心函数与带注释代码

Common 里的 cubemap 寻址决定了这条 shader 的数据协议。`LOD_TEX_START/END` 把 face 1 横向切成多个 LOD 区间；`SampleCubemapLod()` 对 `lod=0` 直接读 face 0，高层 LOD 则读 face 1 中对应区间。

```glsl
const int[] LOD_TEX_START = int[](0, 512, 768, 896, 960, 992, 1008, 1016, 1020, 1022);
const int[] LOD_TEX_END   = int[](512, 768, 896, 960, 992, 1008, 1016, 1020, 1022, 1023);

int getLodSize(int lod) {
  return 1024 >> lod;
}

vec4 SampleCubemapLodNearest(samplerCube tex, vec2 uv, vec2 res, int lod) {
  if (lod <= 0) {
    uv = (floor(uv * res) + 0.5) / res;
    return texture(tex, cubeUVToPos(uv, 0));       // face 0: 基础高度/标记
  }

  vec2 size = vec2(getLodSize(lod));
  vec2 offset = vec2(LOD_TEX_START[lod - 1], 0);
  uv = floor(uv * size) + 0.5;
  return texture(tex, cubeUVToPos((uv + offset) / res, 1)); // face 1: 高层缓存
}
```

Cube A 的 face 0 把输入高度纹理变成数据。`r` 存高度，`a` 用作特殊块/草或局部物件标记；这说明它不是单纯颜色贴图，而是 terrain traversal 的基础数据页。

```glsl
if (id == 0) {
  fragColor = vec4(0);

  vec3 tex = sRGBToLinear(texture(iChannel1, uv).rgb);
  float h = luminance(tex);
  float ha = h;
  h = floor(h * 1024.0 * SCALE);

  if (hash12(fragCoord) < 0.08 * smoothstep(0.25, 0.0, ha)) {
    fragColor.a = 1.0;          // 特殊体素/草类标记
    h++;
  } else if (hash12(-fragCoord.yx) < 0.0035 * smoothstep(0.1, 0.0, ha)) {
    fragColor.a = floor(hash12(fragCoord.yx) * 4.0) + 2.0;
    h += fragColor.a;
  }

  fragColor.r = saturate(h / (1024.0 * SCALE));
}
```

Cube A 的 face 1 是层级结构。它根据当前像素 x 所在区间判断要写哪一级 LOD，再从低一级采四个邻居，写入最大高度。这样 Image pass 在粗 cell 里只要看一个 max 值，就能判断这一片是否可能有地形。

```glsl
if (id == 1) {
  int lod = 0;
  for (; lod <= MAX_LOD; lod++) {
    if (fragCoord.x < float(LOD_TEX_END[lod])) break;
  }
  lod += 1;

  vec2 res2 = vec2(getLodSize(lod - 1));
  vec2 px2 = 1.0 / res2;
  vec2 uv2 = ((uv * res2) + 0.5) / res2;

  vec4 tex00 = SampleCubemapLodNearest(iChannel0, uv2, iResolution.xy, lod - 1);
  vec4 tex10 = SampleCubemapLodNearest(iChannel0, uv2 - vec2(px2.x, 0), iResolution.xy, lod - 1);
  vec4 tex01 = SampleCubemapLodNearest(iChannel0, uv2 - vec2(0, px2.y), iResolution.xy, lod - 1);
  vec4 tex11 = SampleCubemapLodNearest(iChannel0, uv2 - px2, iResolution.xy, lod - 1);

  fragColor.r = max(max(tex00.x, tex10.x), max(tex01.x, tex11.x));
}
```

`trace()` 的关键不是固定步长，而是 LOD 状态机。它从 `MAX_LOD` 粗格开始，读当前格的最大高度 `h`；如果当前 ray 位置或 cell 出口之后可能低于 `h`，说明该格可能命中，就下降到更细 LOD；确认空格则跨到下一个 cell；跨出父格时再回升 LOD。

```glsl
int lod = MAX_LOD;
float s = 1.0 / (float(getLodSize(lod)) * SCALE);
vec2 id = (floor(pos.xz / s) + 0.5) * s;

for (int i = min(0, iFrame); i < STEPS; i++) {
  vec4 data = SampleCubemapLodNearest(iChannel0, fract(id * SCALE), vec2(1024), lod);
  float h = data.r * MAX_HEIGHT;

  // tF 是射线离开当前 xz cell 的参数距离。
  vec2 n = iro.xz - id * ird.xz;
  vec2 k = ard.xz * s * 0.5;
  float tF = min((-n + k).x, (-n + k).y);

  if (pos.y < h) {
    if (lod == MIN_LOD) {
      hit.t = t;
      hit.n = vec3(-nrd, 0).xzy;
      hit.id = id;
      return true;
    }

    s *= 0.5;               // 可能命中：下降到更细 cell
    lod--;
    id += asign(pos.xz - id) * s * 0.5;
    continue;
  }

  pos = ro + rd * tF;       // 空格：跨到当前 cell 边界
  nrd = (-n + k).x <= (-n + k).y ? vec2(srd.x, 0) : vec2(0, srd.z);
  pid = id;
  id += nrd * s;

  if (floor((id / s) * 0.5) != floor((pid / s) * 0.5) && lod < MAX_LOD) {
    s *= 2.0;               // 离开父格：回升 LOD，继续粗粒度跳空
    lod++;
  }
}
```

命中后并不是马上只做普通地形着色。`getVoxel()` 会回查基础高度页和 `a` 标记，把连续高度解释成占用体素；`voxelAo()` 查询命中点周围边和角的占用，生成更贴合方块边缘的 AO。

```glsl
float getVoxel(vec3 id) {
  float s = 1.0 / (float(getLodSize(MIN_LOD)) * SCALE);
  vec3 p = (floor(id) + 0.5) * s;
  vec4 data = SampleCubemapLodNearest(iChannel0, fract(p.xz * SCALE), vec2(1024), 0);
  float h = data.r * MAX_HEIGHT;
  return float(p.y < h - (data.a == 1.0 ? s : 0.0));
}

vec4 voxelAo(vec3 pos, vec3 d1, vec3 d2) {
  vec4 side = vec4(getVoxel(pos + d1), getVoxel(pos + d2),
                   getVoxel(pos - d1), getVoxel(pos - d2));
  vec4 corner = vec4(getVoxel(pos + d1 + d2), getVoxel(pos - d1 + d2),
                     getVoxel(pos - d1 - d2), getVoxel(pos + d1 - d2));
  vec4 ao;
  ao.x = vertexAo(side.xy, corner.x);
  ao.y = vertexAo(side.yz, corner.y);
  ao.z = vertexAo(side.zw, corner.z);
  ao.w = vertexAo(side.wx, corner.w);
  return 1.0 - ao;          // side/corner 占用越多，顶点遮蔽越强
}
```

### 教学拆解与改写

- 用本地渲染器确认 cubemap face/mipmap 生成链路是否和 Shadertoy 一致。
- 画一张 `Cube A -> Image.trace -> shade` 的数据流图，便于后续 AI 检索时快速定位核心算法。
- 如果做教学文档，可单独拆出“minmax traversal 如何下降/上升 LOD”的伪代码。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：地形、山谷、沙漠与自然场景、高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax 的查询结构。它适合作为“体素地形加速结构”“高度场转体素渲染”“cubemap 作为 GPU 数据容器”的重点案例。

学习要点：
- 把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。
- 先用粗 LOD 做“可能命中”判断，再逐级细分到 voxel/cell 级别，可显著减少地形 ray traversal 的无效步进。
- 在高度场之上叠加 getVoxel 和 intersectObject，可以把连续高度图转成块状地形、草、特殊物件等混合表达。
- 体素 AO 可以用邻接块占用情况快速估计，比纯法线/噪声 AO 更贴合块状地形边缘。

练习方向：
- 第一阶段只做数据容器。把基础高度、特殊块标记、占用状态和 minmax mip 层编码进 cubemap 或多张纹理，逐层画出 face、LOD、height/max 值和标记调试图。先确认 GPU 数据结构可读，再写 traversal。
- 第二阶段实现寻址工具。复刻或重写 `cubePosToUV`、`cubeUVToPos`、LOD 采样、nearest 采样和 face 选择，做坐标往返一致性测试。这个阶段把 cubemap 当数据容器理解，而不是环境贴图。
- 第三阶段写 minmax traversal 状态机。`trace` 从粗 LOD 开始，用当前 cell 的 minmax 高度判断是否可能命中；有命中风险则下降 LOD，确认空区域则跨过 cell 并回升。给每个像素输出当前 LOD、下降次数、回升次数和跨 cell 次数。
- 第四阶段接体素表达。命中后再调用 `getVoxel`、`intersectObject`、voxel AO 和材质分支，把高度场变成块状地形、草和局部物件。练习时保持“加速结构、体素表达、最终着色”三层开关独立。
- 第五阶段和普通高度场 march 对照。用相同地形跑固定步长/普通 sphere march/minmax traversal 三版，记录空跑步数、命中稳定性、近景细节和远景速度。这样能看清层级信息跳过空空间的价值。
- 第六阶段写迁移方案。文档中说明 Shadertoy cubemap hack 适合展示，但工程中更建议显式 2D texture array、多纹理 mip 或 compute 预处理。配一段 LOD 下降/上升伪代码和 Cube A -> Image 数据流图。

前端展示补充：

- 增加 cubemap-data-container viewer。显示 Cube A 各 face、基础高度、特殊标记、min/max LOD 层、`cubePosToUV/cubeUVToPos` 往返和采样 LOD。
- 做 minmax-traversal state panel。逐像素输出当前 LOD、cell 边界、可能命中判断、下降 LOD、跨 cell、回升 LOD 和总 traversal 次数。
- 建 terrain-expression split。分层显示高度场命中、`getVoxel` 块状化、`intersectObject` 草/特殊物件、voxel AO、纹理材质和假云/雾。
- 做 migration-design notes。对比 Shadertoy cubemap hack、2D texture array、多纹理 mip、compute 预处理四种工程化数据结构选择。
- 前端展示建议：提供 CubeA-to-Image graph、LOD minmax debug, traversal path overlay、voxel/AO/material toggles、fixed-march-vs-minmax comparison、resource completeness warning、license-unknown badge 和“cubemap minmax 体素地形遍历非普通高度场 march”提示。

## 其他信息

### 可复用技巧

- 把高度场和 mip/minmax 信息编码到 cubemap face 中，绕开普通 2D texture mip 结构不方便存自定义层级数据的问题。
- 先用粗 LOD 做“可能命中”判断，再逐级细分到 voxel/cell 级别，可显著减少地形 ray traversal 的无效步进。
- 在高度场之上叠加 `getVoxel` 和 `intersectObject`，可以把连续高度图转成块状地形、草、特殊物件等混合表达。
- 体素 AO 可以用邻接块占用情况快速估计，比纯法线/噪声 AO 更贴合块状地形边缘。
- 远景云层不必总上体积积分；2D 云 + 假阴影 + 雾能在地形 shader 中提供足够空间层次。

### 局限

- 该 shader 依赖多张地形/细节纹理和 cubemap 预览资源，本地资源完整性会影响最终画面一致性；当前历史拉取中 cubemap 部分 face 曾出现过预览路径 404，需要渲染时再核对实际可用资源。
- 算法理解成本高，重点不在“复制视觉”，而在理解 minmax mip 层如何驱动 traversal。
- 如果要迁移到普通 WebGL/Three.js 工程，建议把 cubemap 数据结构重做成明确的 2D texture array 或多张纹理，调试会更直观。

### 二次复查记录

这条是“GPU 数据结构辅助 ray traversal”的重点案例，不能只当 voxel terrain 看。Cube A 先把高度/标记写入 cubemap face 0，再在 face 1 逐级从上一 LOD 采样 2x2 邻域写入 max 值，形成 minmax mip/quadtree 数据。`common.glsl` 的 `cubePosToUV`、`cubeUVToPos`、`SampleCubemapLod` 等函数把 cubemap 变成可寻址数据容器。

Image pass 的 `trace` 是核心学习点：从较粗 LOD 出发，用当前 cell 的 minmax 高度判断射线是否可能命中；可能命中就下降 LOD，确认空区域就跨过 cell 并回升。相比固定步长高度场 march，这种 traversal 用层级信息跳过大量空空间。命中后 `getVoxel`、`voxelAo` 和 `intersectObject` 把高度场转成块状地形、草和局部物件，再由 `shade` 处理纹理、雾、假云和 ACES。

教学上它和 `Desert Passage II` 可以组成“cubemap 不是只能做环境贴图”的专题：一个缓存表面函数，一个缓存地形 minmax 层。迁移到普通工程时更建议用 2D texture array 或显式 mip texture 管理数据，调试比 cubemap hack 更直观。它的难点在 LOD 下降/上升状态机，手册应配伪代码和数据流图。

### 质量审计记录

审计结论：这是体素地形和 minmax mip/quadtree traversal 的重点工程案例，学习价值主要在 GPU 数据组织和跳空遍历，而不是单纯 Minecraft 风格画面。它应放在 geometry.voxel-grid / terrain traversal 核心节点，并与“cubemap 作为数据容器”专题交叉引用。

教学拆解应按数据流讲：Cube A 先把高度/标记和 minmax 层写入 cubemap face，Common 提供 cubemap 坐标和 LOD 采样工具，Image 的 `trace` 从粗 LOD 开始判断 ray cell 是否可能命中，可能命中则下降到更细层级，确认空区域则跨 cell 并回升。命中后 `getVoxel/voxelAo/intersectObject/shade` 才负责块状地形、草、AO、纹理、雾和假云。这样能避免读者只盯着最终景观，忽略真正的加速结构。

质量边界：本地资源完整性、cubemap face/mipmap 生成顺序会直接影响结果；算法迁移到普通 WebGL/Three.js 时更适合改成显式 2D texture array 或多纹理 mip 结构。手册中应配 LOD 下降/上升伪代码和 Cube A 到 Image 的数据流图。
