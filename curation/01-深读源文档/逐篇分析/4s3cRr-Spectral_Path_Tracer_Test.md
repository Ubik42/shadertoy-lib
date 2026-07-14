# Spectral Path Tracer Test

```yaml
id: 4s3cRr
name: Spectral Path Tracer Test
author: P_Malin
source_url: https://www.shadertoy.com/view/4s3cRr
local_folder: assets/love-top-1000/000165-4s3cRr-Spectral_Path_Tracer_Test
render_sample: artifacts/render-samples/4s3cRr-Spectral_Path_Tracer_Test.png
deep_status: reviewed_visual_and_code_spectral_path_tracer
```

## 简介

一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。

## 视觉理解

截图是一个透明玻璃、酒液、金属、发光体和纹理地面组成的材质测试场。画面噪声明显但内容完整；噪声来自渐进式 Monte Carlo path tracer 在本地短时间采样下没有充分收敛，不是程序噪声纹理。视觉主体应看作“玻璃/透明介质/光谱色散材质测试”，不是建筑空间。

## 代码理解与教学拆解

### Pass 与数据流

这篇是“状态 pass + 光谱路径追踪 pass + 显示 pass”的渐进渲染结构。Common 不直接输出画面，但它是全局依赖：随机数、相机存取、CIE 1931 标准观察者表、`WavelengthToXYZ`、XYZ/sRGB 矩阵、色适应和黑体辐射都放在这里。真正的帧数据在三个 render pass 之间流动。

| Pass | 输入 | 输出 | 教学重点 |
|---|---|---|---|
| Image | `iChannel0 = Buffer B` 累积图 | 最终 LDR 画面 | 读取 Buffer B 的累积和，用 alpha 路径计数做平均，再执行 `ColorGrade` 和 `Tonemap`。 |
| Buffer A | `iChannel0 = Buffer A` 历史状态、`iChannel1 = keyboard`、`iMouse`、`iTimeDelta` | Buffer A 状态图 | 只写少量固定像素：0-3 保存 `CameraState`，4-6 保存 `FlyCamState`，7 保存分辨率和每帧 path count。 |
| Common | 无通道输入 | 被其他 pass include | 提供 CIE 表、相机射线、随机数和数据存取工具。 |
| Buffer B | `iChannel0 = Buffer B` 历史累积、`iChannel1 = cubemap` 环境、`iChannel2 = texture` 材质纹理、`iChannel3 = Buffer A` 状态 | Buffer B 累积图 | 每像素追多条路径，每条路径采一个波长；rgb 存颜色累积和，alpha 存累计路径数量。 |

Buffer A 的职责很关键：它不渲染可见场景，而是让 path tracer 知道“相机是否静止”和“这一帧最多追几条路径”。相机移动或分辨率变化时 `cam.bStationary=false`，Buffer B 就不再加历史帧；静止时才把当前帧结果累到上一帧上。

Buffer B 是核心。它先从 Buffer A 读相机和 path count，再在 `PATH_COUNT=30` 的上限内循环采样。每次采样会随机选择 380-780nm 的一个波长，沿这条光谱路径处理 SDF 命中、介质吸收/散射、Fresnel、GGX 反射、折射、漫反射、发光体和环境贴图。它输出的不是平均色，而是 `vec4(vColor, iPathsTraced)`；如果相机静止，再直接加上 `iChannel0` 的历史累积。

Image 的逻辑因此很短：`SampleImage()` 取 Buffer B 的 `rgb / a` 得到平均辐射，再做暖色调色和 tonemap。理解这点可以避免把噪点误判成纹理问题：噪声是单波长 Monte Carlo + 渐进累积尚未收敛的结果。

### 核心函数与带注释代码

Buffer A 先把交互相机和采样预算写进固定像素。`fPathCount` 会随帧耗时自动升降，保证机器慢时减少每帧路径数；`cam.bStationary` 是历史累积是否有效的开关。

