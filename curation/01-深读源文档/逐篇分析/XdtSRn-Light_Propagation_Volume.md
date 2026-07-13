# Light Propagation Volume

```yaml
id: XdtSRn
name: Light Propagation Volume
author: paniq
source_url: https://www.shadertoy.com/view/XdtSRn
local_folder: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume
thumbnail: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume/thumbnail.jpg
render_sample: artifacts/render-samples/XdtSRn-Light_Propagation_Volume.png
deep_status: reviewed_visual_and_code_lpv_sh_propagation_deep
```

## 简介

一个 Shadertoy 版 `32^3` Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可见性来自 geometry volume，颜色来自 albedo volume，光能来自 radiance volume 的邻域传播。

## 视觉理解

原站缩略图是一个小型 Cornell-box 式 SDF 场景：红墙、蓝墙、白色球体、弯曲白色物体和地面被柔和间接光照亮。画面重点是彩色墙面对白色物体和地面的低频漫反射串色，说明它不是普通 SDF 直射光场景，而是在展示 voxel GI 的光传播效果。

本地截图是黑屏，不能代表原作。这个 shader 需要多个 buffer 在 `32^3` 体素 Light Propagation Volume 中逐帧传播球谐光照；自动 renderer 如果没有正确保持 Buffer C 历史、体素打包尺寸或足够的 settle frames，就容易得到空结果。

## 代码理解与教学拆解

### Pass 与数据流

这是参考 CryEngine 3 Light Propagation Volumes 的 Shadertoy 实现。它和 `Voxel Cone Tracing` 都属于“体素 GI 缓存”，但数据结构不同：`Voxel Cone Tracing` 把场景体素化成 mip cache 供 cone 查询；本例把场景压进 `32^3` probe/voxel 网格，让低阶球谐光照在邻居 voxel 之间逐帧传播。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer C / LPV radiance volume | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 geometry volume |
| Buffer B | buffer | `buffer_b.glsl` | - | 0:XsXGR8 albedo volume |
| Buffer C | buffer | `buffer_c.glsl` | 0:Buffer A geometry<br>1:Buffer B albedo<br>2:Buffer C self feedback | 0:4sXGR8 radiance volume |
| Common | common | `common.glsl` | - | - |

数据流可以拆成五层：

1. Common 定义 LPV 网格和场景。`lpvsizei = ivec3(32)`，总 voxel 数是 32768；同一个 Common 还定义 SDF 场景 `doModel()`、材质 `doMaterial()`、法线 `calcNormal()` 和低阶 SH 函数。
2. Buffer A 写 geometry volume。每个像素先反解成一个 `32^3` voxel 坐标，再映射到世界空间；如果 voxel 接近 SDF 表面，就把 `calcNormal()` 投影成 SH 并乘 opacity，作为后续传播的遮蔽方向。
3. Buffer B 写 albedo volume。它使用同样的 voxel-to-world 映射，对每个 voxel 调用 `doMaterial()`，给后续 bounce 传播提供反照率颜色。
4. Buffer C 写 radiance volume。它把 R/G/B 三个颜色通道分成三段写在同一张 2D buffer：第 0 段是 red SH，下一段 green，第三段 blue。每帧从上一帧 Buffer C 读邻居 SH 系数，结合 geometry occlusion 和 albedo bounce 传播一次。
5. Image pass raymarch 原始 SDF 场景。命中后把世界坐标转回 LPV 归一化坐标，用 `sample_lpv_trilin()` 读取 R/G/B SH irradiance，再乘材质颜色；可选 `calcFog()` 也沿视线采样 LPV，让低频间接光影响雾。

这条路径说明 LPV 是“状态系统 + 体素 GI”的案例，不是普通 SDF 直射光，也不是 path tracing。它牺牲高频准确性，换来固定 32^3 网格上的多帧低频漫反射和颜色串光。

### 核心函数与带注释代码

