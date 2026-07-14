# Path Tracing (Disney BRDF)

```yaml
id: cll3R4
name: Path Tracing (Disney BRDF)
author: XT95
source_url: https://www.shadertoy.com/view/cll3R4
local_folder: assets/love-top-1000/000114-cll3R4-Path_Tracing_Disney_BRDF_
thumbnail: assets/love-top-1000/000114-cll3R4-Path_Tracing_Disney_BRDF_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_disney_brdf_path_tracer
```

## 简介

Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。Buffer A 对每个像素做随机采样和最多 6 次 bounce，按 Disney diffuse/specular 在 diffuse lobe 与 GGX specular lobe 之间抽样；Buffer B 把连续帧平均起来降低噪声；Image pass 负责 ACES tonemapping。它适合作为“实时 shader 里如何组织 path tracer + BRDF sampling + progressive accumulation”的教学样本。

## 视觉理解

缩略图显示的是一组材质球阵列：不同球体在同一平面和天空光环境下呈现金属、粗糙、镜面、半暗彩色和少量自发光材质。画面有明显路径追踪噪声，但噪声不是主体；主体是 PBR/BRDF 材质响应的对比展示。

原始标签包括：pathtracing, brdf, pbr, ggx, disney。

原始描述线索：What's better than writing a pathtracer! Next stop : BSDF!

本地索引目前没有生成本地样张，因此前端只能用缩略图作为视觉证据。源码与缩略图一致：Common 负责随机数、SDF 场景、天空和相机状态编码，Buffer A 生成单帧 path tracing 样本，Buffer B 渐进累积，Image 做 ACES 和 gamma。

## 代码理解与教学拆解

### Pass 与数据流

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

这篇是 `Disney BRDF/BSDF 与路径追踪材质系统` 子路线的最小案例。它和前一批 MIS 案例的学习重心不同：MIS 路线问“同一条直接光路径由哪种估计器生成更稳”，本篇问“每个 bounce 如何在材质 lobe 中抽样，并用 `brdf / pdf` 推进路径能量”。源码没有显式 direct-light MIS，光来自 emissive 材质和 `skyColor()` 环境；采样重点是 diffuse lobe 与 specular GGX VNDF lobe 的选择、PDF 和 throughput。

数据流可以按四层读：

1. `Common` 定义随机数、颜色空间辅助、GGX/Fresnel 函数、SDF `map()`/`trace()`/`normal()`、大气天空和相机状态 `Data` 的 `readData()`/`writeData()`。
2. `Buffer A` 从 Buffer B 读取上一帧相机状态，按 jittered pixel 生成相机射线，调用 `pathtrace()` 得到单帧 raw radiance 和首命中深度。
3. `Buffer B` 读取 raw frame、上一帧累积结果和 keyboard；默认 `MODE 1` 用 `refreshTime` 做 progressive average，并在第一行像素写回相机参数、旧相机、旧鼠标和刷新时间。
4. `Image` 从 Buffer B 取已经累积的颜色，执行 ACES tonemap 和 gamma 输出。

Buffer A 的 `iChannel0` 是上一轮 raw frame，当前源码里不直接使用；`iChannel1` 才是 Buffer B 状态。Buffer B 的 `iChannel0` 是自身历史，`iChannel1` 是 Buffer A raw frame，`iChannel2` 是键盘输入。这个读写关系决定了调试顺序：先看 Buffer A raw sample 是否合理，再看 Buffer B 的累积和第一行状态像素是否被正确保留，最后才看 Image 色调映射。

### 核心函数与带注释代码

SDF 场景只负责提供可命中表面。`SCENE == 0` 时，`map()` 把 x/z 坐标重复成球阵列，再用边界裁掉过宽区域；非 furnace test 时额外加入地面。`trace()` 最多 sphere tracing 256 步，`normal()` 用距离场差分求法线。

```glsl
float map(vec3 p) {
    float d = 99999.;
    vec3 pp = p;
    p.xz = mod(p.zx, 1.) - .5;
    d = min(d, length(p - vec3(0., .4, 0.)) - .4); // 重复材质球
    d = max(d, abs(pp.z) - 5.);
    d = max(d, abs(pp.x) - 3.);

    #if !FURNACE_TEST
        d = min(d, p.y); // 地面
    #endif
    return d;
}

float trace(vec3 ro, vec3 rd, vec2 nf) {
    float t = nf.x;
    for(int i = 0; i < 256; i++) {
        float d = map(ro + rd * t);
        if(t > nf.y || abs(d) < 0.001) break;
        t += d;
    }
    return t;
}
```

