# Path Tracing (Disney BSDF)

```yaml
id: Dtl3WS
name: Path Tracing (Disney BSDF)
author: XT95
source_url: https://www.shadertoy.com/view/Dtl3WS
local_folder: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_
thumbnail: assets/love-top-1000/000147-Dtl3WS-Path_Tracing_Disney_BSDF_/thumbnail.jpg
render_sample: artifacts/render-samples/Dtl3WS-Path_Tracing_Disney_BSDF_.png
deep_status: reviewed_visual_and_code_path_tracing_visual_only
```

## 简介

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

## 视觉理解

本地截图是室内茶具 path tracing 场景：木纹桌面上有白色茶壶、透明玻璃茶杯和深色茶水，右上角有明亮矩形面光，桌面上可以看到噪声尚未完全收敛的采样颗粒。玻璃杯边缘、茶水吸收、白瓷茶壶高光和木纹 bump 都可读，说明本地 renderer 已能跑出主要视觉；但由于依赖 keyboard/cubemap/buffer 反馈，当前仍标为 visual-only。

原始描述 Tea time!，源码注释说明这是为清晰度而写的 Disney BSDF path tracer，包含 diffuse、specular 和 transmittance 三部分。

## 代码理解与教学拆解

### Pass 与数据流

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg<br>3:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 2:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:XsXGR8 |

这篇是 `Path Tracing (Disney BRDF)` 的标准扩展：BRDF 篇只处理 diffuse 和 specular reflection，本篇加入 specular refraction、transmission 权重、IOR、inside/outside state 和 Beer absorption。学习时不要把它当作普通茶具 SDF 场景，茶壶/玻璃杯/茶水只是为了让透明 BSDF 路径可观察。

数据流按四层读：

1. `Common` 提供随机数、采样基、Fresnel、Schlick、GTR/GGX、Smith geometry、GGX VNDF、tri-planar bump、相机状态 IO，以及 `teapot2()`、`bowl()`、`tea()`、`boxLight()`、地面的 SDF。
2. `Buffer A` 读取木纹 texture、环境 cubemap 和 Buffer B 的相机状态，生成带景深的 raw path traced frame；alpha 写 first depth，供 Buffer B 的 reprojection/depth rejection 使用。
3. `Buffer B` 读取 Buffer A raw frame、自身历史和 keyboard。默认 `MODE 1` 做 progressive running average；`MODE 2` 保留 temporal reprojection、深度 rejection 和 YCoCg color clipping。
4. `Image` 从 Buffer B 读累积颜色，执行 `ACES(col*1.2)`、vignetting 和 gamma。

通道职责要分清：Buffer A 的 `iChannel2` 是桌面木纹，`iChannel3` 是环境 cubemap，`iChannel0` 是 Buffer B 状态；Buffer B 的 `iChannel1` 是 Buffer A raw frame，`iChannel0` 是自身历史，`iChannel2` 是键盘。调试顺序应是 raw pathtrace、BSDF state、Buffer B average、Image tonemap。

### 核心函数与带注释代码

SDF 场景由茶壶、玻璃杯、茶水、面光和地面组成。`trace()` 在起点 inside/outside 不同的情况下用 `sign(map(ro))` 调整距离前进方向，这对透明物体内部继续追踪很重要。

```glsl
float map(vec3 p) {
    float d = p.y;               // ground
    d = min(d, teapot2(p));      // white teapot
    d = min(d, min(bowl(p), tea(p)));
    d = min(d, boxLight(p));     // emissive area light
    return d;
}

float trace(vec3 ro, vec3 rd, vec2 nf) {
    float t = nf.x;
    float s = sign(map(ro));     // inside 时反向使用距离，避免卡在介质内壁。
    for(int i = 0; i < 256; i++) {
        float d = map(ro + rd * t) * s;
        if(t > nf.y || abs(d) < 0.001) break;
        t += d;
    }
    return t;
}
```

材质结构在 BRDF 篇的 `albedo/metallic/roughness/emissive` 上增加 `specTrans/ior/absorption`。玻璃杯 `ior=1.5`、透明但不吸收；茶水 `ior=1.33`、`absorption=5.`，并用负 albedo 参与源码里的吸收表达；地面读木纹 texture 并做 bump mapping。