```glsl
float fPathCount = vPrevResolution.z;
if ( iTimeDelta < 1.0 / 50.0 ) {
    fPathCount += 1.0;       // 帧耗时低，增加每帧路径数
} else if ( iTimeDelta > 1.0 / 60.0 ) {
    fPathCount -= 1.0;       // 帧耗时高，降低采样预算
}
fPathCount = clamp( fPathCount, 1.0, 30.0 );

cam.bStationary = !bMoving;  // 相机移动时历史累积失效
if ( any(notEqual(iResolution.xy, vPrevResolution.xy))) {
    cam.bStationary = false; // 分辨率变化也必须重置
}
```

Common 里的光谱显示链路从 CIE 1931 表开始。`WavelengthToXYZLinear()` 把波长映射到 XYZ 三刺激值，`XYZtosRGB()` 再用 sRGB 矩阵变回显示空间。这里不是简单给 RGB 加偏移，而是把“单个波长的可见响应”转成屏幕颜色。

```glsl
vec3 WavelengthToXYZLinear( float fWavelength )
{
    float fPos = ( fWavelength - 380.0 ) / (780.0 - 380.0);
    float fIndex = fPos * float(standardObserver1931_length);
    int iIndex0 = int(floor(fIndex));
    int iIndex1 = min(iIndex0 + 1, standardObserver1931_length - 1);
    return mix( standardObserver1931[iIndex0],
                standardObserver1931[iIndex1],
                fract(fIndex) ); // 在 5nm 表格之间线性插值
}

vec3 XYZtosRGB( vec3 XYZ )
{
    mat3 m = mat3(
        3.2404542, -1.5371385, -0.4985314,
       -0.9692660,  1.8760108,  0.0415560,
        0.0556434, -0.2040259,  1.0572252 );
    return XYZ * m;
}
```

Buffer B 用 `WaveInfo` 和 `PathColor` 把 RGB 与光谱两套分支包到同一组函数里。默认 `SPECTRAL=1` 时，路径里传播的是一个标量 `fIntensity`；只有输出到屏幕时才乘以当前波长的 `wave.rgb`。

```glsl
struct WaveInfo {
#if SPECTRAL
    float wavelength; // 本条路径采样到的波长
    vec3 rgb;         // 该波长经 CIE/XYZ 转出的显示颜色
#endif
};

struct PathColor {
#if SPECTRAL
    float fIntensity; // 光谱模式只追踪标量能量
#endif
};

vec3 To_sRGB( WaveInfo wave, PathColor c )
{
    return c.fIntensity * wave.rgb * cat; // 色适应后写回显示 RGB
}
```

每条路径开始时随机抽一个波长，再把它转成显示用的 `wave.rgb`。如果把这段改成固定 540nm，画面会变成接近单色的绿色响应；如果改成三通道 RGB 分支，色散和光谱噪声会消失，但玻璃/酒液的波长相关 IOR 也失去意义。

```glsl
WaveInfo wave;
wave.wavelength = mix( 380.0, 780.0, FRand( seed ) );

vec3 XYZ = WavelengthToXYZ(wave.wavelength);
wave.rgb = XYZtosRGB( XYZ );

PathColor colResult = TraceScene( vRayOrigin2, vRayDir2, wave, seed );
vColor += To_sRGB( wave, colResult );
```

材质颜色仍有很多地方来自普通 sRGB 参数，所以源码用 `ColorScale_sRGB()` 做近似光谱响应：把红、绿、蓝通道分别映射到大约 610nm、549nm、468nm 的波段，再按当前采样波长给出标量权重。这不是完整反射率曲线，但足以让现有 RGB 材质进入光谱路径框架。

```glsl
PathColor ColorScale_sRGB( WaveInfo wave, vec3 sRGB )
{
    vec3 ranges = vec3(40, 50, 70);
    vec3 wl = vec3(610.0, 549.0, 468.0);
    float x =
        FFalloff(wave.wavelength, wl.x, ranges.x) * sRGB.x +
        FFalloff(wave.wavelength, wl.y, ranges.y) * sRGB.y +
        FFalloff(wave.wavelength, wl.z, ranges.z) * sRGB.z;
    return PathColor( x * 1.5 );
}
```

