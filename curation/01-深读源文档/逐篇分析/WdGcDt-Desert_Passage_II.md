# Desert Passage II

```yaml
id: WdGcDt
name: Desert Passage II
author: Shane
source_url: https://www.shadertoy.com/view/WdGcDt
local_folder: assets/love-top-1000/000143-WdGcDt-Desert_Passage_II
thumbnail: assets/love-top-1000/000143-WdGcDt-Desert_Passage_II/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cubemap_precompute
```

## 简介

Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap face 模拟体素/函数缓存，用额外显存换 Image pass 运行速度。

## 视觉理解

Desert Passage II 是沙漠峡谷/岩洞穿行镜头：镜头沿弯曲路径向前推进，两侧是粗糙岩壁，中间是波纹沙地，远处有明亮天空、薄云和太阳雾化。画面不是单纯“沙丘地形”，而是“岩质隧道 + 沙地走廊”的 flythrough。

原始标签包括：voronoi, tunnel, texture, rock, sand, desert。

原始描述线索：Encoding precalculated functions into the cube map faces to create a rocky landscape tunnel flythrough.

它的核心价值在工程结构：昂贵的 2D/3D Voronoi、噪声和表面函数被预编码进 cubemap face，Image pass 再把 cubemap 当作函数查表使用。视觉上可作为 desert canyon/tunnel/flythrough 参考，技术上更适合作为“Shadertoy 里用 cubemap 做体素函数缓存”的案例。

## 代码理解与教学拆解

### Pass 与数据流

代码结构为 Common + Cube A 预计算 + Image raymarch，复杂度为 high。Cube A 负责把昂贵函数值打包到 cubemap，Image 负责沿通道 raymarch、取样 cubemap、做沙纹 bump、岩壁 grunge、天空和雾。它和 `Desert Passage` 共享路径通道的场景骨架，但把现场计算的 cellular/Voronoi 表面函数升级成 cubemap 函数缓存，是“用显存换 Image pass 算力”的高阶变体。

主要技术归类为：cubemap precompute、packed voxel/function texture、raymarching、height/SDF hybrid tunnel、Voronoi/cellular surface、procedural sand pattern、manual interpolation、soft shadow/AO、sky/cloud/fog、texture memory tradeoff。

- GLSL 行数：1741
- GLSL 字节数：63199
- 主要函数名：`CubeFaceCoords`, `GrungeTex`, `Voronoi`, `bumpSurf3D`, `calcAO`, `convert2DTo3D`, `dist`, `distMetric`, `doBumpMap`, `fBm`, `funcFace0`, `funcFace1`, `getSky`, `grad`, `gradN2D`, `hash`, `hash21`, `hash22`, `hash33`, `hash33G`, `hash41`, `hash41T`, `mainCubemap`, `mainImage`, `map`, `n2D`, `n3D`, `n3DT`, `normal`, `opExtrusion`, `path`, `rot`, `rot2`, `sBoxS`, `sBoxSU`, `sFract`, `sand`, `sandL`, `sdHexagon`, `smax`, `smaxExp`, `smin`, `sminExp`, `softShadow`, `surfFunc2D`, `surfFunc3D`, `tex3D`, `texMapCh`

- bufferReads: 0
- textureSamples: 0
- loops: 9
- noiseMentions: 56
- raymarchMentions: 0
- sdfMentions: 20
- lightingMentions: 25
- derivativeMentions: 21

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |
| Common | common | `common.glsl` | - | - |

核心链路：

