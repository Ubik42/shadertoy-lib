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

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多叶BSDF采样与混合PDF通量更新
函数 f缓冲区A(像素坐标):
    相机状态 = f读取上一帧缓冲区B首行状态(); 随机状态 = f由像素和帧编号初始化()
    相机射线 = f生成带子像素抖动的世界空间射线(相机状态)
    辐射量 = 0; 通量 = (1,1,1); 首命中深度 = 0
    [1] 重复最多 6 次反弹:
        命中距离 = f距离场步进(相机射线, 256, 0.001, 1000)
        如果 首次反弹: 首命中深度 = 命中距离
        如果 命中距离 > 1000: 辐射量 += 通量 * f大气天空(射线方向); 结束反弹
        法线 = f四次距离查询求法线(命中点); 材质 = f按重复格位置生成材质(命中点)
        辐射量 += 通量 * 材质.自发光
        [2] 微表面法线 = f采样可见微表面法线(视线, 法线, 材质.粗糙度)
        [3] 分支概率 = f由金属度与菲涅耳亮度归一化(材质, 微表面法线)
        如果 f随机数() < 分支概率.漫反射:
            下一方向 = f余弦半球采样(法线); 反射值, 概率 = f迪士尼漫反射及混合概率()
        否则: 下一方向 = f按微表面法线反射(); 反射值, 概率 = f微表面镜面及可见法线概率()
        [4] 如果 概率 > 0: 通量 *= 反射值 * f法线余弦(下一方向) / 概率
        相机射线 = f从命中点沿法线偏移并更新方向(下一方向)
    [5] 辐射量 = f按首命中深度混合另一份大气天空雾(辐射量)
    返回 f限制高亮并写入(辐射量, 首命中深度)
函数 f缓冲区B(像素坐标):
    当前样本 = f读取当前缓冲区A(); 上一帧均值与状态 = f读取上一帧缓冲区B()
    [6] 相机状态, 需要重置 = f由鼠标与键盘更新相机(上一帧状态)
    如果 非 需要重置: 当前均值 = f运行平均(上一帧均值, 当前样本, 当前帧编号-刷新帧+1)
    否则: 当前均值 = 当前样本; 刷新帧 = 当前帧编号
    如果 位于首行: 当前均值 = f编码相机鼠标刷新帧状态(当前均值)
    返回 当前均值
函数 f图像输出(像素坐标):
    [7] 线性颜色 = f读取当前缓冲区B均值(); 显示颜色 = f伽马编码(f电影色调映射(线性颜色))
    返回 (显示颜色, 1)
