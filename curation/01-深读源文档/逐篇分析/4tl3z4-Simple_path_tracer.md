# Simple path tracer

```yaml
id: 4tl3z4
name: Simple path tracer
author: reinder
source_url: https://www.shadertoy.com/view/4tl3z4
local_folder: assets/love-top-1000/000128-4tl3z4-Simple_path_tracer
thumbnail: assets/love-top-1000/000128-4tl3z4-Simple_path_tracer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simple_path_tracer_restricted
```

## 简介

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

## 视觉理解

画面是 Cornell-box 风格的小房间：红墙、绿墙、白色墙面、两个球体和一个移动球形光源。中间有一条分割线，左右对比 path tracer 是否启用 direct light sampling；没有直接采样的一侧噪声更重、收敛更慢。

原始描述说明这个 shader 展示有无 direct light sampling 的 path tracer 差异。源码注释标明 Creative Commons Attribution-NonCommercial-ShareAlike 4.0。

## 代码理解与教学拆解

### Pass 与数据流

这是 `Basic Montecarlo` 与 `GLSL smallpt` 之后应读的 direct light sampling 对照样本。它不使用 feedback buffer，也不做 MIS：全部路径追踪、左右分屏、DOF、运动模糊和 gamma 都在单个 Image pass 内完成。学习重点不是最终画质，而是同一个 Cornell-box 小场景中，“只靠 BRDF 路径偶然撞到光源”和“在非镜面 bounce 主动采样光源”之间的方差差异。

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

数据流可以拆成七层：

1. Compile-time switches：`EYEPATHLENGTH=4`、`SAMPLES=12` 控制路径深度和单帧采样数；`SHOWSPLITLINE`、`FULLBOX`、`DOF`、`ANIMATENOISE`、`MOTIONBLUR` 控制展示功能。
2. Random stream：`hash1/hash2/hash3` 用 `inout seed` 串起像素抖动、半球采样、Fresnel 分支、DOF aperture 和运动模糊时间。
3. Scene intersection：`iPlane()` 和 `iSphere()` 做解析求交，`intersect()` 返回最近距离、材质 id 和 normal；`intersectShadow()` 只测试两个实体球遮挡光源，平面不投阴影是本教学场景的优化。
4. Material state：`matIsLight(mat<0.5)` 标记球形光源，`matIsSpecular(mat>4.5)` 标记折射/镜面球，其余 id 映射到白墙、绿墙、红墙。
5. BRDF bounce：`getBRDFRay()` 对漫反射返回余弦加权半球方向，对 specular/refractive 材质用 Schlick Fresnel 在折射和反射之间随机选择。
6. Eye path integration：`traceEyePath()` 用 `tcol` 累计 radiance、`fcol` 保存 throughput；`directLightSampling` 决定是否在非镜面 bounce 额外 `sampleLight()` 并发 shadow ray。
7. Display and comparison：`mainImage()` 用屏幕 x 坐标决定左右两侧是否启用 direct light sampling，每像素跑 12 个样本后 `pow(clamp(...), vec3(0.45))` 输出，并画白色 split line。

和相邻案例的关系要写清：`Basic Montecarlo` 讲 feedback accumulation 和显式 sun/sky；`GLSL smallpt` 讲 smallpt 式多材质路径状态和跨帧均值；本例讲单帧多样本下的 next-event estimation 对照；`Direct Light using MIS` 和 `Path tracing cornellbox with MIS` 再继续讲 PDF 测度与 MIS 权重。

### 核心函数与带注释代码

开头宏直接决定本例的教学边界：它是单帧 12 samples 的对照实验，不是长时间累积 renderer。打开 `ANIMATENOISE` 会让噪声每帧变化，适合观察采样但不适合截图收敛。

```glsl
#define EYEPATHLENGTH 4
#define SAMPLES 12
#define SHOWSPLITLINE
#define FULLBOX
#define DOF
#define ANIMATENOISE
#define MOTIONBLUR
```

解析求交让场景保持可读。`intersect()` 逐个测试墙面、两个球和移动光源，返回 `vec2(t, matId)`；normal 通过 `inout` 带出。材质 id 0 是光源，1 是白色漫反射，2 是绿色墙，3 是红色墙，6 是 specular/refractive 球。

