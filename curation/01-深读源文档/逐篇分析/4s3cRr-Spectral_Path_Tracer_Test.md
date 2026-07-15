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

### 整体流程伪代码

```text
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::多波长方向采样与显示颜色重建
引用 公共逻辑::透明介质的Fresnel全反射与Beer吸收
引用 公共逻辑::SDF光线步进与几何缓冲

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    帧耗时：标量，单位=秒
    鼠标与键盘：飞行相机交互输入
    环境 Cubemap：采样器，路径逃逸时提供辐射
    材质纹理：二维采样器，供特定表面读取

输出
    最终颜色：RGBA，显示空间

核心数据
    相机状态：Buffer A 跨帧状态，含位置、朝向、鼠标、分辨率和静止标记
    路径预算：标量，范围=1..30，按帧耗时逐帧增减
    频谱样本和：Buffer B RGB 跨帧状态，A=累计路径计数
    路径射线：起点与单位方向，世界空间
    波长：标量，范围=380..780 nm

Pass/模块依赖
    Buffer A：读取自身上一帧与键盘，只写左下 9x3 状态区
    Buffer B：读取当前 A、上一帧 B、环境 Cubemap 和材质纹理
    Image：读取当前 B，按累计路径计数求均值
    [1] 状态更新：维护相机、分辨率与动态路径预算
    [2] 频谱采样：选择 380..780 nm 波长并建立显示基
    [3] 镜头采样：施加六边形光圈、景深与像素抖动
    [4] 路径积分：每条频谱路径最多追踪 10 段
    [5] 历史累积：RGB 保存样本和，Alpha 保存路径计数
    [6] 介质传播：比较散射自由程并执行 Beer 吸收

顶层流程
    相机状态, 路径预算 = f更新低地址相机与预算状态(BufferA_上一帧, 鼠标, 键盘, 屏幕尺寸, 帧耗时)
    如果 相机移动或分辨率变化：相机状态.静止 = 否
    BufferA_当前帧[9x3状态区] = f编码相机鼠标分辨率与路径预算(相机状态, 路径预算)

    基础相机射线 = f从当前相机建立世界射线(当前像素, 屏幕尺寸, 相机状态)
    当前频谱样本和 = (0,0,0)
    已计路径数 = 0
    对 路径编号 从 0 到 29：
        如果 路径编号 > int(路径预算)：结束循环
        已计路径数 += 1
        波长, 显示基 = f均匀采样波长并重建显示基(380, 780)
        路径射线, 光圈权重 = f施加六边形光圈景深与像素抖动(基础相机射线)
        如果 光圈权重 <= 0：继续下一条路径
        频谱能量 = f追踪最多十段频谱路径(路径射线, 波长, 环境Cubemap, 材质纹理, 最大长度=50)
        当前频谱样本和 += f把标量频谱能量转为显示RGB(频谱能量, 显示基) * 光圈权重
    BufferB_当前帧 = (当前频谱样本和, 已计路径数)
    如果 相机状态.静止：BufferB_当前帧 += BufferB_上一帧[当前像素]
    [7] 线性均值 = BufferB_当前帧.rgb / max(BufferB_当前帧.a, 最小计数)
    最终颜色 = f执行频谱结果色彩分级与色调映射(线性均值)

关键子过程
    函数 f追踪最多十段频谱路径(
        初始射线: 起点与单位方向<世界空间>,
        波长: 标量<纳米>,
        环境Cubemap: 采样器,
        材质纹理: 采样器,
        最大长度: 正距离<世界单位>
    ) -> 标量频谱能量
        对路径段从 0 到 9，每段最多 128 次距离场步进
        先比较介质散射自由程与界面距离，并按传播长度做 Beer 吸收
        逃逸时读取环境；命中时按波长折射率与 Fresnel 随机选择 GGX 反射、折射或漫反射
        剩余能量低于 0.005 或长度预算耗尽时停止
```

### 逻辑梳理

一句话心智模型：用低地址纹素维护可交互相机和自适应预算，每帧追踪若干单波长路径，镜头静止时再把频谱 RGB 与路径数跨帧累积。