所有 pass 共用同一套 pack/unpack。3D voxel 先线性化为一维 index，再映射到 2D buffer 像素；Buffer C 还会在这个 index 上加 `channel * numvoxels`，把 RGB 三份 SH radiance 串联存放。

```glsl
const ivec3 lpvsizei = ivec3(32);
const vec3 lpvsize = vec3(lpvsizei);

float packfragcoord2(vec2 p, vec2 s) {
    // 2D 像素坐标 -> 一维像素序号。
    return floor(p.y) * s.x + p.x;
}

float packfragcoord3(vec3 p, vec3 s) {
    // 3D voxel 坐标 -> 一维 voxel 序号。
    return floor(p.z) * s.x * s.y + floor(p.y) * s.x + p.x;
}

vec2 unpackfragcoord2(float p, vec2 s) {
    // 一维序号 -> 2D buffer 坐标。
    float x = mod(p, s.x);
    float y = (p - x) / s.x + 0.5;
    return vec2(x, y);
}
```

LPV 用一阶近似的球谐表示方向光。`sh_project(n)` 把方向写成 `xyz + 常数项`，`shade_probe()` 再用法线方向 `shn` 计算 irradiance。它只能表达低频漫反射方向性，所以会比 path tracing 模糊，但存储和传播成本低。

```glsl
vec4 sh_project(vec3 n) {
    return vec4(n, sqrt(1.0/3.0));
}

float sh_dot(vec4 a, vec4 b) {
    return max(dot(a,b), 0.0);
}

vec4 sh_irradiance_probe(vec4 v) {
    const float sh_c0 = (2.0 - SHSharpness) * 1.0;
    const float sh_c1 = SHSharpness * 2.0 / 3.0;
    return vec4(v.xyz * sh_c1, v.w * sh_c0);
}

float shade_probe(vec4 sh, vec4 shn) {
    return sh_shade(sh_irradiance_probe(sh), shn);
}
```

Buffer A 是 geometry volume。它只处理前 32768 个有效 voxel 像素；`d > r` 表示 voxel 离表面太远，写空；否则把局部表面法线投影成 SH 并按 opacity 缩放。这个 volume 后续不是颜色，而是传播时的遮蔽方向和强度。

```glsl
float posidx = packfragcoord2(fragCoord.xy, iResolution.xy);
if (posidx < (lpvsize.x * lpvsize.y * lpvsize.z)) {
    vec3 pos = unpackfragcoord3(posidx, lpvsize);
    vec3 tpos = (pos - 0.5) / lpvsize;
    vec3 wpos = (tpos * 2.0 - 1.0) * 2.5 + vec3(0.0, 1.0, 0.0);

    float r = 1.7320508075689 / lpvsize.x;
    float d = doModel(wpos, iTime).x;

    if (d > r) {
        fragColor = vec4(0.0);
    } else {
        float opacity = 1.0 - max(d, 0.0) / r;
        fragColor = sh_project(calcNormal(wpos, iTime)) * opacity;
    }
}
```

Buffer B 使用同样的 voxel 地址和世界坐标映射，但写的是 albedo。这样 Buffer C 在 bounce 时可以从当前 voxel 周围取材质颜色，而不用重新在传播 pass 里推断材质。

```glsl
vec3 pos = unpackfragcoord3(posidx, lpvsize);
vec3 tpos = (pos - 0.5) / lpvsize;
vec3 wpos = (tpos * 2.0 - 1.0) * 2.5 + vec3(0.0, 1.0, 0.0);

// 只存反照率/材质色，供 LPV bounce 使用。
fragColor = doMaterial(wpos, iTime);
```

Buffer C 的地址分段是最容易读错的部分。`posidx` 先来自当前屏幕像素；`channel = floor(posidx / numvoxels)` 判断当前像素属于 R/G/B 哪一段；回读上一帧 LPV 时同样加 `channel * numvoxels`。`cmix` 用来从 albedo volume 中取当前颜色通道。