```glsl
vec2 intersect(in vec3 ro, in vec3 rd, inout vec3 normal) {
    vec2 res = vec2(1e20, -1.0);
    float t;

    t = iPlane(ro, rd, vec4(0.0, 1.0, 0.0, 0.0));
    if (t > eps && t < res.x) { res = vec2(t, 1.); normal = vec3(0., 1., 0.); }

    t = iPlane(ro, rd, vec4(1.0, 0.0, 0.0, 0.0));
    if (t > eps && t < res.x) { res = vec2(t, 2.); normal = vec3(1., 0., 0.); }

    t = iSphere(ro, rd, vec4(4.0, 1.0, 4.0, 1.0));
    if (t > eps && t < res.x) {
        res = vec2(t, 6.);
        normal = nSphere(ro + t * rd, vec4(4.0, 1.0, 4.0, 1.0));
    }

    t = iSphere(ro, rd, lightSphere);
    if (t > eps && t < res.x) {
        res = vec2(t, 0.0);
        normal = nSphere(ro + t * rd, lightSphere);
    }
    return res;
}
```

`getBRDFRay()` 是材质分支。漫反射表面直接走 cosine-weighted hemisphere；specular 材质先根据入射方向决定空气/玻璃 IOR，再用 Schlick Fresnel 概率随机选择反射或折射。这里没有 roughness lobe，也没有 Russian roulette 终止，路径深度由 `EYEPATHLENGTH` 固定。

```glsl
vec3 getBRDFRay(vec3 n, vec3 rd, float m,
                inout bool specularBounce, inout float seed) {
    specularBounce = false;
    vec3 r = cosWeightedRandomHemisphereDirection(n, seed);
    if (!matIsSpecular(m)) return r;

    specularBounce = true;
    float n1, n2, ndotr = dot(rd, n);
    if (ndotr > 0.) { n1 = 1.0; n2 = 1.5; n = -n; }
    else { n1 = 1.5; n2 = 1.0; }

    float r0 = (n1 - n2) / (n1 + n2); r0 *= r0;
    float fresnel = r0 + (1. - r0) * pow(1.0 - abs(ndotr), 5.);
    vec3 ref = refract(rd, n, n2 / n1);
    if (ref == vec3(0) || hash1(seed) < fresnel) {
        ref = reflect(rd, n);
    }
    return ref;
}
```

`traceEyePath()` 最关键的是光源命中和直接采样的去重逻辑。未开启 direct light sampling 时，路径只要打到光源就累计 `LIGHTCOLOR`；开启后，只有 specular bounce 后直接命中光源才累计，因为 diffuse bounce 的直接光已经由 `sampleLight()` 主动估计，避免同一类贡献重复计数。

```glsl
if (matIsLight(res.y)) {
    if (directLightSampling) {
        if (specularBounce) tcol += fcol * LIGHTCOLOR;
    } else {
        tcol += fcol * LIGHTCOLOR;
    }
    return tcol;
}
```

direct light sampling 分支从当前命中点主动选一个球光源表面点，发 shadow ray，如果两个实体球都没有挡住，就用光源近似立体角权重和 Lambert 项加到结果。这里没有计算对方 BSDF PDF，也没有 MIS weight，所以它是 NEE 入门，而不是 MIS 教学终点。

```glsl
if (directLightSampling) {
    vec3 ld = sampleLight(ro, seed) - ro;
    vec3 nld = normalize(ld);
    if (!specularBounce && j < EYEPATHLENGTH-1 &&
        !intersectShadow(ro, nld, length(ld))) {
        float cos_a_max = sqrt(1. - clamp(lightSphere.w * lightSphere.w /
                            dot(lightSphere.xyz-ro, lightSphere.xyz-ro), 0., 1.));
        float weight = 2. * (1. - cos_a_max);
        tcol += (fcol * LIGHTCOLOR) *
                (weight * clamp(dot(nld, normal), 0., 1.));
    }
}
```

