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

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒
    鼠标位置：二维位置，像素空间；x 分量可控制分割线

输出
    最终颜色：RGBA，近似显示空间，alpha=1

核心数据
    直接采灯开关：布尔标识，当前像素位于分割线左侧时为真
    随机种子：可变标量；每像素初始化一次，12 条路径与所有采样维度顺序共享并递增
    当前光球：球记录，世界空间；每条样本按随机快门时刻重建
    当前射线：起点与单位方向，世界空间
    路径通量：线性 RGB，单条路径跨最多 4 次反弹递推
    累计辐射：线性 RGB，保存命灯与显式球灯样本贡献

顶层流程
    中心坐标 = f把像素转换为纵横比校正中心坐标(当前像素, 屏幕尺寸)
    分割线x = 鼠标位置.x 非零 ? 鼠标位置.x : 屏幕尺寸.x / 2 + 屏幕尺寸.x * cos(当前时间 * 0.5)
    [1] 直接采灯开关 = 当前像素.x < 分割线x
    随机种子 = 中心坐标.x + 中心坐标.y * 3.43121412313 + fract(1.12345314312 * 当前时间)
    相机基 = f建立固定康奈尔相机基()
    像素辐射 = (0, 0, 0)
    对 样本编号 = 0..11：
        像素抖动 = f用递增种子生成像素偏移(随机种子, 屏幕尺寸.y)
        当前射线 = f建立抖动相机射线(中心坐标, 像素抖动, 相机基)
        当前射线 = f加入方孔景深(当前射线, 相机基, 焦平面距离=12, 孔径宽度=0.125, 随机种子)
        快门时间 = 当前时间 + f用递增种子生成标量(随机种子) / 12
        当前光球 = f更新运动球灯(快门时间)
        [2] 像素辐射 += f追踪四跳眼路径(当前射线, 当前光球, 直接采灯开关, 随机种子)
        随机种子 = mod(随机种子 * 1.1234567893490423, 13)
    平均辐射 = 像素辐射 / 12
    如果 abs(当前像素.x - 分割线x) < 1：平均辐射.r = 1
    [3] 最终颜色.rgb = pow(clamp(平均辐射, 0, 1), 0.45)
    最终颜色.a = 1

函数 f追踪四跳眼路径(
    初始射线：起点与单位方向<世界空间>,
    光球：球记录<世界空间>,
    直接采灯开关：布尔标识,
    随机种子：可变标量状态
) -> 累计辐射<线性RGB>：
    当前射线 = 初始射线；累计辐射 = 0；路径通量 = 1；上次为镜面事件 = 真
    对 反弹编号 = 0..3：
        [4] 命中 = f在线性列表中求五平面三球最近交点(当前射线, 光球)
        如果 未命中：立即返回累计辐射
        如果 命中光球：
            如果 直接采灯开关为假 或 上次为镜面事件为真：累计辐射 += 路径通量 * 光色
            立即返回累计辐射
        命中点 = 当前射线.起点 + 命中.距离 * 当前射线.方向
        [5] 下一方向, 本次为镜面事件 = f采样漫反射或电介质方向(命中, 当前射线.方向, 随机种子)
        如果 本次不是镜面事件 或 dot(下一方向, 命中.法线) < 0：路径通量 *= f查询材质颜色(命中.材质)
        如果 直接采灯开关：
            灯面点 = f用递增种子均匀采样光球表面(光球, 随机种子)
            [6] 如果 本次不是镜面事件 且 反弹编号 < 3 且 f仅测试两个物体球的阴影可见(命中点, 灯面点)：
                累计辐射 += 路径通量 * 光色 * f计算近似球灯立体角与余弦权重(命中点, 命中.法线, 灯面点, 光球)
        当前射线 = (命中点, 下一方向)；源码不额外偏移起点
    四跳耗尽后返回累计辐射；没有 Russian roulette