```glsl
numvoxels = lpvsize.x * lpvsize.y * lpvsize.z;
channel = floor(posidx / numvoxels);
posidx -= channel * numvoxels;

cmix = vec3(
    float(channel == 0.0),
    float(channel == 1.0),
    float(channel == 2.0));

vec4 fetch_lpv(vec3 p) {
    float posidx = packfragcoord3(p, lpvsize) + channel * numvoxels;
    vec2 uv = unpackfragcoord2(posidx, iChannelResolution[2].xy)
            / iChannelResolution[2].xy;
    return texture(iChannel2, uv);
}
```

Buffer C 每帧有两个分支：满足直接注入条件的 voxel 写入当前光照 SH，其余 voxel 从上一帧邻居传播而来。源码用 `cmix` 给 R/G/B 通道分别选择略暖的 `lightcolor`，因此三段 radiance volume 会分别更新。

```glsl
float d = doModel(wpos, iTime).x;
const float L = 1.0;

if (d >= L) {
    vec3 n = calcNormal(wpos, iTime);
    float lightcolor = dot(cmix, vec3(1.0, 0.9, 0.85));

    // 当前 channel 的直接光注入，写成 SH 方向分布。
    fragColor = sh_project(-n) * 20.0 * lightcolor;
} else {
    // 其余 voxel 进入 neighbor propagation 分支。
    vec4 shsumcoeffs = vec4(0.0);
}
```

传播的核心是 `accum_face()`。它从邻居 voxel 的 SH 系数中取入射方向通量，乘 face solid angle；再用 geometry volume 的 SH 遮蔽削弱通量；如果启用 bounce，就把被当前几何反射的部分按 albedo 加回结果。

```glsl
vec4 accum_face(vec4 shcoeffs, int i, int j, int dim, int face_dim,
                vec3 p, vec3 offset, vec3 face_offset,
                vec4 gvcoeffs, vec4 gvrefcoeffs, float gvrefcolor) {
    if (i == j) return vec4(0.0);

    vec3 dirw = normalize(face_offset - offset);
    vec4 indirsh = sh_project(dirw);
    vec4 invindirsh = sh_project(-dirw);

    float influx = sh_dot(shcoeffs, indirsh) * solid_angle;
    float occluded = sh_dot(gvcoeffs, indirsh);
    float outflux = influx * (1.0 - occluded);

    vec4 result = sh_project(dirw) * outflux;

    float reflected = outflux * sh_dot(gvrefcoeffs, invindirsh);
    if (reflected > 0.0) {
        result += gvrefcoeffs * (reflected * gvrefcolor);
    }
    return result;
}
```

每个 voxel 会从六个轴向邻居收集传播结果。源码先把周围 8 个 geometry/albedo 角点平均成六个面值 `gv4/bc4`，再对六个方向调用 `sample_neighbors()`；这就是 LPV 在网格上逐帧扩散低频光的地方。

```glsl
shsumcoeffs += sample_neighbors(0, 2, pos, e.zzx, gv4[0]);
shsumcoeffs += sample_neighbors(1, 2, pos, e.zzy, gv4[1]);
shsumcoeffs += sample_neighbors(2, 1, pos, e.zxz, gv4[2]);
shsumcoeffs += sample_neighbors(3, 1, pos, e.zyz, gv4[3]);
shsumcoeffs += sample_neighbors(4, 0, pos, e.xzz, gv4[4]);
shsumcoeffs += sample_neighbors(5, 0, pos, e.yzz, gv4[5]);

fragColor = shsumcoeffs;
```

Image pass 消费 LPV。`fetch_lpv(p, channel)` 分别读 R/G/B 的 SH 系数，再用当前着色方向 `shn` 得到 RGB irradiance。`sample_lpv_trilin()` 默认启用三次二次插值，避免 32^3 体素网格在画面上显块；`doLighting()` 命中 SDF 后把世界坐标映射回 LPV 空间，并把材质色乘以 LPV 间接光。