材质不是贴图读取，而是由世界位置哈希生成。球体得到随机 `roughness/metallic/albedo`，少量球通过 `step(rnd.y, .02)` 变成 emissive；地面是金属 roughness 0.5。这样可以用很少几何构造出材质网格。

```glsl
Material getMaterial(vec3 p, inout vec3 n) {
    Material mat = newMaterial();
    if (abs(map(p) - p.y) > 0.001) {
        vec3 rnd = hash3(floor(p + 1000.));
        mat.roughness = rnd.y * rnd.y;
        mat.metallic = rnd.x;
        mat.albedo = hash3(floor(p)) * .75;
        mat.emissive = mat.albedo * step(rnd.y, .02);
    } else {
        mat.metallic = 1.;
        mat.roughness = .5;
    }
    return mat;
}
```

BRDF 只实现 Disney diffuse 和 isotropic GGX specular。`evalDisneyDiffuse()` 用 Schlick 形式给 grazing angle 加强；`evalDisneySpecular()` 用 `D_GTR * F * G / (4 NoL NoV)` 评估高光。它不是完整 Disney principled BRDF，没有 clearcoat、sheen、anisotropy、subsurface 或 transmission。

```glsl
vec3 evalDisneyDiffuse(Material mat, float NoL, float NoV, float LoH, float roughness) {
    float FD90 = 0.5 + 2. * roughness * pow(LoH, 2.);
    float a = F_Schlick(1., FD90, NoL);
    float b = F_Schlick(1., FD90, NoV);
    return mat.albedo * (a * b / PI);
}

vec3 evalDisneySpecular(Material mat, vec3 F, float NoH, float NoV, float NoL) {
    float roughness = pow(mat.roughness, 2.);
    float D = D_GTR(roughness, NoH, 2.);
    float G = GeometryTerm(NoL, NoV, pow(0.5 + mat.roughness * .5, 2.));
    return D * F * G / (4. * NoL * NoV);
}
```

`sampleDisneyBRDF()` 是核心。它先按 GGX VNDF 采 microfacet normal，用 `mix(vec3(0.04), albedo, metallic)` 得到 F0，再按 diffuse weight 与 Fresnel luma 得到 lobe 概率。diffuse 分支用 cosine hemisphere；specular 分支用微表面法线反射。返回值约定为 `brdf.rgb = f(l,v) * cos / strategyPdf` 里的分子部分，`brdf.a = lobeProbability * pdf`，后续 `pathtrace()` 再统一除以 `brdf.a`。

```glsl
vec4 sampleDisneyBRDF(vec3 v, vec3 n, Material mat, inout vec3 l) {
    float roughness = pow(mat.roughness, 2.);

    vec3 t, b;
    basis(n, t, b);
    vec3 V = toLocal(t, b, n, v);
    vec3 h = SampleGGXVNDF(V, roughness, roughness, frand(), frand());
    h = toWorld(t, b, n, h.z < 0.0 ? -h : h);

    vec3 f0 = mix(vec3(0.04), mat.albedo, mat.metallic);
    vec3 F = F_Schlick(f0, dot(v, h));

    float diffW = 1. - mat.metallic;
    float specW = luma(F);
    float invW = 1. / (diffW + specW);
    diffW *= invW;
    specW *= invW;

    vec4 brdf = vec4(0.);
    if (frand() < diffW) {
        l = cosineSampleHemisphere(n);
        h = normalize(l + v);

        float NoL = dot(n, l);
        float NoV = dot(n, v);
        if (NoL <= 0. || NoV <= 0.) return vec4(0.);
        float LoH = dot(l, h);
        float pdf = dot(n, l) / PI;

        brdf.rgb = evalDisneyDiffuse(mat, NoL, NoV, LoH, roughness) * (1. - F) * NoL;
        brdf.a = diffW * pdf;
    } else {
        l = reflect(-v, h);
        float NoL = dot(n, l);
        float NoV = dot(n, v);
        if (NoL <= 0. || NoV <= 0.) return vec4(0.);
        float NoH = min(dot(n, h), .99);
        float pdf = GGXVNDFPdf(NoH, NoV, roughness);

        brdf.rgb = evalDisneySpecular(mat, F, NoH, NoV, NoL) * NoL;
        brdf.a = specW * pdf;
    }
    return brdf;
}
```