透明介质由 `Scene_GetMedium()` 提供。酒液用 Cauchy 方程，玻璃用 Sellmeier 方程；两者都把波长传进折射率计算，所以不同波长的折射方向不同，色散来自这里。

```glsl
float Cauchy(float w_nm, float B, float C)
{
    float w_um = w_nm / 1000.0;
    return B + C / (w_um * w_um);
}

float Sellmeier( float w_nm, vec3 B, vec3 C )
{
    float w_um = w_nm / 1000.0;
    float w2 = w_um * w_um;
    vec3 t = (B * w2) / (vec3(w2) - C);
    return sqrt( 1.0 + t.x + t.y + t.z );
}

Medium Scene_GetMedium( WaveInfo wave, int iObjectId )
{
    float wavelength = wave.wavelength;
    if ( iObjectId == MAT_WINE ) {
        medium.fRefractiveIndex = Cauchy(wavelength, 1.330, 0.00743);
    }
    if ( bGlass ) {
        medium.fRefractiveIndex = Sellmeier(wavelength, B, C);
    }
    medium.cAbsorb = ColorScale_sRGB( wave, vAbsorb );
    return medium;
}
```

`TraceScene()` 是一条路径的状态机。它最多循环 10 次，维护 `insideObjId`、当前介质、剩余能量 `cRemaining` 和已收集辐射 `cResult`。如果介质散射寿命短于表面距离，就先在体内散射并继续；如果命中表面，就按吸收距离衰减，再决定反射、折射或漫反射。

```glsl
for ( int pathIter = 0; pathIter < MAX_PATH_ITER; pathIter++ )
{
    SceneResult hit = Scene_Trace(origin, dir, fStartDist, fPathLength, insideObjId);

    float life = ScatteringRayLifetime(medium.fScatteringDensity, FRand(seed));
    if ( hit.fDist > life ) {
        origin += dir * life;              // 体积内散射事件
        dir = PointOnSphereUniform(seed);  // 源码这里用近似各向同性方向
        continue;
    }

    float od = clamp(hit.fDist, 0.0, MAX_PATH_LENGTH);
    cRemaining = ColorScale(cRemaining, PathColor(exp(-medium.cAbsorb.fIntensity * od)));

    if ( hit.iObjectId < 0 ) {
        cResult = ColorAdd(cResult, ColorScale(SampleEnvironment(wave, dir), cRemaining));
        break;                             // 射线离开场景，采环境贴图
    }
}
```

命中透明表面后，源码先判断这次是进入物体还是离开物体，再更新目标介质和折射率比。`refract()` 失败时转为 Fresnel/全内反射；透明随机分支成功时更新 `insideObjId=to`，这就是它能处理玻璃球、酒杯和酒液状态的原因。

```glsl
int to = traceResult.iObjectId;
if ( insideObjId == traceResult.iObjectId ) {
    to = -1; // 命中当前介质的边界，下一段回到空气
}

float eta = fFromRefractiveIndex / fToRefractiveIndex;
PathColor fresnel = Light_GetFresnel(-dir, N, surfaceInfo.cR0, eta, surfaceInfo.fGloss);
vec3 H = ImportanceSampleGGX(FRand2(seed), N, alpha2);
vec3 refracted = refract(-V, H, eta);

if ( length(refracted) <= 0.0 || fresnel.fIntensity > FRand(seed) ) {
    dir = reflect(-V, H);
} else if ( FRand(seed) < surfaceInfo.fTransparency ) {
    dir = refracted;
    insideObjId = to;
}
```

累积方式也要单独记住：Buffer B 不存 running average，而是存总和和样本数。Image 的 `vSample.rgb / vSample.a` 才是平均色。把它错看成已经平均的历史帧，会导致二次除法或曝光错误。