```glsl
struct Material {
    vec3 albedo;
    float metallic;
    float roughness;
    vec3 emissive;
    float specTrans;   // 是否走透明/折射 lobe
    float ior;
    float absorption;
};

if (d == bowl(p)) {
    mat.specTrans = 1.;
    mat.absorption = 0.;
    mat.ior = 1.5;
} else if (d == tea(p)) {
    mat.albedo = vec3(0., -1., -2.);
    mat.specTrans = 1.;
    mat.absorption = 5.;
    mat.ior = 1.33;
} else if (d == boxLight(p)) {
    mat.emissive = vec3(3.0);
} else {
    mat.albedo = texture(iChannel2, p.zx).rgb;
    n = bumpMapping(iChannel2, p.zyx, n, 0.01);
    mat.roughness = luma(mat.albedo);
}
```

透明路径的关键状态集中在 `State`。`isRefracted` 表示当前路径是否处在介质内部；`hasBeenRefracted` 保存本次采样前的状态，用于之后判断是否需要介质吸收；`lastIOR` 保存上一介质的折射率，从空气默认 1.0 开始。

```glsl
struct State {
    bool isRefracted;
    bool hasBeenRefracted;
    float lastIOR;
};

State initState() {
    State s;
    s.hasBeenRefracted = false;
    s.isRefracted = false;
    s.lastIOR = 1.;
    return s;
}
```

`sampleDisneyBSDF()` 先沿用 BRDF 篇的 GGX VNDF 采样 microfacet normal，再计算三类 lobe 权重：diffuse、specular reflection、specular refraction。折射权重由 `specTrans` 和介质 Fresnel 的 `(1 - dielF)` 控制，因此玻璃/茶水在掠射角更容易反射，正入射时更容易折射。

```glsl
float dielF = Fresnel(state.lastIOR, mat.ior, abs(VoH), 0., 1.);

float diffW = (1. - mat.metallic) * (1. - mat.specTrans);
float reflectW = luma(F);
float refractW = (1. - mat.metallic) * mat.specTrans * (1. - dielF);
float invW = 1. / (diffW + reflectW + refractW);
diffW *= invW;
reflectW *= invW;
refractW *= invW;
```

diffuse 和 reflection 分支分别对应 BRDF 篇的漫反射和镜面反射。refraction 分支会翻转 `state.isRefracted`，用 `eta = state.lastIOR / mat.ior` 计算折射方向，再把 `lastIOR` 更新为当前材质 IOR。源码没有显式处理 `refract()` 返回零向量的全反射 fallback，教学实现时要把这个作为边界检查点。

```glsl
else { // refraction
    state.isRefracted = !state.isRefracted;
    float eta = state.lastIOR / mat.ior;
    l = refract(-v, h, eta);
    state.lastIOR = mat.ior;

    float NoL = dot(n, l);
    if (NoL <= 0.) return vec4(0.);

    float pdf;
    vec3 spec = evalDisneySpecularRefraction(
        mat, dielF, NoH, NoV, NoL, VoH, LoH, eta, pdf
    );

    bsdf.rgb = spec;
    bsdf.a = refractW * pdf;
}

bsdf.rgb *= abs(dot(n, l)); // 最终统一乘 cos 项
```

`pathtrace()` 最多 8 次 bounce。它在进入/离开介质时翻转法线、更新 ray origin 偏移，命中 cubemap 或面光时累积能量，并用 `bsdf.rgb / bsdf.a` 推进 throughput。介质吸收发生在 `state.hasBeenRefracted` 为真时，相当于沿上一段介质距离做 Beer-style attenuation。

```glsl
State state = initState();
vec3 acc = vec3(0.);
vec3 abso = vec3(1.);

for(int i = 0; i < 8; i++) {
    float t = trace(ro, rd, vec2(0.01, 1000.));
    vec3 p = ro + rd * t;

    if(t >= 1000.) {
        acc += pow(texture(iChannel3, rd).rgb, vec3(2.2)) * abso;
        break;
    }

    vec3 n = normal(p, t);
    if(state.isRefracted) n = -n;
    Material mat = getMaterial(p, n);

    vec4 bsdf = sampleDisneyBSDF(-rd, n, mat, outDir, state);
    acc += mat.emissive * abso;
    if(bsdf.a > 0.) abso *= bsdf.rgb / bsdf.a;

    if(state.hasBeenRefracted) {
        abso *= exp(-t * ((vec3(1.) - mat.albedo) * mat.absorption));
    }

    ro = p;
    rd = outDir;
    if(state.isRefracted) {
        ro += -n * 0.01;
    } else if(state.hasBeenRefracted && !state.isRefracted) {
        ro += -n * 0.01;
        state.lastIOR = 1.;
    } else {
        ro += n * 0.01;
    }
}
```

Buffer A 还加入了 autofocus depth of field：先沿相机 forward 方向 `trace()` 出 focus distance，再在镜头平面随机偏移 `ro`，把 `rd` 指向 focal point。这会增加玻璃高光和面光噪声，调试 BSDF 时可以先关闭。