`pathtrace()` 最多 6 次 bounce。命中天空时加入 `skyColor(rd, sundir) * abso` 并结束；命中表面时先加 emissive，再用 `brdf.rgb / brdf.a` 更新 throughput。这里的 `abso` 实际就是路径 throughput，不是体积吸收系数。

```glsl
vec4 pathtrace(vec3 ro, vec3 rd) {
    vec3 acc = vec3(0.);
    vec3 abso = vec3(1.);

    const int BOUNCE_COUNT = 6;
    for(int i = 0; i < BOUNCE_COUNT; i++) {
        float t = trace(ro, rd, vec2(0.01, 1000.));
        vec3 p = ro + rd * t;

        if(t > 1000.) {
            acc += skyColor(rd, sundir) * abso;
            break;
        }

        vec3 n = normal(p, t);
        Material mat = getMaterial(p, n);
        vec4 brdf = sampleDisneyBRDF(-rd, n, mat, outDir);

        acc += mat.emissive * abso;
        if(brdf.a > 0.) abso *= brdf.rgb / brdf.a;

        ro = p + n * 0.01;
        rd = outDir;
    }
    return vec4(acc, firstDepth);
}
```

Buffer B 的默认 `MODE 1` 是运行平均。`refreshTime` 是当前相机/参数开始累积的帧号，鼠标、W/S、Space 都会把 `needRefresh` 置真；未刷新时权重 `1/(iFrame-refreshTime+1)` 把 raw frame 混入历史。

```glsl
#define MODE 1

vec4 rawCol = texture(iChannel1, rawUv); // Buffer A 单帧样本
vec4 col = rawCol;
Data data = readData(iChannel0, invRes); // Buffer B 自反馈状态

if(!needRefresh) {
    float w = 1. / (float(iFrame) - data.refreshTime + 1.);
    col = lastCol * (1. - w) + col * w;
} else {
    data.refreshTime = float(iFrame);
}

if(fragCoord.y < 1.) {
    col = writeData(col, fragCoord, data); // 第一行写相机和刷新状态
}
```

Image pass 只接收 Buffer B 的累积颜色并做显示映射：

```glsl
vec3 col = texture(iChannel0, uv).rgb;
col = ACES(col);
fragColor = vec4(pow(col, vec3(1./2.2)), 1.0);
```

### 教学拆解与改写

#### 1. 为什么它不是普通 SDF 几何展示

SDF 在这里主要承担“可求交场景”的职责：`map()` 写出球阵列、box 版本和地面，`trace()` 通过 sphere tracing 找到首个命中点，`normal()` 从距离场差分出法线。真正的学习核心不在几何造型，而在命中点之后如何选择材质、采样 BRDF、更新 throughput，并把多次 bounce 累积成全局光照近似。

#### 2. Disney BRDF 在这个 shader 里的简化版本

源码只实现了 diffuse 和 isotropic specular 两个部分。diffuse 使用 Disney diffuse 形式，通过 `F_Schlick()` 给 grazing angle 做增强；specular 使用 GGX microfacet，`D_GTR()` 负责法线分布，`GeometryTerm()` 处理遮蔽/遮挡，`F_Schlick()` 给 Fresnel。它没有完整 Disney principled BSDF 的 clearcoat、sheen、anisotropy、subsurface 等参数，因此更适合当作入门版 BRDF 采样骨架。

#### 3. `sampleDisneyBRDF()` 的关键结构

`sampleDisneyBRDF()` 先用 `SampleGGXVNDF()` 按可见法线分布采样 microfacet normal，再按 metallic 与 Fresnel 估算 diffuse/specular 两个 lobe 的抽样概率。抽到 diffuse 时走 cosine hemisphere；抽到 specular 时用 microfacet normal 反射视线。返回值的 `rgb` 是当前样本贡献，`a` 存 pdf，后续 `pathtrace()` 用 `brdf.rgb / brdf.a` 更新 throughput，这是理解 Monte Carlo importance sampling 的核心。

#### 4. Buffer B 为什么重要

