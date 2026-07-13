# Radiance Cascades 3D

```yaml
id: X3XfRM
name: Radiance Cascades 3D
author: Mathis
source_url: https://www.shadertoy.com/view/X3XfRM
local_folder: assets/love-top-1000/000255-X3XfRM-Radiance_Cascades_3D
render_sample: artifacts/render-samples/X3XfRM-Radiance_Cascades_3D.png
deep_status: reviewed_code_preview_limited_radiance_cascades_cubemap
```

## 简介

一个把 Radiance Cascades 思路扩展到 3D 的实时全局光照实验。它用 cubemap pass 存储多级方向探针，再在主画面中把探针间接光、太阳直射、材质和反射合并，用 shader 展示多次反弹光照的近似方案。

## 视觉理解

本地截图基本是黑底上的白色几何/cubemap 切片，无法代表作者原始目标效果。结合代码和说明看，这个 shader 目标是 3D Radiance Cascades 全局光照实验，而不是抽象黑白图案；当前预览很可能受 cubemap pass、时间累积或本地渲染链路限制。

## 代码理解与教学拆解

### Pass 与数据流

这个工程不是把 cubemap 当环境贴图使用，而是把 Cube A 当成 surface probe radiance cache。Common 定义解析场景和材质；Cube A 在 cubemap pass 内按表面区域、cascade 层、probe 位置和方向 bin 写入间接光；Image 只做相机首交、读取 probe cache、叠加直射光和反射分支。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap `4dX3Rr` / Cube A radiance cache | 0:`4dfGRr` 最终相机画面 |
| Common | common | `common.glsl` | - | 场景求交、天空/太阳、材质标记和 BRDF 函数 |
| Cube A | cubemap | `cubemap.glsl` | 3:cubemap `4dX3Rr` / 上一帧或预览 cubemap；0:buffer `4dXGR8` 在 meta 中声明但当前 GLSL 没有采样 | 0:`4dX3Rr` surface probe radiance cache |

数据流可以分成四层：

1. Common 的 `TraceRay()` 是全工程共享的几何查询。它返回 `HIT(t, uv, uvo, res, n, c)`：`uv` 是命中表面的局部坐标，`uvo/res` 指向该表面在 probe atlas 中的偏移和尺寸，`n` 是法线，`c` 是材质颜色或特殊标记。`c.x < -1.5` 表示镜面物体，`c.x > 1.0` 表示发光体。
2. Cube A 先把 cubemap 的 `rayDir` 反解成一个二维 `UV`，只处理 `1024 x 3072` 的 atlas 有效区域。前 `1536` 高度描述房间六个面，后 `1536` 高度描述内部墙面；每个表面块都绑定自己的 `gTan/gBit/gNor/gPos/gRes`。
3. 在每个表面块内部，`probeCascade = floor(mod(UV.y, 1536.) / 256.)` 把 1536 高度拆成 6 个 256 高的 band。源码中的有效近场层是 cascade 0-4，最高 band 5 使用 `tInterval = 10000.` 做远场/天空兜底。`probeSize = 2^(cascade+1)` 同时决定一个 probe 的方向格大小、表面 probe 间距和 ray interval。
4. Image 的相机 ray 命中普通表面后，用 `uv + uvo` 找回对应表面 atlas 位置，再从 Cube A 的四个象限读间接光；随后做一次太阳 shadow ray。镜面物体不直接采 cache，而是先反射追踪到第二个表面，再读取第二表面的 probe cache。

和刚读完的 `Light Propagation Volume` 对照：LPV 把整个空间离散为 `32^3` voxel/probe，并在邻居 voxel 之间传播低阶 SH radiance；本例只在真实几何表面放 probe，用 cubemap atlas 存方向 bin 和 hit distance。前者适合低频体素 GI，后者更像 surface radiosity/radiance cascade cache，内存跟表面积而不是体积直接相关。

### 核心函数与带注释代码

`TextureCube()` 是理解本例的第一把钥匙。它把二维 atlas 坐标还原成 cubemap 方向，再从 `iChannel3` 采样。也就是说，`uv` 不是普通图片 UV，而是“某个 surface probe、某个方向 bin、某个 cascade band”的线性化地址。