```glsl
vFragColor = vec4( vColor, iPathsTraced );
vec4 vLast = texelFetch( iChannel0, ivec2(vFragCoord), 0 );

if ( cam.bStationary ) {
    vFragColor += vLast; // rgb 总和相加，alpha 路径数也相加
}

// Image pass
vec4 vSample = texelFetch( iChannel0, vPos, 0 );
vec3 vColor = vSample.rgb / vSample.a;
```

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个 Shadertoy 上的光谱路径追踪实验。它接在 `Path Tracing (Disney BSDF)` 的 RGB 透明路径追踪之后学习：Disney BSDF 先讲 transmission、IOR、inside/outside 和 Beer absorption；本例再把颜色状态从 RGB 向量升级为单波长标量能量，用 CIE/XYZ/sRGB 转换把采样结果带回显示，并用 Cauchy/Sellmeier 让折射率随波长变化。它把波长采样、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。

学习要点：
- 光谱路径追踪先随机采样单个波长并追踪标量能量，再用 CIE observer 表转成 XYZ/sRGB 显示颜色。
- Common tab 集中放色彩科学、随机数和介质工具，Buffer A 管交互相机/累积计数，Buffer B 执行路径追踪，Image 只做显示。
- Buffer B 的 `rgb` 是累积和、`alpha` 是已追踪路径数；Image pass 用 `rgb / alpha` 得到平均色，这和 running average 型渐进渲染不同。
- `ColorScale_sRGB()` 只是把现有 sRGB 材质近似映射到红/绿/蓝波段，不是完整光谱反射率模型；真正的光谱价值主要来自波长采样、CIE 显示转换和波长相关 IOR。
- `Scene_GetMedium` 用 Cauchy/Sellmeier 等方程为 wine/glass 计算波长相关 IOR，同时处理吸收和散射密度。
- `TraceScene` 在最多 10 次 bounce 中维护 inside object、Fresnel、GGX、反射、折射、漫反射和介质散射状态。
- 短时间截图的噪点来自 Monte Carlo 未收敛；学习时应把它当光谱透明材质和渐进累积架构样本，而不是即时预览素材。

练习方向：
- 第一阶段做 RGB path tracer 闭环。实现球/平面、漫反射、金属反射、玻璃折射、环境采样和逐帧累积，先确认 Monte Carlo 噪声与收敛逻辑。
- 第二阶段拆状态 buffer。把相机位置、鼠标状态、stationary 标记、path count 和重置条件移到独立 Buffer，渲染 pass 只读取状态，移动相机时清空累积。
- 第三阶段加入单波长路径。每条路径随机选 380-780nm 一个波长，只追踪标量能量，再用 CIE observer 表转 XYZ/sRGB；输出当前波长伪彩调试图。
- 第四阶段做色彩科学检查。比较直接 RGB、XYZ 转换、sRGB gamma 和曝光/白点设置，确认彩色噪声和色偏来自光谱采样而不是显示变换错误。
- 第五阶段实现波长相关介质。为玻璃/酒液实现固定 IOR、Cauchy、Sellmeier 三种 IOR，并加入吸收和散射，比较色散强度、焦散倾向和噪声成本。
- 第六阶段拆 bounce 状态。显示 inside object、Fresnel 分支、反射/折射次数、介质散射事件和路径终止原因，理解透明介质追踪为什么比普通表面复杂。
- 第七阶段做收敛对照。输出 RGB 追踪、光谱追踪、低 path count、高 path count、移动相机重置、bloom/DOF 开关下的差异，形成噪声/质量矩阵。
- 第八阶段写预览边界。明确噪点来自光谱/路径采样未收敛，不是纹理坏了；它是光谱透明介质、色彩科学和渐进累积架构样本，不是即时预览素材。
- 增加 pass/state graph。显示 Common 色彩科学、Buffer A 相机状态/path count、Buffer B 光谱路径追踪累积、Image 曝光显示之间的数据流。
- 做 wavelength inspector。显示当前采样波长、CIE observer、XYZ、sRGB、光谱权重、黑体/光源颜色和 RGB fallback 对照。
- 建 medium/material 面板。分别展示 glass/wine 的 Cauchy/Sellmeier IOR、吸收、散射密度、inside object 状态、Fresnel 反射/折射分支和 bounce 事件。
- 做收敛/噪声矩阵。比较 RGB vs spectral、低/高 path count、移动相机重置、静止累积、DOF/bloom 开关和显示 tonemap 对噪声的影响。
- 前端展示建议：提供 spectral-path pass graph、wavelength-to-XYZ viewer、medium IOR/absorption inspector、bounce-state timeline、progressive convergence grid、camera-reset controls 和“光谱透明介质研究样本非即时预览素材”提示。