1. **维护相机与预算。** Buffer A 从自身上一帧读取飞行相机、鼠标和分辨率，按帧耗时把路径预算限制在 1 到 30，产出当前 9x3 状态区。移动或分辨率变化会标记历史无效。
2. **生成频谱相机样本。** Buffer B 读取当前 A 建立世界射线，每条路径均匀选择 380 到 780 nm 波长并计算显示 RGB 基，产出单波长初始样本。
3. **模拟镜头光圈。** 六边形光圈、景深与 bloom 抖动直接修改路径起点、方向和权重，产出待追踪射线，而非事后屏幕模糊。
4. **追踪介质与界面。** 每条路径最多 10 段，每段最多 128 次距离步进，并比较散射自由程和界面距离，产出下一次体散射或表面事件；传播同步进行 Beer 吸收。
5. **选择波长相关散射。** 表面按 Cauchy 或 Sellmeier 折射率计算 Fresnel，再随机选择 GGX 反射、折射或余弦漫反射；逃逸路径从 Cubemap 取得终端辐射。
6. **控制跨帧累积。** Buffer B 写本帧 RGB 和已计路径数，镜头静止时加上上一帧同像素状态，移动时直接启用新历史。循环条件使预算小于 30 时实际尝试 `floor(预算)+1` 条路径。
7. **显示频谱均值。** Image 用 Alpha 路径计数除 RGB 样本和，再执行色彩分级和有理式 tone mapping，产出最终画面。被屏蔽的中值滤波和胶片颗粒不参与结果。

### 关键算法

**1. 低地址状态纹理同时控制交互和采样成本。** Buffer A 只处理 `x<=8、y<=2`，其余片元 `discard`；0–3 号像素保存 `CameraState`，4–6 号保存飞行相机，`(7,0)` 保存分辨率和 `fPathCount`。预算随 `iTimeDelta` 增减并限制到 1–30。Buffer B 的循环条件却是 `pathIndex > int(fPathCount)` 才退出，因此预算为 1 时实际接受编号 0、1 两条，最大值 30 时接受 30 条。这是源码真实的差一语义。

**2. 单波长 Monte Carlo 样本不是“三个 RGB 光线”。** 每条路径只抽一个 `wavelength=mix(380,780,rand)`，通过 `WavelengthToXYZ()` 与 `XYZtosRGB()` 得到显示基，路径内部的 `PathColor` 在频谱模式下只保存标量强度。它接入[多波长方向采样与显示颜色重建](../公共逻辑/多波长方向采样与显示颜色重建.md)的连续随机波长版本：不同波长不仅显示权重不同，`Scene_GetMedium()` 还以 Cauchy 或 Sellmeier 计算不同 IOR，所以棱镜彩边来自传播方向差异。材质的 `ColorScale_sRGB()` 仍只是把 RGB 反照率近似投影到当前波长，并非完整反射光谱。

**3. 景深与 bloom 都在路径生成阶段改变采样分布。** 六边形 `BokehShapePoly()` 在镜头平面采光圈，偏移射线起点并重新指向焦平面；`BokehMask()` 还会拒绝桶形遮罩外的样本。随后 bloom 沿光圈叶片和 Box–Muller 高斯偏移射线方向。被遮罩拒绝的样本已经让 `iPathsTraced++`，但不增加 RGB，因此 alpha 仍把它计入分母，形成画面边缘的光圈衰减，而不只是性能早退。

**4. 路径预算由距离场预算嵌套放大。** `Scene_Trace()` 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的距离步进和命中载荷骨架。`TraceScene()` 每条路径先调用 1 次 `Scene_GetDistance()` 判断起点介质，再最多执行 10 次 `Scene_Trace()`；每次追踪最多 128 次场查询。真正命中界面时，四面体法线还调用 4 次场函数。故一条未提前停止且每段命中的理论上界为 `1+10*(128+4)=1321` 次 `Scene_GetDistance()`，每像素 30 条时为 39,630 次；散射 `continue`、逃逸、能量阈值和短路径都会降低实际值。步进在 `abs(d)<0.0001*t`、超过剩余路径长度或耗尽 128 步时停止；耗尽预算没有独立失败标志，会沿用最后一次 `SceneResult`，这是非保守距离场下的边界。