```glsl
vec4 TextureCube(vec2 uv, float lod) {
    float tcSign = -mod(floor(uv.y*I1024), 2.)*2. + 1.;
    vec3 tcD = vec3(vec2(uv.x, mod(uv.y, 1024.))*I512 - 1., tcSign);
    if (uv.y > 4096.) tcD = tcD.xzy;
    else if (uv.y > 2048.) tcD = tcD.zxy;
    return textureLod(iChannel3, tcD, lod);
}
```

这里的 `1024` 是 cubemap face 的展开尺度。修改 face 高度、`I512/I1024` 或分支阈值，会直接让 atlas 地址和实际 cubemap face 错位，表现为 probe 读到错误方向、整片表面漏光或变黑。

Cube A 的表面 probe 分布由 `probeCascade/probeSize/probePositions` 决定。层级越高，`probeSize` 越大：同一块表面上 probe 位置更稀疏，但每个 probe 方向格更大，射线也走得更远。

```glsl
float probeCascade = floor(mod(UV.y, 1536.)/256.);
float probeSize = pow(2., probeCascade + 1.);
vec2 probePositions = gRes/probeSize;

vec3 probePos = gPos
    + mod(modUV.x, probePositions.x)*probeSize/256.*gTan
    + mod(modUV.y, probePositions.y)*probeSize/256.*gBit;

vec2 probeUV = floor(modUV/probePositions) + 0.5;
vec2 probeRel = probeUV - probeSize*0.5;
float probeThetai = max(abs(probeRel.x), abs(probeRel.y));
float probeTheta = probeThetai/probeSize*3.14192653;
```

这段代码同时做三件事：定位当前 texel 属于哪个表面 probe，定位它在该 probe 的方向方阵内哪个位置，并把方阵外圈转换成半球方向。调试时可以先把 `probeCascade`、`probeSize`、`probePos`、`probeTheta` 分别着色，确认 atlas 分块没有混乱。

每个 probe 方向只追一条 ray。近层 ray 短，负责细节；远层 ray 长，负责远处光和天空。命中普通表面时，Cube A 会读取那个表面自己的旧 probe cache 来形成一次 bounce；命中太阳可见方向时加直射光；没命中时写入天空光并用 `Output.w = -1.` 标记无实体命中。

```glsl
float tInterval = (1./64.)*probeSize*2.;
if (probeCascade > 4.5) tInterval = 10000.;

HIT rayHit = TraceRay(probePos + gNor*0.001, probeDir, tInterval, iTime);
if (rayHit.n.x > -1.5) {
    Output.w = rayHit.t;
    if (rayHit.c.x > 1.) {
        Output.xyz += rayHit.c;        // 发光材质直接注入 radiance
    } else if (dot(rayHit.n, probeDir) < 0.) {
        vec2 suv = clamp(rayHit.uv*128., vec2(0.5),
                         rayHit.res*0.5 - 0.5) + rayHit.uvo;
        Output.xyz = TextureCube(suv, 0.).xyz
                   + TextureCube(suv + vec2(rayHit.res.x*0.5, 0.), 0.).xyz
                   + TextureCube(suv + vec2(0., rayHit.res.y*0.5), 0.).xyz
                   + TextureCube(suv + rayHit.res*0.5, 0.).xyz;
        // 后面再加太阳 shadow ray，并乘以 rayHit.c 作为漫反射材质色。
    }
} else {
    Output.w = -1.;
    Output.xyz = GetSkyLight(probeDir);
}
```

`Output.xyz` 随后乘上半球方向 bin 面积和 `cos(theta)`，相当于把方向采样折算成 diffuse irradiance 的一个离散积分项。删掉 `cos(theta)` 会让掠射方向贡献过强，房间边缘更容易过亮。

`WeightedSample()` 是本例和普通 bilinear 采样的关键区别。它先找到父层 probe 的表面位置，再用父层对应方向的 `w` 通道 hit distance 判断当前 probe 是否被父层 probe “看见”。能看见时返回父层四个方向象限的 radiance 和权重 1；看不见时返回 0，避免把墙背后的光插值过来。

```glsl
float lProbeRayDist = TextureCube(luvo + floor(phiUV)*uvo + luvp).w;

if (lProbeRayDist < -0.5 ||
    length(relVec) < lProbeRayDist*cos(3.141592653*0.5 - theta) + 0.01) {
    vec2 luv = luvo + luvd + clamp(luvp, vec2(0.5), uvo - 0.5);
    return vec4(TextureCube(luv).xyz
              + TextureCube(luv + vec2(uvo.x, 0.)).xyz
              + TextureCube(luv + vec2(0., uvo.y)).xyz
              + TextureCube(luv + uvo).xyz, 1.);
}
return vec4(0.);
```