```glsl
vec3 fetch_lpv(ivec3 p, vec4 shn) {
    vec4 shr = fetch_lpv(p, 0);
    vec4 shg = fetch_lpv(p, 1);
    vec4 shb = fetch_lpv(p, 2);
    return vec3(shade_probe(shr, shn),
                shade_probe(shg, shn),
                shade_probe(shb, shn));
}

vec3 doLighting(vec3 pos, vec3 nor, vec3 rd, float dis, vec4 mal) {
    vec3 tpos = ((pos - vec3(0.0,1.0,0.0)) / 2.5) * 0.5 + 0.5;
    vec4 shn = sh_project(-reflect(rd, nor));

    // 最终 SDF 表面不重新算 GI，而是查询 LPV radiance volume。
    return mal.rgb * sample_lpv_trilin(tpos, shn);
}
```

### 教学拆解与改写

这个 shader 适合放在“多 pass 状态系统”和“全局光照近似”交叉处学习：

1. 先单独理解 3D 体素如何打包进 2D buffer。所有黑屏、错色、闪烁问题都可能来自 pack/unpack 或 channel 分段错位。
2. 再把 LPV 数据分三层：geometry volume 负责遮蔽方向，albedo volume 负责反弹颜色，radiance volume 负责逐帧传播的 SH 光照。
3. 最后读 Image pass，确认最终 SDF 着色不是重新计算 GI，而是把命中点映射回 LPV 采样间接光。

和 path tracing 相比，它牺牲高频准确性，换来固定体素网格上的实时低频漫反射。学习重点是数据组织和稳定传播，不是物理精确。它也应与 `Voxel Cone Tracing` 分开：后者用体素 mip 做 cone 查询，本例用邻域传播更新 probe radiance。

额外建议把它和 `Path traced GI` 对照学习：path tracing 每个像素沿随机路径采样，噪声高但细节潜力高；LPV 先把世界压进 32^3 体素，再让低阶 SH 光能逐帧扩散，结果更平滑但会光漏。

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个 Shadertoy 版 `32^3` Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可见性来自 geometry volume，颜色来自 albedo volume，光能来自 radiance volume 的邻域传播。

学习要点：
- 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。
- LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。
- 球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。
- 复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。

练习方向：
- 第一阶段先实现体素地址系统。写 `packfragcoord3/unpackfragcoord2`，把 `32^3` voxel 坐标映射到 2D buffer，并输出 xyz 坐标渐变、slice id、边界线和反向解码误差；没有可靠布局，后面 LPV 全部不可读。
- 第二阶段拆三类 volume。分别生成 geometry volume、albedo volume、radiance volume 的 debug 视图，明确 geometry 存遮挡/法线，albedo 存反射颜色，radiance 存传播光能；不要把 LPV 当成一个黑盒后期。
- 第三阶段写 geometry volume。对每个 voxel 采样 SDF 场景，靠近表面的 voxel 写入 opacity 和 `sh_project(normal)`，并显示表面厚度、法线方向和 SH 系数；理解低阶 SH 如何表达方向遮蔽。
- 第四阶段写 albedo volume。把 SDF 场景材质映射进 voxel，输出 voxel albedo、材质 id 和空 voxel；观察体素化时薄物体和材质边界如何丢细节。
- 第五阶段只传播一个颜色通道。Buffer C 先只让单色光从一个注入点传播，检查六方向 neighbor sampling、face accumulation、occlusion 和 bounce；确认能量扩散方向正确后再扩展 RGB。
- 第六阶段扩展到 R/G/B 三段 layout。检查 `channel * numvoxels` 的索引没有错位，分别显示 R/G/B radiance slice 和 SH 系数；这一步用于排查最常见的 channel packing bug。
- 第七阶段在 Image pass 中采样 LPV。raymarch 命中原 SDF 后用 `sample_lpv_trilin` 读取 irradiance，并额外沿视线采样雾光；比较无 LPV、单 bounce、持续传播、多帧稳定后的低频 diffuse GI。
- 最后记录 LPV 边界：需要多帧历史、正确 packing、低阶 SH 和 32^3 分辨率约束；天然会有低频、光漏和细节模糊，但它清楚展示了体素 GI 缓存的工程结构。