```glsl
float focusDistance = trace(ro, fw, vec2(0.01, 100.));
vec3 focalPoint = ro + rd * focusDistance;
vec3 go = blurAmount * vec3(normalize(frand2() * 2. - 1.) * sqrt(frand()), 0.0);
ro += go.x * uu + go.y * vv;
rd = normalize(focalPoint - ro);
```

Buffer B 与 BRDF 篇同构：默认 `MODE 1` 做运行平均，W/S、Space 或鼠标交互刷新累积；`MODE 2` 留有 reprojection 分支，使用 alpha 中的 first depth 做 world position 重建和 depth rejection。

```glsl
#define MODE 1

vec4 rawCol = texture(iChannel1, rawUv);
vec4 col = rawCol;
Data data = readData(iChannel0, invRes);

if(!needRefresh) {
    float w = 1. / (float(iFrame) - data.refreshTime + 1.);
    col = lastCol * (1. - w) + col * w;
} else {
    data.refreshTime = float(iFrame);
}

if(fragCoord.y < 1.) {
    col = writeData(col, fragCoord, data);
}
```

Image pass 是最终显示层：

```glsl
vec3 col = texture(iChannel0, uv).rgb;
col = ACES(col * 1.2);
col *= smoothstep(1.8, .5, length(uv * 2. - 1.)) * .5 + .5;
fragColor = vec4(pow(col, vec3(1./2.2)), 1.0);
```

### 教学拆解与改写

案例家族关系：
- 锚点案例：`Path Tracing (Disney BRDF)` 负责 diffuse/specular reflection、GGX VNDF、`brdf.rgb/brdf.a` throughput 和 Buffer A/B/Image 的 raw/accumulated/tonemapped 分层。
- 标准案例：本篇在 BRDF 骨架上加入 specular refraction、`State`、IOR 切换、Beer absorption、texture bump、environment cubemap 和 first-depth reprojection 接口。
- 边界案例：`GLSL smallpt` 有 DIFF/SPEC/REFR 递归分支，但不是 PBR/Disney 材质系统；`Reflect Refract TIR Fresnel RayT` 讲显式折射物理，但没有完整 progressive BSDF path tracer。
- 高阶案例：`Spectral Path Tracer Test` 把透明路径进一步扩展到 wavelength sampling、CIE 转换和波长相关 IOR。

核心学习问题：

1. `specTrans` 如何把一个材质从纯 BRDF 推到 BSDF。
2. `State` 如何记录路径当前是否在介质内部，以及上一段介质的 IOR。
3. 折射分支的 PDF 和 throughput 如何进入同一条 path loop。
4. Beer absorption 需要沿介质内路径距离衰减，而不是在表面简单乘一个颜色。
5. raw frame、累积 frame、reprojection depth 和 tonemap frame 如何分 pass 管理。

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、SDF 基元、布尔组合与 Raymarching。难度 5，定位：参考样本。

学习说明：

Disney BSDF 茶具 path tracing shader。它用 SDF 建模茶壶、玻璃杯、茶水和面光，在 Buffer A 中按 diffuse/specular/refraction lobe 采样 Disney 风格 BSDF，Buffer B 做帧累积和相机状态，Image pass 做 ACES 输出。

学习要点：
- 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。
- 透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。
- 用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。
- path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。

练习方向：
- 第一阶段只调场景 SDF。渲染茶壶、玻璃杯、茶水、桌面和 box light，用 material id 色检查 `map()` 与 `getMaterial()`，先不要打开复杂 BSDF。
- 第二阶段拆 Disney lobe。 在 `sampleDisneyBSDF()` 中分别实现 diffuse、specular reflection、specular refraction 三个 lobe 的权重、采样方向、pdf 和 throughput。
- 第三阶段验证 lobe 选择概率。输出每条路径选择的 lobe id、pdf、throughput 和 bounce 深度，检查高 roughness、金属、玻璃三类材质的采样是否合理。
- 第四阶段维护透明介质状态。为玻璃杯与茶水维护 `State`：inside/outside、last IOR、absorption，并测试进入玻璃、进入茶水、离开介质的路径。
- 第五阶段搭多 pass 累积。Buffer A 写 raw path traced frame 与 first depth，Buffer B 做 progressive accumulation，并比较默认累积和 temporal reprojection 分支。
- 第六阶段拆输出后期。Image pass 做 ACES、vignette、gamma，同时记录累积帧数不足时玻璃噪声、面光噪声和火点表现。
- 第七阶段写进阶定位。把它接在 smallpt、MIS Cornell Box 之后学习；它是 Disney 风格 BSDF 与透明状态练习，不是完整 Disney principled 生产实现。