主函数负责把算法差异变成屏幕对照。`directLightSampling = fragCoord.x < splitCoord` 让左/右两边共享同一场景、样本数和相机，只切换光源采样策略；鼠标 x 可以移动分割线。采样循环里先做 AA jitter，再可选 DOF aperture 和 motion blur 时间抖动，最后调用 `traceEyePath()`。

```glsl
float splitCoord = (iMouse.x == 0.0)
    ? iResolution.x/2. + iResolution.x*cos(iTime*.5)
    : iMouse.x;
bool directLightSampling = fragCoord.x < splitCoord;

for (int a = 0; a < SAMPLES; a++) {
    vec2 rpof = 2. * (hash2(seed) - vec2(0.5)) / iResolution.y;
    vec3 rd = normalize((p.x + rpof.x) * uu +
                        (p.y + rpof.y) * vv + 3.0 * ww);
    vec3 fp = ro + rd * 12.0;
    vec3 rof = ro + (uu*(hash1(seed)-0.5) +
                     vv*(hash1(seed)-0.5)) * 0.125;
    rd = normalize(fp - rof);
    initLightSphere(iTime + hash1(seed) / MOTIONBLURFPS);
    tot += traceEyePath(rof, rd, directLightSampling, seed);
}
tot /= float(SAMPLES);
```

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、读 ShaderToy 工程、拆函数与调试、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。

学习说明：

一个教学型单 pass path tracer，重点演示 direct light sampling 对收敛速度和噪声的影响。场景简单，但路径采样、BRDF bounce、Fresnel、DOF 和 motion blur 都有完整示例。

学习要点：
- 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。
- Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。
- 用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。
- 解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。
- 本例不是 MIS：它只做光源主动采样，没有补算 BRDF/light 两套 PDF 和权重，因此应放在 MIS 案例之前作为动机。

练习方向：
- 第一阶段先搭解析 Cornell 小房间。实现 `iPlane()`、`iSphere()`、`intersect()` 和材质 id，做红绿白墙、地面、普通球和移动球光源；输出 hit id、normal、albedo 和是否命中光源。
- 第二阶段只保留漫反射路径。`traceEyePath()` 中使用 `getBRDFRay()` 做 cosine hemisphere bounce，不做 direct light sampling；固定小光源观察随机路径撞到光源的低概率和高噪声。
- 第三阶段加入左右分屏对照。左侧保持纯 BRDF 路径，右侧打开 next-event estimation；确保几何、材质、样本数、随机种子策略一致，只切换 direct light sampling。
- 第四阶段实现 `sampleLight()` 和 shadow ray。非 specular bounce 主动采样球光源，检查 sphere sample、shadow visibility、近似立体角权重和 `dot(n,l)`；用 debug 色显示直接采样贡献。
- 第五阶段加入 specular/refraction Fresnel。确认镜面/折射 bounce 是否仍由路径自然命中光源负责，避免和 direct light sampling 重复计数；分别调 R0、折射率和 roughness。
- 第六阶段分析随机采样循环。分别开启 AA、DOF、motion blur、animated noise 和鼠标分割线，记录它们如何共享 inout seed 和每像素多样本；区分相机采样、时间采样和光照采样。
- 第七阶段把它和 MIS path tracer 对照。记录只有 direct light sampling 时的限制：多光源、复杂 BSDF、环境光和 caustics 仍可能高噪声；为后续 MIS 章节建立动机。
- 最后将该条作为 path tracing 采样策略基础：小光源场景中，next-event estimation 降噪是主线，Cornell 几何只是用于控制变量的教学场景。

- 增加 path-tracing contribution inspector。显示 eye path、bounce index、材质 ID、throughput、是否 specular、是否命中光源和当前累计 radiance。
- 做 direct-light-sampling split lab。固定样本数、随机种子和几何，只切换 next-event estimation，实时比较纯 BRDF 路径与主动采样球光源的噪声差异。
- 建 light-sampling debugger。展示 `sampleLight()` 的球面采样点、shadow ray、visibility、`dot(n,l)`、近似立体角权重和直接光贡献。
- 做 camera-sampling panel。分别开关 AA jitter、DOF aperture、motion blur 时间采样、animated noise 和鼠标分割线，说明随机数 seed 在多个采样维度中复用。
- 前端展示建议：提供 left/right NEE comparison、bounce-path table、light-sample/shadow-ray overlay、sample-count slider、noise convergence snapshots、DOF/motion blur toggles、CC BY-NC-SA badge 和“教学型 path tracer 非生产级渲染器”提示。