## 其他信息

### 可复用技巧

- 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。
- LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。
- 球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。
- 复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。
- 用同一个 SDF 场景同时生成体素缓存和最终 raymarch 画面，可以避免 mesh 资产和 UV 展开。
- LPV 很适合做“GI debug view”：单独显示 geometry、albedo、R/G/B radiance channel 和最终采样结果。

### 局限

- 当前本地样本黑屏，后续需单独调试多 buffer 历史、`32^3` 打包尺寸和 Buffer C 传播帧数。
- LPV 是低频 diffuse GI，不能表达锐利阴影、镜面反射或高频间接光。
- 光泄漏、体素分辨率不足和边界稳定性是 LPV 的天然问题，不能把它当 path tracing 结果。
- 源码把 SDF 场景、体素化、传播和渲染耦合在一个 Shadertoy 工程中，复用时需要拆模块。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级，原因包括预览受限、`32^3` LPV、球谐光照、multi-pass propagation 和体素打包复杂度；需要把当前黑屏定位到体积数据链路，而不是视觉内容缺失。
- Pass / 状态结构：Common 定义 `lpvsizei=ivec3(32)`、2D/3D pack/unpack、SDF `doModel`、`doMaterial`、SH 投影/点积/irradiance。Buffer A 把场景采进 geometry volume，存 `sh_project(normal)*opacity`；Buffer B 存 albedo volume；Buffer C 读取 geometry/albedo/上一帧 LPV，按 RGB channel 分三段写 `32^3` radiance volume，`sample_neighbors` 从六方向邻居取 SH，`accum_face` 结合 solid angle、occlusion、反照率和 bounce 传播光。Image raymarch SDF 后用 `sample_lpv_trilin` 或 debug sampling 读取 LPV 给材质着色。
- 资源判断：没有模型、贴图或音频资源；场景和体素光照全程序生成。关键运行要求是 `32^3` 体素到 2D buffer 的尺寸/坐标一致，以及 Buffer C 历史反馈保留。
- 预览边界：黑屏最可能来自 LPV buffer 未初始化/未传播、channel 分段错位或自动 renderer 没有等待传播帧。
- 教学定位：放入“体素 GI / Light Propagation Volume / SH 低频光照 / 多帧传播缓存”章节；后续导出 geometry volume、albedo volume、LPV RGB SH 三段和 Image。

### 质量审计记录

审计结论：这篇应归入 multi-pass voxel GI / Light Propagation Volume / spherical-harmonics radiance propagation。它是低频 diffuse GI 缓存系统，不是 path tracing、screen-space GI 或普通 SDF 直射光 demo。

教学手册中建议按数据链路讲：Common 先定义 `lpvsizei=32^3`、SDF 场景和 `packfragcoord3/unpackfragcoord2`；Buffer A 写 geometry volume，把靠近表面的体素法线投影成 SH 遮蔽；Buffer B 写 albedo volume；Buffer C 把 RGB 三个 radiance channel 分三段存入同一张 2D buffer，并通过 `sample_neighbors/accum_face` 从六方向邻居取 SH 光通量，叠加 occlusion 与 bounce；Image pass raymarch 原 SDF 后用 `sample_lpv_trilin` 采样 LPV 给材质着色。

质量边界：源码未见明确许可证，并引用 CryEngine 3 LPV 论文与注释资料。当前本地黑屏应标为运行链路限制，不应把视觉样本当作算法失败；它需要多帧 Buffer C 历史、正确 3D-to-2D 打包尺寸和 channel 分段一致。学习重点是体素缓存与低阶 SH 传播，LPV 天然会有低频、光漏和分辨率边界。