- `Common` 定义 cubemap 分辨率、体素维度、face/uv 映射、`texMapCh`、`texMapSmoothCh` 等打包读取工具；一个 1024x1024 face 的 RGBA 通道被当作大量函数值存储槽。
- `cubemap.glsl` 的 `mainCubemap` 根据 `CubeFaceCoords(rayDir)` 判断当前 face，face 0 用 `funcFace0(convert2DTo3D(uv))` 存 3D 表面函数，face 1 用 `funcFace1(uv)` 存 2D 切片/沙地函数。
- `image.glsl` 中 `surfFunc3D`/`surfFunc2D` 不再现场生成完整 Voronoi，而是通过 `txFace0`/`txFace1` 从 cubemap 查回函数值，并做手动平滑插值。
- `path(z)` 生成随 z 变化的弯曲通道中心，`map` 组合通道截面、岩壁高度、2D/3D 表面函数和沙层距离，返回用于 raymarch 的最小距离。
- `trace` 在通道里推进最多 120 步；命中后 `normal`、`doBumpMap`、`softShadow`、`calcAO`、`GrungeTex` 和 `sand` 分别负责法线、沙纹 bump、阴影/AO、岩壁脏污和沙地细节。
- `mainImage` 将相机 `ro.z = iTime*5` 沿路径推进，并让 lookAt 同步经过 `path`，形成穿过沙漠通道的连续飞行镜头。
- `getSky` 生成暖色天空、太阳散射、远处云层；最终用雾和 vignette 把岩壁与天空混合。

### 核心函数与带注释代码

Cube A 的 face 0 不是画环境贴图，而是把 3D 表面函数离散成可查表数据。一个像素的 RGBA 四个通道存相邻体素/函数值，Image pass 后面可以少做几次昂贵 Voronoi 计算。

```glsl
vec4 funcFace0(vec3 p) {
  vec4 col;

  for (int i = 0; i < 4; i++) {
    vec3 q = p + vec3(0, i & 1, i >> 1) / dims.x;

    gSc = vec3(4);
    vec3 sc = vec3(1, 1, 1);
    vec3 rotF = vec3(0);
    vec3 v = Voronoi(q * gSc, sc, rotF, 1.0, 1);
    float res = max(1.0 - v.x, 0.0);

    gSc = vec3(8);
    // 叠加不同尺度的 Voronoi/边界距离，形成岩壁表面函数
    v = Voronoi(q * gSc, sc, rotF, 1.0, 1);
    res = mix(res, 1.0 - max(1.0 - v.x, 0.0), 0.125);

    gSc = vec3(16);
    rotF = vec3(1);
    v = Voronoi(q * gSc, sc, rotF, 1.0, 1);
    res = mix(res, max(v.y - v.x, 0.0), 0.0625);

    col[i] = res;           // RGBA 分别存相邻采样点
  }

  return col;
}
```

face 1 存 2D/切片函数，主要服务沙地和地表扰动。它同样把当前 texel 及相邻 texel 打包进 RGBA，让 Image pass 中的双线性解包更便宜。

```glsl
vec4 funcFace1(vec2 uv) {
  vec4 col;

  for (int i = 0; i < 4; i++) {
    vec3 p;
    p.z = floor(0.0 * cubemapRes.x) / cubemapRes.x;
    p.xy = mod(floor(uv * cubemapRes) + vec2(i & 1, i >> 1), cubemapRes) / cubemapRes;

    vec3 sc = vec3(1);
    vec3 rotF = vec3(0);
    gSc = vec3(8);
    vec3 v = Voronoi(p * gSc, sc, rotF, 1.0, 0);
    float res = 1.0 - v.x;

    gSc = vec3(4);
    float res2 = n3DT(p * gSc);
    gSc = vec3(8);
    res2 = mix(res2, n3DT(p * gSc), 0.333);
    gSc = vec3(16);
    res2 = mix(res2, n3DT(p * gSc), 0.333);

    col[i] = mix(res, res2, 0.5);
  }

  return col;
}
```

`convert2DTo3D()` 是 face 0 的关键映射：把 1024x1024 的二维像素序号重新解释成 3D 体素坐标。学习时应先单独可视化这个映射，否则很难理解 cubemap face 为什么能装 3D 函数。

```glsl
vec3 convert2DTo3D(vec2 uv) {
  uv = floor(uv * cubemapRes);
  float iPos = dot(uv, vec2(1.0, cubemapRes.x));
  float xyBlock = mod(iPos, dims.x * dims.y);

  vec3 p = vec3(mod(floor(vec3(xyBlock, xyBlock, iPos) /
                    vec3(1, dims.x, dims.x * dims.y)), dims));

  return p / dims;          // 2D face texel -> 归一化 3D 函数坐标
}
```