单帧 path tracing 必然噪声很大。Buffer B 默认 `MODE 1`，把当前 raw frame 与上一帧累积结果按样本数加权平均；相机移动、鼠标操作、W/S 缩放或 Space 会触发 refresh，让累积从新视角重新开始。源码还保留了 temporal reprojection 方案，包含 world position 重建、旧相机投影、深度 rejection 和 YCoCg 颜色夹取，适合继续学习实时降噪和 TAA 的边界。

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

Path Tracing (Disney BRDF) 是一个教育向 PBR 路径追踪 shader。它用 SDF 写出一组重复球体和平面，再给每个球分配不同 albedo、metallic、roughness 和 emissive 参数。Buffer A 对每个像素做随机采样和最多 6 次 bounce，按 Disney diffuse/specular 在 diffuse lobe 与 GGX specular lobe 之间抽样；Buffer B 把连续帧平均起来降低噪声；Image pass 负责 ACES tonemapping。它适合作为“实时 shader 里如何组织 path tracer + BRDF sampling + progressive accumulation”的教学样本。

案例家族关系：
- 锚点案例：本篇是 Disney BRDF/BSDF 路线的最小锚点，负责讲 diffuse/specular lobe、GGX VNDF、`brdf.rgb/brdf.a` 和 progressive accumulation。
- 变体案例：`Path Tracing (Disney BSDF)` 在此基础上加入 specular refraction、transmission、IOR、inside/outside 和 Beer absorption。
- 边界案例：`GLSL smallpt` 讲 DIFF/SPEC/REFR 基础分支，但不是 PBR/Disney 材质系统；`Path Tracer MIS (progressive)` 讲直接光 MIS 和纹理 GGX，不是 Disney lobe 体系。
- 高阶延伸：读完本篇再进入 spectral path tracer，可以把 RGB lobe sampling 与波长采样、色散和显示转换分开理解。

学习要点：
- 用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。
- 把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 throughput 更新方式。
- 用 GGX VNDF 采样 specular lobe，可以比直接采法线分布更贴近可见微表面。
- 用独立 buffer 做 progressive accumulation，让单帧随机噪声随时间收敛。

练习方向：
- 第一阶段只搭 SDF 场景：球阵列、地面、法线和 material id。把每个球的 albedo、metallic、roughness、emissive 单独显示成调试图，确认材质参数网格可读。
- 第二阶段实现 `evalDisneyDiffuse()`，先关闭 specular，只看 diffuse grazing、baseColor 和 roughness 对漫反射的影响。用同一球体扫 roughness，避免把路径追踪噪声误认为 BRDF 特性。
- 第三阶段实现 `evalDisneySpecular()` 与 isotropic GGX，高亮观察法线方向、视角、roughness 和 metallic 对高光大小的影响。单独输出 specular lobe 权重，理解金属球为什么主要由镜面反射决定。
- 第四阶段在 `sampleDisneyBRDF()` 中拆 diffuse lobe 与 specular lobe：diffuse 用 cosine hemisphere，specular 用 `SampleGGXVNDF()`，并把 pdf 放到 alpha 或调试通道。先看采样方向分布，再接入 path tracer。
- 第五阶段在 `pathtrace()` 中用 `brdf.rgb / brdf.a` 更新 throughput，对比只 diffuse、只 specular、mixed lobe 三种收敛速度和噪声形态。重点记录低 roughness 金属为什么更容易出现高方差亮点。
- 第六阶段加入 direct emissive、环境色和最多 1/2/4/6 bounce 对照。记录二次反弹如何影响暗部、彩色溢光和金属反射，明确 bounce 数是质量与成本的主要开关。
- 第七阶段接入 Buffer B progressive accumulation、相机刷新、随机种子和重置逻辑。移动相机或修改材质时必须清空累积，否则旧样本会拖出错误残影。
- 第八阶段接 ACES tonemapping，并写教学边界：它是实时 shader 中组织 path tracer、Disney BRDF sampling 和 progressive accumulation 的样本，不是完整离线渲染器或生产级 PBR 校准工具。