```

### 逻辑梳理

一句话心智模型：同一 Cornell 小场景在左侧主动采球灯、右侧只等随机路径撞灯，用相同的十二条四跳路径直接比较两种估计器的噪声。

1. **用分割线选择光照估计器。** 单个 Image Pass 没有纹理或历史 Buffer，鼠标 x 或动画值给出分割线；左侧把“直接采灯”设为真，右侧设为假。两侧共享几何、材质、相机和样本预算，下一步只需为当前像素生成同类随机路径。
2. **顺序推进一个像素随机流。** 随机种子由中心坐标和当前时间初始化，随后由像素抖动、两次方孔镜头偏移、快门时间、材质方向及灯面采样共同递增，并在每条路径后再重映射。十二条路径因此不是独立命名种子，而是共享一个执行顺序敏感的标量状态。
3. **形成带景深与光球运动模糊的眼射线。** 像素抖动先建立相机方向，镜头起点再在方孔内偏移并重新瞄准 12 单位焦平面；随机快门只改变运动球灯的位置，墙面与物体球保持静止。输出射线和当前光球供四跳积分使用。
4. **解析查询固定八个基元。** 每跳线性测试五平面、两个物体球与一个光球，输出最近距离、法线和材质编号；未命中立即保留已有辐射返回。平面分母没有显式平行保护，射线起点在反弹后也没有表面偏移，只依赖 `eps=0.0001` 的距离筛选降低自相交。
5. **按材质更新方向与通量。** 普通表面采用余弦半球方向并乘红、绿或白底色；材质 6 实际是 IOR 1.5 电介质，用 Schlick 概率选择反射或折射，`specularBounce` 同时代表这类 delta 事件。路径固定最多四跳，没有 roughness、通用 PDF 或 Russian roulette。
6. **只在左侧主动连接球灯。** 漫反射顶点均匀采光球表面并发阴影射线，但阴影只测试两个物体球，省略所有平面；可见时用近似立体角和表面余弦加入直接光。右侧没有这条贡献，只能偶然命灯；左侧为避免重复，只接纳初始或镜面事件后直接命中的灯光，但没有 MIS 权重。
7. **以单帧低样本结果完成对照。** 十二条路径平均后先画红色分隔线，再截断到 0..1 并做 0.45 次幂。没有跨帧累积、HDR tone mapping 或标准 sRGB 传递，因此两侧持续闪烁，但小球灯下主动采样带来的方差下降仍直接可见。

### 关键算法

**1. 分屏不是两套场景，而是两种光照估计器。** `directLightSampling = fragCoord.x < splitCoord` 只改变 `traceEyePath()` 是否执行显式灯采样。右侧命中灯时总是加入 `fcol*LIGHTCOLOR`；左侧为了避免显式采灯与普通漫反射路径重复计数，只允许初始可见或上一跳为镜面事件的路径直接收灯。这不是 MIS：两种策略没有同时计算 PDF，也没有 power/balance heuristic 权重。

**2. 一帧 12 条路径同时承担抗锯齿、景深和运动模糊。** 每条路径各取一次像素内偏移，两次镜头偏移随机数，并用一个随机快门偏移更新 `lightSphere`。源码没有 feedback pass，因此 `SAMPLES=12` 是每像素每帧的全部收敛预算，时间参与随机种子还会让静态区域持续闪烁。参考[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)，本例固定四跳且没有 Russian roulette。

**3. 显示变换会截掉 HDR 能量。** `pow(clamp(tot,0,1),0.45)` 先把大于 1 的光能全部压平，再做近似 gamma；它不是 ACES，也没有曝光、IBL 预过滤或 BRDF LUT。因而本例“PBR”价值在路径采样对照和介质 delta 分支，而不在金属度工作流或生产级显示链。

**4. 最近命中是固定八基元的线性扫描。** `intersect()` 每次完整测试五平面和三个球，平面用 `(-w-dot(n,ro))/dot(n,rd)`，球用二次方程正根；`t>eps` 排除背后交点。每条路径最多四次场景查询，即 32 次基元求交；12 条路径上界为 384 次。若开启直接采灯且前三跳都为漫反射，还会最多执行 36 次 `intersectShadow()`，每次至多测试两个物体球，再增加 72 次球求交。参考[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)。平行平面时分母没有显式保护，只依赖后续距离比较排除无效结果。

**5. 源码里的 `getBRDFRay` 不是完整通用 BRDF。** 普通材质用余弦加权半球采样，Lambert 的 `f*cos/pdf` 被约成直接乘材质色；材质 6 则计算空气/玻璃折射比和 Schlick `R=R0+(1-R0)(1-|n·v|)^5`，按 `R` 抽反射，否则折射，全反射时强制反射。它没有 roughness、metallic、微表面 NDF、几何遮蔽项、显式 PDF 返回或 throughput 概率补偿接口；所谓 `specularBounce` 实际把玻璃 delta 事件也归为镜面事件。

**6. 显式球灯估计是作品级近似。** `sampleLight()` 均匀取光球表面点，但贡献权重使用从着色点看到的球体立体角 `2*(1-cos_a_max)`，并乘 `max(n·l,0)`；采样域与权重并未像严格面积采样那样包含距离平方、灯面余弦和面积 PDF 的一致换算。阴影函数又明确省略平面，只测试两个物体球，所以它适合展示直接采灯的降噪效果，不应当作无偏 NEE 模板。

### 难点效果怎样形成

画面可信度来自四层共同作用：解析 Cornell 式封闭空间提供稳定法线和墙面颜色，随机多跳带来间接染色，小球灯制造高方差局部光，景深与随机快门把静态路径样本扩展成镜头和运动效果。最值得看的不是材质参数，而是左右两边在相同 12×4 路径预算下的噪声差异。

具体关闭 `directLightSampling` 的显式 `sampleLight()` 分支后，墙面、两个球、玻璃反射/折射和偶然命灯的亮斑仍然存在，但小球灯对漫反射表面的稳定照明会退化成稀疏高亮噪点，左半屏会接近右半屏。反过来关闭 `DOF` 只会让焦外模糊消失，不会改变直接采灯的方差差异；关闭 `MOTIONBLUR` 则固定光球位置，但路径噪声依旧存在。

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

### 历史 Pass 与数据流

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

### 历史核心函数与带注释代码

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

### 二次复查记录

这篇是 path tracing 教学里非常关键的“next-event estimation 对照实验”。它把画面分成左右两侧：一侧在每个非镜面 bounce 主动采样光源，另一侧只靠路径随机撞到光源。场景很小，但正因为几何简单，噪声差异会非常直观。学习路径上它应紧跟基础 Monte Carlo/path tracing，专门解释为什么 direct light sampling 能降低小光源场景的方差。

解析几何让注意力集中在采样策略上。`iPlane()` 和 `iSphere()` 分别求 Cornell box 的墙面、两个球体和移动球形光源；`intersect()` 返回最近命中距离、材质 id 和法线；`intersectShadow()` 只测试两个实体球是否挡住光源，平面不投阴影，这是一个针对教学场景的简化。材质 id 中 `matIsLight()` 表示光源，`matIsSpecular()` 表示玻璃/镜面球，其余墙面用红绿白漫反射。

`traceEyePath()` 展示了两套贡献路径的区别。每次命中后先检查是否打到 light：如果启用 direct light sampling，只有 specular bounce 后打到光源才把它作为路径贡献，避免和直接采样重复；如果未启用，则任意路径打到光源都算。随后 `getBRDFRay()` 生成下一跳：漫反射用 cosine weighted hemisphere，specular 材质用 Fresnel 在反射和折射之间随机选择。若 direct light sampling 开启，非 specular bounce 会 `sampleLight()` 在球光源表面取一点，发 shadow ray，无遮挡时把 `fcol * LIGHTCOLOR * weight * dot(n,l)` 加到结果。

`mainImage()` 每像素 `SAMPLES=12`，还把 DOF、animated noise 和 motion blur 都塞进采样循环：先抖动像素位置，再抖动镜头孔径，最后在 `MOTIONBLURFPS` 的时间窗口内抖动光源位置。它没有逐帧 accumulation buffer，因此截图会一直有噪声，但左右分屏仍能清楚说明直接光采样的收益。手册中可把它和 `Basic Montecarlo` 对照：前者强调“单帧多样本 + NEE 对照”，后者强调“逐帧累计 + SDF 场景 + sun/sky 显式采样”。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的 next-event estimation / direct light sampling 对照型 path tracer，应放在 material.pbr-brdf / path tracing fundamentals 节点。它的教学重点是小光源场景中，主动采样光源如何降低只靠路径随机撞光源造成的高方差。

教学拆解应围绕 `traceEyePath()`：解析平面和球体提供 Cornell-box 式简化场景，`getBRDFRay()` 处理漫反射 cosine hemisphere 和 specular/refraction Fresnel 分支；启用 direct light sampling 时，非 specular bounce 会 `sampleLight()` 采球光源并发 shadow ray，未启用时则只能等路径碰巧打到光源。左右分屏保持几何、材质和样本数一致，只切换 next-event estimation，噪声差异就很清楚。

质量边界：单 pass 每帧随机采样且无 temporal accumulation，截图保留噪声是预期现象；场景材质也只覆盖基础 diffuse/specular/refraction。手册中应把它和 MIS 直接光条目、Basic Montecarlo 并列，形成采样策略学习链。