```

### 逻辑梳理

1. Common 定义随机数、GGX 可见法线采样、Disney 漫反射、SDF 场景、大气天空和首行状态编码。场景是重复球阵列加地面，球的 albedo、metallic、roughness 与少量 emissive 由格点哈希生成。
2. Buffer A 从上一帧 Buffer B 的首行读取相机状态，为当前像素抖动相机射线，并追踪一条最多 6 段的随机路径；它绑定的 `iChannel0` 自身历史 raw frame 没有被读取。
3. 每段先用最多 256 步 SDF 找命中；逃逸时以当前 throughput 加入程序大气天空，命中时加入自发光，再在 diffuse 与 GGX specular 两个 lobe 中随机选择下一方向。
4. 每次有效采样都按 `BRDF * cos / (lobeProbability * directionalPdf)` 更新 throughput；射线从命中点沿法线偏移 `0.01`，避免下一段立即自交。
5. Buffer A 还根据相机首命中深度混入第二次天空作为距离雾，并把 raw radiance 与深度写给 Buffer B；它不显式采样灯光，照明只能由随机路径命中发光球或逃逸天空获得。
6. Buffer B 读取当前 Buffer A 和自身上一帧，默认 `MODE 1` 按帧数运行平均；鼠标、W/S、Space 更新相机并刷新历史，首行同时被覆盖为下一帧要读的相机/鼠标/刷新时间状态。
7. Image 读取当前 Buffer B 的线性累积均值，应用 ACES 曲线与 `1/2.2` gamma。随着静止帧增加，随机材质球、间接反射和天空噪声逐渐收敛。

### 关键算法

**1. 固定六反弹路径和 SDF 成本。** 控制骨架复用[《固定反弹随机路径积分与吞吐量更新》](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)，求交则接入[《SDF 光线步进与几何缓冲》](../公共逻辑/SDF光线步进与几何缓冲.md)。每段 `trace()` 最多调用 256 次 `map()`，在 `t>1000` 或 `abs(d)<0.001` 时停；命中后 `normal()` 再调用 4 次，`getMaterial()` 为区分地面再调用 1 次。六段都被当作命中时上界为 `6*(256+4+1)=1566` 次场函数。若 256 步耗尽且 `t<=1000`，源码没有失败标记，仍把当前位置当表面着色；达到第六反弹也只保留已经累计的 emission，不补环境终端且没有 Russian roulette。

**2. GGX VNDF 只服务各向同性镜面 lobe。** `SampleGGXVNDF()` 先把视线按 `alpha=roughness^2` 拉伸到半球，采样对当前视线可见的微表面法线，再变回世界空间。镜面评估为 `D*F*G/(4NoLNoV)`：`D_GTR` 是 GGX/GTR2 形状，`GeometryTerm` 是 Smith 双向遮蔽，`F_Schlick` 从 `F0=mix(0.04,albedo,metallic)` 得到角度反射率。镜面 PDF 用 `D*G1/(4NoV)`。没有 anisotropy、clearcoat、sheen、transmission 或次表面项，所以“Disney BRDF”在本例只指 diffuse + isotropic GGX specular 的简化组合。

**3. lobe 选择概率与 lobe 内 PDF 相乘。** 本例接入[多叶 BSDF 采样与混合 PDF 通量更新](../公共逻辑/多叶BSDF采样与混合PDF通量更新.md)。漫反射权重先取 `1-metallic`，镜面权重取当前 Fresnel RGB 的亮度，两者归一化后随机选分支。Diffuse 方向用 cosine hemisphere，条件 PDF 为 `NoL/PI`；specular 方向由 VNDF 半程法线反射。返回 alpha 保存 `p_lobe * p_direction`，RGB 保存 `f * NoL`，因此 `abso *= brdf.rgb/brdf.a` 才是完整 Monte Carlo 权重。代码没有 MIS：它只在两个材质 lobe 之间做 mixture sampling，没有显式 light sampling，也不存在 MIS 权重。另一个实现偏差是：`F` 在分支前由预采样的 GGX 半程向量算出；漫反射分支随后重建了 `h=normalize(l+v)`，却没有重算 `F`，因此 diffuse 的 `(1-F)` 与最终方向并非严格配对。

**4. 零 PDF 分支没有终止路径。** 当采样方向落到表面下方时 `sampleDisneyBRDF()` 返回零 alpha；`pathtrace()` 只是跳过 throughput 更新，却仍沿已经写入的 `outDir` 继续下一段，旧 throughput 被错误保留。更稳健的实现应在 `brdf.a<=0` 时结束路径或把 throughput 清零。变量名 `abso` 也并非 Beer 吸收，它实际是路径 throughput；场景没有介质、折射或 BSDF transmission。

**5. 大气天空在一条像素路径中最多计算两次。** 路径逃逸时 `skyColor()` 作为环境终端调用一次，Buffer A 随后又无条件用初始相机方向调用一次做距离雾。每次天空固定 16 个视线层样本，每层最多 16 个向太阳的光学深度样本，即最多 272 个循环采样位置；逃逸像素上界为 544。第二次调用使用的 `rd` 是 `mainImage` 中未被 `pathtrace()` 修改的初始方向，因为函数参数按值传递。首命中 miss 时深度会被写成负值供后续，但雾混合在写负值前已经按大于 1000 的深度几乎完全选择天空。

**6. 运行平均和历史有效性。** 本例复用[《随机积分的跨帧累积与历史有效性》](../公共逻辑/随机积分的跨帧累积与历史有效性.md)的同像素运行平均：权重为 `1/(iFrame-refreshTime+1)`，Buffer B 的 `iChannel0` 是自身上一帧，`iChannel1` 是当前 Buffer A raw sample，`iChannel2` 是键盘。每个普通像素固定读取 1 次 raw、`readData()` 的 9 个状态 texel 和 1 次上一帧颜色；相机条件成立时最多再取 3 个键盘 texel。默认 `MODE 1` 没有重投影，镜头移动期间用 `needRefresh` 重新开始。源码保留的 `MODE 2` 包含 3x3 深度与 5x5 YCoCg 邻域，但编译期未启用；`data.oldTa=data.oldTa` 也是自赋值 bug，不过 target 每次被固定为 `(0,0.5,0)`，当前模式下影响被掩盖。

**7. 显示变换与历史分离。** Buffer B 保存未 tone-map 的线性均值，Image 每像素只采样一次后做 ACES 和 gamma，因此高亮压缩不会污染下一帧积分。Buffer A 已把 raw RGB 截到 10，这仍会裁掉极端高能样本并给估计带来偏差。源码没有 IBL 预过滤、BRDF LUT 或纹理环境；天空是程序积分，所有材质光照都通过随机路径传播。

### 难点效果怎样形成

- 材质球差异来自“哈希材质参数 + Disney diffuse + GGX VNDF specular + 六段 throughput + emissive/天空终端 + 跨帧平均”。SDF 只决定命中位置；把 bounce 降为 1 后球阵列和首层高光仍在，但多次反射、颜色串染和被遮挡区域的间接亮度显著减少。
- 把 `metallic` 固定为 0 后，彩色漫反射仍存在，所有球的 `F0` 回到约 0.04，彩色金属倒影消失；把它固定为 1 则 diffuse lobe 概率归零，球体主要靠环境和发光反射显形。
- 关闭 Buffer B 的历史混合并直接输出 `rawCol`，几何、材质和平均亮度关系都保留，但每帧只剩一条随机路径，噪声持续跳动；这能验证渐进清晰来自跨帧积分而不是 BRDF 本身。
- 删除 `brdf.rgb/brdf.a` 中的 PDF 除法会让高概率方向被重复偏爱：漫反射和粗糙高光的亮度关系改变，而不是只增加噪声。PDF 是估计器权重，不是可选的降噪参数。
- 删除 Image 的 ACES 后再保留 gamma，累积仍然收敛，但发光球和天空高亮更容易过曝；删除 gamma 则线性值直接显示，整体明显偏暗。这两层属于显示变换，不参与路径传播。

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