## 其他信息

### 可复用技巧

- 光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。
- 交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。
- 玻璃色散可以用波长相关折射率方程驱动，而不是固定 IOR。

### 局限

- 收敛慢，本地短时间截图噪声较重，适合作为算法研究而不是即时预览素材。
- 代码体量大且宏分支多，学习时需要先分清 Common、状态、追踪和显示四层职责。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 spectral path tracing、交互相机、多 pass 反馈和预览能力缺口；需要把色彩科学、介质模型和累积分层说清楚。
- Pass / 状态结构：Image 读取 Buffer B 的累积图；Buffer A 读取 keyboard 和自身状态 buffer，保存飞行相机、鼠标状态、stationary 标记和 path count。Common 保存 CIE 1931 380-780nm 表、XYZ/sRGB 转换、Rec709/Rec2020/P3 色度、色适应和黑体函数。Buffer B 读取纹理、cubemap、状态 buffer 和自身历史帧。
- 核心算法：源码默认 `SPECTRAL=1`，每条路径随机采样一个波长，把标量能量经 `WavelengthToXYZLinear`/sRGB 转为显示颜色。`Scene_GetMedium()` 对 wine/glass 使用 Cauchy 与 Sellmeier 方程得到波长相关 IOR，并叠加吸收、散射和透明介质状态；`TraceScene()` 最多 10 次 bounce，处理 Fresnel、GGX、反射、折射、漫反射、环境和体积散射寿命。
- 资源判断：没有模型、视频、声音、volume 或 musicstream；依赖 cubemap、纹理、keyboard 和反馈 buffer。它是算法/色彩科学样本，不是媒体资源驱动样本。
- 预览边界：静态截图噪声来自短时间 Monte Carlo 收敛不足；交互相机和累积 path count 无法在单张预览里完整体现。
- 知识库用途：适合作为“光谱渲染入门到 GLSL 实现”“玻璃/酒液色散介质”“CIE/XYZ/sRGB 转换表”“路径追踪状态 buffer”的重点案例。

### 质量审计记录

审计日期：2026-07-08

主分类应偏向“材质与物体 / 玻璃_水晶_宝石”，因为画面主体是透明球、酒液、折射和色散材质。场景有地面和环境反射，但它不是建筑/室内空间展示；多彩颗粒也不是 procedural noise，而是路径追踪采样噪声。

技术标签保留“路径追踪”“PBR_BRDF / GGX”“反射_折射_Fresnel”“体积渲染/介质散射”“Cubemap”“纹理采样”“键盘交互”“多 Pass 管线”。这里的体积相关来自 `Scene_GetMedium()` 的吸收、散射和介质寿命，而不是云层或雾景主题；它没有模型、视频、音乐或 Shadertoy volume 资源。

教学定位：它适合放在“光谱路径追踪 / 透明介质 / 色彩科学”链路。学习时先看 Common 里的 CIE 与色域转换，再看 Buffer A 的状态 buffer，最后读 Buffer B 中 `SPECTRAL=1`、`Scene_GetMedium()`、`TraceScene()` 和累积逻辑。