Image pass 的 `surfFunc2D()` / `surfFunc3D()` 不再现场生成完整表面函数，而是从 cubemap 查值。`txFace1()` 一次纹理采样拿到 RGBA 四个邻值，再用 `fract()` 手动混合，等价于把插值格式写进数据协议。

```glsl
float txFace1(samplerCube tx, vec2 p) {
  p *= cubemapRes;
  vec2 ip = floor(p);
  p -= ip;
  vec2 uv = fract((ip + 0.5) / cubemapRes) - 0.5;

  vec4 p4 = texture(tx, vec3(0.5, uv.y, -uv.x));
  return mix(mix(p4.x, p4.y, p.x),
             mix(p4.z, p4.w, p.x), p.y);
}

float surfFunc2D(vec3 p) { return txFace1(iChannel0, p.xz / 64.0); }
float surfFunc3D(vec3 p) { return txFace0(p / 8.0); }
```

最终 `map()` 回到 `Desert Passage` 式的通道组合：`path(z)` 决定走廊中心，`surfFunc3D` 给岩壁粗糙度，`surfFunc2D` 给沙地和地表扰动，返回岩壁和沙层的最小距离供 `trace()` 使用。

```glsl
float map(vec3 p) {
  float sf3D = surfFunc3D(p);
  float sf2D = surfFunc2D(p);
  vec2 pth = path(p.z);

  float tun = 2.0 - dist((p.xy - pth) * vec2(0.7, 1.0));
  float ter = p.y + (0.5 - sf2D) * 4.0 - sf2D * 2.75;
  ter = smax(ter, tun, 3.0);
  ter += (0.5 - sf2D) + (0.5 - sf3D);

  float snd = p.y - pth.y - sf2D * 2.0 + 2.65;
  vRID = vec2(ter, snd);    // 后续材质区分岩壁/沙层
  return min(ter, snd);
}
```

### 教学拆解与改写

- 前端文档查看器适合给这篇加一张 pass 数据流图，重点标出 Cube A face 0/face 1 分别存什么。
- 本地预览需要确认 cubemap pass 是否与 Shadertoy 一致，否则 Image pass 会读到空函数缓存。
- 可和 PBR + IBL 的 cubemap 用法对照：一个把 cubemap 当照明环境，一个把 cubemap 当函数数据库。

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

Desert Passage II 是一个把“昂贵程序表面函数”提前塞进 cubemap 的沙漠通道 raymarch demo。它对 AI 检索的价值不只是沙漠视觉，而是展示 Shadertoy 多 pass 中如何用 cubemap face 模拟体素/函数缓存，用额外显存换 Image pass 运行速度。

学习要点：
- Cubemap face 不只能做环境贴图，也可以当多张 2D 存储面，用来存体素函数、LUT 或预计算噪声。
- 把相邻函数值打包进 RGBA 通道，可以把平滑插值的采样次数从多次 texture lookup 降下来。
- path(z) 同时驱动相机和距离场中心线，是隧道/峡谷 flythrough 保持运动一致性的关键。
- 沙纹可先作为高度/bump 层处理，再混进材质颜色；远处用距离衰减压低高频，避免 Moire。

练习方向：
- 第一阶段先画 cubemap precompute 数据流。标出 Cube A 的 face 0 存 3D 表面函数，face 1 存 2D 沙地/切片函数，Image pass 的 `surfFunc3D/surfFunc2D` 只查缓存；把“Cube A 生成函数缓存 -> Image 查表 raymarch”画成流程图。
- 第二阶段用一张 2D texture 模拟 cubemap face。把相邻函数值打包进 RGBA 通道，再手动平滑插值取回；分别显示原函数、打包纹理、解包结果和插值误差，理解通道打包为什么能换取采样次数。
- 第三阶段单独实现 `path(z)`。让相机位置、lookAt 和峡谷距离场中心线都减去同一条路径，输出路径中心、相机方向和局部通道坐标，确认 flythrough 运动和地形空间一致。
- 第四阶段把渲染端拆成调试图：`surfFunc3D/surfFunc2D` 缓存读取、`map` 的岩壁/沙层组合、`trace` 步数/命中距离、`normal/bump/shadow` 材质细节。逐层定位问题，不要从最终沙漠画面倒推。
- 第五阶段和 IBL cubemap 做对照笔记。这里 cubemap 是函数数据库、LUT 和预计算缓存，不是环境照明贴图；记录分辨率、插值质量、face 映射和本地渲染器 cubemap pass 支持对最终画面的影响。
- 最后提炼迁移场景：昂贵 Voronoi、地形高度、材质 mask、程序 LUT 都可以用类似缓存；但打包/解包与渲染强耦合，工程化要先固定数据格式和调试视图。