这不是严格三维可见性测试，而是作者注释中说的 flatland assumption。它能减少局部漏光，但在复杂几何、静态 probe 和 temporal merging 下仍会 flicker。把这段换成普通 bilinear，画面会更平滑但墙角漏光更明显；把权重判定调得过严，间接光会断裂和变暗。

Image pass 的读取路径很薄。普通表面只从四个 cache 区域相加，再叠加太阳直射并乘材质色；镜面分支多做一次反射追踪后读取第二命中表面的 cache。

```glsl
vec2 suv = clamp(rayHit.uv*128., vec2(0.5),
                 rayHit.res*0.5 - 0.5) + rayHit.uvo;
Color = TextureCube(suv, 0.).xyz
      + TextureCube(suv + vec2(rayHit.res.x*0.5, 0.), 0.).xyz
      + TextureCube(suv + vec2(0., rayHit.res.y*0.5), 0.).xyz
      + TextureCube(suv + rayHit.res*0.5, 0.).xyz;

if (TraceRay(sPos, sunDir, 10000., iTime).n.x < -1.5) {
    Color += sunLight*dot(rayHit.n, sunDir);
}
Color *= rayHit.c;
```

因此本例的主画面质量主要由 Cube A 是否稳定、probe atlas 是否正确、上一帧 cubemap 是否可用决定；Image 自身不是复杂 path tracer。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度。难度 5，定位：参考样本。

学习说明：

一个把 Radiance Cascades 思路扩展到 3D surface probe 的实时全局光照实验。它沿用 2D Radiance Cascades 的“近层高空间分辨率、远层长射线和方向缓存”思想，但 probe 不再铺在屏幕或 2D SDF 场上，而是硬编码到房间表面 atlas 中。读者应先理解 2D Radiance Cascades 的 cascade/cubemap 地址，再通过本例扩展到“表面 probe 如何承载 3D 房间的间接光”。

学习要点：
- 锚点关系：`Radiance Cascades` 是 2D SDF 绘制场的标准锚点，`Light Propagation Volume` 是体素 SH 传播边界案例，本例是 3D surface probe 变体/高阶案例。
- 共同骨架：把 radiance cache 拆成 cascade 层；低层短射线保局部细节，高层长射线补远处光；最终 pass 只查询 cache。
- 实际差异：本例的 probe 贴在真实几何表面，`HIT.uvo/res` 把相机或 bounce 命中点映射回 surface atlas；LPV 则按空间 voxel 查询。
- `Output.w` 存 hit distance，既服务 cascade merge，也服务 `WeightedSample` 可见性权重；只存 RGB radiance 会更容易漏光。
- 预览判断必须看 Cube A 分层和多帧稳定状态。本地黑白切片不是目标视觉，而是 cubemap/cache 链路不完整时的调试形态。

练习方向：
- 第一阶段画 probe 布局。把 Cube A 的 probe、cascade、cubemap 二维铺排做成 debug 图，标出 `probeCascade`、`probeSize`、surface probe position、theta/phi 方向和每层 ray interval。
- 第二阶段只做第一级 cascade。让每个 probe 方向 ray trace 解析场景，存储 radiance 与 hit distance，输出方向可见性和颜色图。先确认探针能“看见”场景。
- 第三阶段加入 cascade merge。实现 `WeightedSample` 合并上一层 probe，对比无可见性权重、距离权重过强、正常权重三版的漏光、变暗和边界 artifact。
- 第四阶段接 Image 读取。主画面先只采 `TextureCube` 的间接光，再逐步叠加太阳直射、GGX BRDF、天空光和反射二次追踪。每一步保留对照，避免把直接光误认为 GI。
- 第五阶段记录 temporal 行为。测试 temporal merge 的滞后、flicker、静态 probe 插值问题和相机移动后稳定时间，输出 Cube A 各 cascade 层与最终 Image 对照。
- 第六阶段写预览边界。当前本地黑白切片不能代表目标 GI；该条是实验性 3D Radiance Cascades / surface probe cache 案例，需要 cubemap pass、mipmap/lod 和累积状态完整支持。
- 增加 cascade/probe atlas viewer。显示 Cube A 中 5 级 cascade、probe position、probeSize、theta/phi 方向、ray interval、cubemap face/texel 和上一帧 ch3 来源。
- 做一级 probe raytrace 面板。每个 probe 方向的解析场景命中、radiance、hit distance、sky/sun contribution 和材质响应分开输出。
- 建 `WeightedSample` 合并调试。上一层 probe radiance、hit distance、可见性权重、距离权重过强/过弱、漏光/变暗 artifact 并排比较。
- 做 Image 光照来源剥离。只间接光、太阳直射、GGX BRDF、天空光、反射二次追踪、temporal merge 后最终图逐层开关。
- 前端展示建议：提供 radiance-cascade atlas debugger、probe-ray direction viewer、visibility-weighted merge panel、GI/direct light layer peel、temporal-flicker timeline、preview-limited cubemap badge 和“当前黑白切片非目标视觉”提示。