前端与 AI 索引展示建议：
- 增加 BSDF-lobe inspector。逐 bounce 显示 diffuse、specular reflection、specular refraction 权重、随机选择、sample direction、pdf、throughput 和贡献。
- 做 transparent-state debugger。展示 glass/tea 的 inside-outside 状态、last IOR、enter/exit event、Beer absorption、surface normal flip 和折射失败/全反射分支。
- 建 SDF-tea-scene material atlas。按 teapot、glass cup、tea volume、wood table、box light、environment cubemap 输出 material id、roughness、IOR、albedo、emission 和 bump 来源。
- 做 accumulation-quality lab。对比 Buffer A raw、Buffer B progressive average、temporal reprojection branch、first-depth alpha、reset condition、1/16/128/512 帧噪声和 Image ACES 输出。
- 前端展示建议：提供 Common/BufferA/BufferB/Image pass split、BSDF lobe probability chart、per-bounce path table、transparent medium state overlay、accumulation frame counter、reset/reprojection controls、cubemap/texture/keyboard badges 和“Disney 风格 BSDF 教学实现非完整 principled renderer”提示。

## 其他信息

### 可复用技巧

- 把 BSDF 公式、SDF 场景、pathtrace loop、累积 buffer 和 tonemapping 分 pass/模块管理，复杂度会低很多。
- 透明材质需要维护 refracted state 和 last IOR，否则玻璃/液体内外切换很容易错。
- 用 first depth 写进 alpha，可为 temporal reprojection 或深度 rejection 留接口。
- path tracer 场景适合先做小 SDF 物体，茶壶/茶杯比大场景更容易观察材质差异。
- 自动截图要给累积 buffer 足够时间，否则会保留明显 Monte Carlo 噪声。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 当前 viewer 只做 visual-only 验证：cubemap、keyboard、mouse 和累积交互路径没有完整人工操作测试。
- 源码注释说明 BSDF 目前只覆盖 diffuse、specular 和 transmittance，不是完整 Disney principled model。
- 多 pass 累积依赖帧历史，相机或输入变化后需要刷新，否则会混入旧样本。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 Disney BSDF 采样、透明介质状态和累积 buffer 单独固化为知识点。
- Pass / 状态结构：Common 保存 teapot/bowl/tea/box light SDF、采样和材质工具。Buffer A 读取木纹 texture、cubemap 和历史 buffer，执行 raw path tracing 并写 first depth。Buffer B 读取 keyboard、raw frame 和自身历史，`MODE 1` 做累积，保留 `MODE 2` temporal reprojection；Image 做 ACES、vignette 和 gamma。
- 核心算法：`sampleDisneyBSDF()` 在 diffuse、specular reflection、specular refraction lobe 间采样，反射/折射用 GGX VNDF；`State` 记录 refraction 内外、IOR 和吸收，`pathtrace()` 最多 8 bounce，命中 area light 或 cubemap 环境时累积能量。W/S 控制缩放，space 或相机变化会刷新累积。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 texture、cubemap、keyboard 和反馈 buffer。场景几何全部来自 SDF。
- 预览边界：静态截图仍有 Monte Carlo 噪声，不能代表高样本收敛结果；keyboard 交互、相机变化后的 reset 和 temporal reprojection 分支未被前端自动覆盖。
- 知识库用途：适合作为“Disney BSDF lobe sampling”“SDF 茶具 path tracer”“透明介质状态/Beer 吸收”“累积 buffer 与深度 rejection”的路径追踪教学案例。

### 质量审计记录

审计结论：这是 SDF 茶具场景中的 Disney 风格 BSDF 路径追踪与多 pass 累积案例，源码没有明确统一许可证。它应作为 path tracing 材质体系的高级样本，重点不是茶具造型，而是 lobe sampling、透明介质状态和累积 buffer 组织。

教学拆解应按 pass 与函数分层：Common 放 SDF、材质和 BSDF 工具，Buffer A 执行 raw path tracing 并写 first depth，Buffer B 做累积/重投影状态，Image 做 ACES 输出。`sampleDisneyBSDF` 需要拆成 diffuse、specular reflection、specular refraction 的权重、采样方向、pdf 和 throughput；`State` 则讲 refraction 内外、IOR 与 Beer 吸收。

质量边界：当前只是 visual-only 静态复查，keyboard/mouse/cubemap/累积重置没有完整交互覆盖；BSDF 也不是完整 Disney principled。手册中应把它与 smallpt、MIS Cornell Box、progressive path tracing 串成进阶路径。