## 其他信息

### 可复用技巧

- Cubemap face 不只能做环境贴图，也可以当多张 2D 存储面，用来存体素函数、LUT 或预计算噪声。
- 把相邻函数值打包进 RGBA 通道，可以把平滑插值的采样次数从多次 texture lookup 降下来。
- `path(z)` 同时驱动相机和距离场中心线，是隧道/峡谷 flythrough 保持运动一致性的关键。
- 沙纹可先作为高度/bump 层处理，再混进材质颜色；远处用距离衰减压低高频，避免 Moire。
- 岩壁主形体、沙层、天空云和雾都分层写，比把所有噪声堆在一个 `map` 里更容易改写。

### 局限

- 代码体量大，预计算、打包、解包和渲染耦合较重；学习时应先拆出 `cubemap precompute -> surfFunc -> map -> trace`。
- 依赖 cubemap feedback/precompute；本地渲染器必须正确支持 cubemap pass 和 cubemap 作为输入。
- 对纹理内存和采样稳定性敏感；降低 cubemap 分辨率会直接影响岩壁细节和插值质量。
- 视觉运动是固定前进镜头，不是可任意探索的地形系统。

### 二次复查记录

这条是知识库里很重要的“用纹理/缓存换算力”的案例。Cube A 不是环境贴图，而是函数数据库：`funcFace0(convert2DTo3D(uv))` 把 3D 表面函数编码进 cubemap face，`funcFace1(uv)` 存 2D 沙地/切片函数；Image pass 的 `surfFunc3D`、`surfFunc2D` 再通过 `texMapCh`/`texMapSmoothCh` 读回这些预计算值。学习者应先看 pass 数据流，再看最终沙漠画面，否则会误以为它只是一个复杂 tunnel shader。

渲染端的结构仍然是经典 flythrough：`path(z)` 定义通道中心线并同步驱动相机和 lookAt，`map` 组合岩壁截面、cubemap 查表的表面函数、沙层距离和局部细节，`trace` 在走廊中推进。命中后 `normal`、`doBumpMap`、`softShadow`、`calcAO`、`GrungeTex`、`sand`、`getSky` 分别负责表面法线、沙纹、阴影、岩壁脏污、天空太阳和远雾。它复杂，但复杂是分层工程，而不是单个神秘函数。

教学上要强调它和普通 cubemap 反射完全不同：这里 cubemap 是多张 2D 存储面，承担 LUT/体素函数缓存角色。适合迁移到昂贵 noise/Voronoi、地形高度、材质 mask、程序 LUT 的预计算。边界是本地渲染器必须正确支持 cubemap pass 和 cubemap 输入；分辨率、通道打包和插值质量会直接影响最终画面。手册应配一张“Cube A 生成函数缓存 -> Image 查表 raymarch”的流程图。

### 质量审计记录

审计结论：这是 cubemap pass 作为函数数据库/LUT/体素缓存的沙漠通道 raymarch 工程案例，源码没有明确统一许可证。它应放在 multipass-feedback 与大型场景优化章节，而不只是 desert tunnel 视觉参考。

教学拆解应以 pass 数据流为入口：Common 定义 face/uv 映射和通道打包，Cube A 的 face 0 存 3D 表面函数、face 1 存 2D 沙地/切片函数；Image pass 的 `surfFunc3D/surfFunc2D` 不再现场算完整 Voronoi/noise，而是从 cubemap 查表并手动插值。随后 `path(z)` 同步相机和通道中心，`map/trace` 组合岩壁、沙层、天空和雾。

质量边界：依赖 cubemap pass 正确执行和较高分辨率缓存，打包/解包与渲染耦合较重。手册中应配“Cube A 生成函数缓存 -> Image 查表 raymarch”的流程图。