## 其他信息

### 可复用技巧

- 多 pass 可以把“光照探针缓存”和“最终相机画面”拆开，避免主 pass 一次性做完所有工作。
- cubemap 数据可铺平成 2D 纹理布局，在 Shadertoy buffer 中模拟方向探针。
- probe 合并时加入命中距离/可见性权重，可减轻漏光。
- 实验性 GI 文档要同时记录预览限制，避免错误截图污染后续训练笔记。

### 局限

- 当前本地预览不完整，视觉结论必须以源码结构为主。
- 方案带有 temporal merging 的滞后和 flicker，作者也在说明中承认这一点。
- 属于复杂 GI 实验，不是可直接复制到普通单 pass shader 的小技巧。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、复杂 GI、path/ray tracing、simulation/lighting 和 cubemap multi-pass；需要把“黑白切片截图”与真实 3D Radiance Cascades 实验分开。
- Pass / 状态结构：Common 定义解析 quad/box/sphere/cylinder 相交、场景材质、天空光、太阳光和 `BRDF_GGX`。Cube A 是核心 probe cache，使用 cubemap pass 和上一帧 cubemap ch3，在 cascade 0-4 与顶层远场 band 中按 surface probe position、方向 theta/phi、ray interval 和 `WeightedSample` 合并 radiance 与 hit distance。Image 只负责相机视图，命中表面后从 `TextureCube` 取间接光，结合太阳直射、材质和反射二次追踪。
- 资源判断：没有模型、贴图或音频资源；几何、材质和光照探针都是程序生成。唯一特殊依赖是本地 renderer 对 cubemap pass、mipmap/lod 和 temporal merge 的支持。
- 预览边界：本地截图像 cubemap/debug 切片，说明 Image 对 Cube A 的采样链路或累计状态没有完全稳定；这条不适合用单帧截图训练视觉标签。
- 调试建议：导出 Cube A 各 cascade 层和 Image 对照，加入 cubemap pass 回归；知识库拆“surface probe cubemap layout”“visibility weighted radiance cascade merge”“GI 预览失败诊断”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“3D Radiance Cascades / surface probe cubemap cache / 可见性加权间接光 / temporal merge GI”。它不是 path tracer，也不是普通抽象几何图；当前本地样张只显示黑白遮挡/切片，不能代表缩略图里的绿色房间全局光照效果。
- 源码证据：Common 提供解析几何相交、天空光、太阳光和 `BRDF_GGX`。Cube A 是核心，`mainCubemap` 按 `probeCascade`、`probeSize`、probe position 和 theta/phi 方向铺排 cascade 0-4 与顶层远场 band；`WeightedSample` 用上一层 probe 的 hit distance 估算可见性权重并合并 radiance。
- Image 证据：Image pass ray trace 相机视图，命中表面后用 `TextureCube` 从 cubemap probe 读取间接光，并叠加太阳直射；反射物体还会沿反射方向再次追踪并采样 cascades。源码注释明确讨论 temporal merging、static probe flicker 和插值限制。
- 预览状态：当前本地样张是黑白几何遮挡和切片形态，缩略图才显示房间 GI 目标；保留 `preview_limited_radiance_cascades_cubemap`，后续应导出 Cube A 分层和稳定后的 Image。
- 教学拆法：把它放在“实时 GI / radiance probe”章节，先讲 probe 布局和 ray interval，再讲 cascade merge 和 visibility weight，最后讲 Image 如何读取 probe 间接光；不要把当前黑白预览当视觉主体。