**5. 样本和协议与运行平均不同。** 本帧输出 `vec4(vColor,iPathsTraced)`；只有 `cam.bStationary` 时才加上一帧同像素状态。它是[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的“RGB 样本和 + alpha 计数”，Image 必须做 `rgb/a`。相机运动与分辨率变化能清空历史，但场景时间仍参与随机种子，且没有重投影或计数上限；静态场景可收敛，动态几何则会混合不再同分布的历史。

**6. 介质事件包含频谱 IOR、Beer 吸收和随机散射，但不是完整体积 BSDF。** 传播先用 `exp(-sigma*d)` 衰减剩余能量；散射自由程由 `log(rand)/log(1-density)` 采样。若自由程早于界面，代码把方向最终改成均匀球面方向并 `continue`。界面则接入[透明介质的Fresnel全反射与Beer吸收](../公共逻辑/透明介质的Fresnel全反射与Beer吸收.md)：零折射向量转为反射，inside object id 决定介质切换。这里没有相函数权重，且 `Light_GetFresnel()` 是受 gloss 调制的 Schlick 风格概率，不是精确介电 Fresnel。

PBR 名称边界必须说清：源码有 GGX 半角方向重要性采样和 `GGX_D/GGX_PDF` 辅助函数，但当前路径更新没有显式计算完整 `D*G*F/(4NoLNoV)`，也没有用方向 PDF 做 `BSDF*cos/pdf` 通量补偿；`GGX_PDF()` 本身未被调用。它没有 metallic/roughness 工作流、MIS、显式直接光、IBL 预过滤或 BRDF LUT，`fGloss` 只是控制半角分布和 Fresnel 近似的作品参数。

**7. 显示变换消费线性累计结果。** `SampleImage()` 读取一次 Buffer B 并除 alpha；随后 `ColorGrade()` 做通道相关幂与增益，`Tonemap()` 用 `(x(ax+b))/(x(cx+d)+e)` 压缩高亮。`FilterImage()` 在第一句就返回，后面的 9 点中值排序是死代码；`ApplyGrain()` 也未调用。因而噪声和六边形高光确实来自路径采样，不是显示滤镜生成。

### 难点效果怎样形成

玻璃与酒液的彩色透射由“随机单波长 + 波长相关 IOR + 界面 inside/outside 状态 + Beer 吸收”共同形成；磨砂感再由 GGX 半角扰动加入。只把 XYZ/RGB 显示基换成白色而保留 IOR，几何色散仍在但失去正确彩色重建；把 Cauchy/Sellmeier 替换成固定 IOR，则透明和 Fresnel 仍在，彩边会明显消失。

高亮的六边形扩散不是 Image bloom，而是相机光圈采样、叶片方向长尾偏移与逐帧累计的结果。关闭 `DEPTH_OF_FIELD` 后主体边界仍由同一场景追踪产生，但焦外六边形和桶形遮罩消失；再关闭 `BIG_BLOOM/BLOOM`，尖锐发光体仍亮，却不再沿叶片方向拉出高能长尾。

介质厚度感依赖传播距离上的指数吸收和随机散射。删除 `cRemaining *= cExtinction` 后，折射形状、反射和色散仍在，但酒液与厚玻璃不再随厚度变深；将散射密度固定为 0，则彩色玻璃仍吸收，却失去内部雾化和随机散射噪声。稳定性来自镜头静止时的样本和累计；强制不读取上一帧后所有材质层仍存在，但每帧只剩最多 30 条路径，噪声会持续跳动。

## 其他信息

### 可复用技巧

- 光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。
- 交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。
- 玻璃色散可以用波长相关折射率方程驱动，而不是固定 IOR。

### 局限

- 收敛慢，本地短时间截图噪声较重，适合作为算法研究而不是即时预览素材。
- 代码体量大且宏分支多，学习时需要先分清 Common、状态、追踪和显示四层职责。

### 历史代码阅读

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