## 其他信息

### 可复用技巧

- 用左右分屏展示算法开关，是解释渲染技术差异的有效方式。
- Direct light sampling 可在漫反射 bounce 上显著降低小光源场景的噪声。
- 用 inout seed 的 hash 随机数组织多采样、DOF 和运动模糊，结构很紧凑。
- 解析几何求交让 path tracer 教学集中在采样策略，而不是 SDF 细节。

### 局限

- 源码为 CC BY-NC-SA 4.0，不能直接用于商业或闭源衍生场景。
- 单 pass 每帧随机采样，没有 temporal accumulation buffer，静态截图会保留 Monte Carlo 噪声。
- 场景和材质都很小，只覆盖基础 diffuse/specular/refraction，不是生产级 path tracer。

### 二次复查记录

这篇是 path tracing 教学里非常关键的“next-event estimation 对照实验”。它把画面分成左右两侧：一侧在每个非镜面 bounce 主动采样光源，另一侧只靠路径随机撞到光源。场景很小，但正因为几何简单，噪声差异会非常直观。学习路径上它应紧跟基础 Monte Carlo/path tracing，专门解释为什么 direct light sampling 能降低小光源场景的方差。

解析几何让注意力集中在采样策略上。`iPlane()` 和 `iSphere()` 分别求 Cornell box 的墙面、两个球体和移动球形光源；`intersect()` 返回最近命中距离、材质 id 和法线；`intersectShadow()` 只测试两个实体球是否挡住光源，平面不投阴影，这是一个针对教学场景的简化。材质 id 中 `matIsLight()` 表示光源，`matIsSpecular()` 表示玻璃/镜面球，其余墙面用红绿白漫反射。

`traceEyePath()` 展示了两套贡献路径的区别。每次命中后先检查是否打到 light：如果启用 direct light sampling，只有 specular bounce 后打到光源才把它作为路径贡献，避免和直接采样重复；如果未启用，则任意路径打到光源都算。随后 `getBRDFRay()` 生成下一跳：漫反射用 cosine weighted hemisphere，specular 材质用 Fresnel 在反射和折射之间随机选择。若 direct light sampling 开启，非 specular bounce 会 `sampleLight()` 在球光源表面取一点，发 shadow ray，无遮挡时把 `fcol * LIGHTCOLOR * weight * dot(n,l)` 加到结果。

`mainImage()` 每像素 `SAMPLES=12`，还把 DOF、animated noise 和 motion blur 都塞进采样循环：先抖动像素位置，再抖动镜头孔径，最后在 `MOTIONBLURFPS` 的时间窗口内抖动光源位置。它没有逐帧 accumulation buffer，因此截图会一直有噪声，但左右分屏仍能清楚说明直接光采样的收益。手册中可把它和 `Basic Montecarlo` 对照：前者强调“单帧多样本 + NEE 对照”，后者强调“逐帧累计 + SDF 场景 + sun/sky 显式采样”。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的 next-event estimation / direct light sampling 对照型 path tracer，应放在 material.pbr-brdf / path tracing fundamentals 节点。它的教学重点是小光源场景中，主动采样光源如何降低只靠路径随机撞光源造成的高方差。

教学拆解应围绕 `traceEyePath()`：解析平面和球体提供 Cornell-box 式简化场景，`getBRDFRay()` 处理漫反射 cosine hemisphere 和 specular/refraction Fresnel 分支；启用 direct light sampling 时，非 specular bounce 会 `sampleLight()` 采球光源并发 shadow ray，未启用时则只能等路径碰巧打到光源。左右分屏保持几何、材质和样本数一致，只切换 next-event estimation，噪声差异就很清楚。

质量边界：单 pass 每帧随机采样且无 temporal accumulation，截图保留噪声是预期现象；场景材质也只覆盖基础 diffuse/specular/refraction。手册中应把它和 MIS 直接光条目、Basic Montecarlo 并列，形成采样策略学习链。