前端与 AI 索引展示建议：
- 增加 BRDF-material grid inspector。显示每个球的 albedo、metallic、roughness、emissive、material id、法线和命中距离。
- 做 Disney-lobe sampler panel。拆开 `evalDisneyDiffuse`、`evalDisneySpecular`、Fresnel、GGX VNDF、diffuse/specular lobe 概率、sample direction 和 pdf。
- 建 path-throughput debugger。逐 bounce 显示命中材质、emission、sampled lobe、`brdf.rgb/brdf.a`、throughput、sky miss 和最大 bounce 对贡献的影响。
- 做 progressive-accumulation monitor。展示 Buffer A 单帧 raw sample、Buffer B 样本数、相机刷新、Space/W/S 控制、旧样本清空和 ACES/gamma 输出。
- 前端展示建议：提供 material-parameter grid、diffuse/specular lobe visualizer、GGX VNDF sample distribution、bounce contribution table、accumulation convergence graph、reprojection-disabled note、thumbnail/sample-status badge 和“教育向 Disney BRDF path tracer 非完整 principled BSDF/生产渲染器”提示。

## 其他信息

### 可复用技巧

- 用 SDF 提供轻量可求交场景，再把主要复杂度放在材质和采样策略上。
- 把 BRDF 采样函数设计成“返回贡献 + pdf”，方便 path tracer 用统一的 throughput 更新方式。
- 用 GGX VNDF 采样 specular lobe，可以比直接采法线分布更贴近可见微表面。
- 用独立 buffer 做 progressive accumulation，让单帧随机噪声随时间收敛。
- 在累积 buffer 里保存相机状态和 refresh 时间，是实时 path tracing shader 常见的工程结构。

### 局限

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- BRDF 只覆盖 Disney diffuse + isotropic GGX specular，不是完整 Disney principled BSDF。
- 默认场景更像材质采样测试台，不追求复杂构图或造型。
- Buffer B 的 temporal reprojection 代码不是默认模式，学习时应先理解 progressive accumulation，再看 reprojection 分支。

### 二次复查记录

复查日期：2026-07-03

这是一个很明确的教育向 path tracer：Buffer A 做单帧路径追踪，Buffer B 做渐进累积和相机状态管理，Image pass 做 ACES tonemapping/gamma。核心价值是 Disney diffuse + isotropic specular 的 BRDF 采样，而不是单纯 SDF 场景展示。

源码关键路径：

- Common 里包含随机数、hash、SDF `map()`、`trace()`、天空模拟、数据读写和相机状态编码。
- `SampleGGXVNDF()` / `GGXVNDFPdf()` 是 specular 采样核心，使用 GGX visible normal distribution。
- Buffer A 的 `evalDisneyDiffuse()`、`evalDisneySpecular()`、`sampleDisneyBRDF()` 负责 BRDF 评估与采样。
- `sampleDisneyBRDF()` 根据 metallic / Fresnel 权重在 diffuse 和 specular lobe 之间选择；diffuse 用 cosine hemisphere，specular 用 microfacet normal 反射。
- `pathtrace()` 最多 6 次 bounce，miss 时返回 skyColor，命中时累积 emission，并用 `brdf.rgb / brdf.a` 更新 throughput。
- Buffer B 默认做 progressive accumulation；源码里也保留了 temporal reprojection 模式代码。
- 相机控制、旧相机参数、刷新时间和鼠标状态写在首行数据区，Space / 鼠标 / W/S 都会触发或影响累积刷新。

可学习点：

- 适合放入“路径追踪 / PBR / BRDF 采样”知识库，不应只按画面风格归为几何 demo。
- `brdf.a` 作为 pdf 通道返回，再用于 throughput，是学习 Monte Carlo path tracing 的关键结构。
- Buffer B 的累积逻辑适合复用到其他低噪声实时 path tracing shader。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“材质物体 / 金属_PBR”或同级 PBR 材质展示，而不是“抽象与图案 / 噪声纹理”。缩略图主体是多种 roughness、metallic、emissive 和 albedo 的材质球；随机噪声只是 path tracing 未完全收敛的采样噪声，不是程序噪声纹理效果。

技术标签保留“路径追踪”“PBR_BRDF”“SDF_Raymarching”“时间累积”“多 Pass 管线”“键盘/鼠标交互”“色调映射”。移除“流体模拟”“空间能量”“体积云/体积渲染”等误判；源码里的 skyColor 是环境光和雾化背景，不是星空/星云主题，也不是画面核心的体积效果。Buffer B 的累积不是流体反馈，画面里的随机颗粒是 path tracing 采样噪声，不是 procedural noise / value noise / Perlin noise 效果。

资源判断：没有模型资源；没有 texture/media 主体输入；keyboard 只用于 W/S、Space 和相机刷新控制。本地预览能力仍是 visual-only，因为 `render_sample` 为空，但源码、thumbnail 和 pass 结构足以支撑技术审计。
