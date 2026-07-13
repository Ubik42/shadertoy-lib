# Noise 3D Fly Through

```yaml
id: 4ddXW4
name: Noise 3D Fly Through
author: revers
source_url: https://www.shadertoy.com/view/4ddXW4
local_folder: assets/love-top-1000/000128-4ddXW4-Noise_3D_Fly_Through
thumbnail: assets/love-top-1000/000128-4ddXW4-Noise_3D_Fly_Through/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_3d_noise_flythrough_cc_by_nc_sa_deep
```

## 简介

一个三维噪声等值面飞行 raymarch shader。它用三层 fbm 构造 blob 状隐式表面，用正弦路径构造弯曲 tunnel，并通过 smooth max 把噪声表面与隧道空间平滑结合；相机沿路径飞行，命中后用差分法线、AO、软阴影、Fresnel、双层 specular 和距离雾渲染出湿润青绿色洞穴团块。

在学习地图里，它是“噪声作为几何而不是贴图”的重点案例。读完它以后，再看云、岩洞、体积地形和有机 SDF，会更容易理解 noise field 如何参与 `map(p)`。

## 视觉理解

缩略图像在一条由青绿色半透明胶状团块组成的隧道中飞行。前景是光滑、湿润、带高光的 3D blob，远处有黑暗洞口和雾化深度。它不是 2D noise texture，而是把三维噪声等值面和弯曲隧道结合后 raymarch 出来的空间。

这个案例适合放在“3D 噪声等值面 + raymarch 飞行”章节。它展示了噪声不只可以做表面贴图，也可以作为隐式几何：`fbm(p) - isoline` 定义出三维体积中的 blob 表面，再和 tunnel 路径做 smooth max，形成可穿行空间。

它无外部纹理输入，视觉质量来自程序噪声、法线、AO、软阴影、Fresnel、specular 和距离雾。

## 代码理解与教学拆解

### 当前代码阅读

源码标注 CC BY-NC-SA 3.0，并说明 raymarching/noise/lighting 参考 iq，camera path 参考 Shane，额外 specular trick 参考 TDM。整体是标准单 pass SDF/raymarch 管线。

基础噪声是 value noise：`hash` 给 lattice 点随机值，`noise(vec3 x)` 对 8 个角做三线性插值，`f = f*f*(3-2*f)` 平滑局部坐标。`fbm` 叠三层 noise，权重 0.5、0.25、0.125。

`noiseDist(p)` 把三维 fbm 转成隐式距离样信号：

```glsl
return (fbm(p/NoiseScale) - NoiseIsoline) * NoiseScale;
```

当 fbm 接近 isoline 时形成等值面。它不一定是严格 signed distance，但可以作为 raymarch 近似场。

`path(z)` 定义弯曲隧道中心线：

```glsl
vec2(TunnelAmpA*sin(z*TunnelFreqA), TunnelAmpB*cos(z*TunnelFreqB))
```

`map(p)` 同时计算噪声 blob 和隧道：

```glsl
d  = noiseDist(p);
d2 = length(p.xy - path(p.z)) - TunnelRadius;
d  = smax(d, -d2, TunnelSmoothFactor);
```

这里 `d2` 是到隧道圆柱边界的距离，`-d2` 代表隧道内部关系。`smax` 平滑合并噪声表面和隧道，使相交处不硬切。因为场不严格，`castRay` 用 `t += res.x * MarchDumping` 保守推进。

命中后 `calcNormal` 用中心差分估计法线，`calcAO` 沿法线多次采样估计遮蔽，`softshadow` 沿光线短步进估计阴影。`render` 中光照包括：

- diffuse，光源方向取 `-rd`，像头灯。
- ambient，随法线 y 分量变化。
- Fresnel，`pow(1+dot(nor,rd),2)`。
- 高光，反射方向和光方向的 100 次幂。
- 额外高光 trick：把法线减去 `normalize(pos)*0.2` 后再算一次 specular，让湿润 blob 更亮。

相机沿 `path(t)` 前进，目标点取稍前方路径位置。`up` 还随 z 旋转，避免飞行过于平直。最后 gamma correction 输出。

### 教学拆解

建议按六步读：

1. 先读 `noise` 和 `fbm`。它们提供三维连续随机场。
2. 再读 `noiseDist`。噪声等值面如何变成可 march 的隐式表面。
3. 再读 `path` 和 `d2`。隧道是沿 z 变化的圆柱场。
4. 再读 `smax(d,-d2,...)`。平滑布尔组合决定 tunnel/blob 如何融合。
5. 再读 `castRay`、normal、AO、shadow。它是完整 raymarch 材质管线。
6. 最后读相机路径和 specular trick。飞行感和湿润高光来自这些细节。

练习时可以只显示 `noiseDist` 表面，关掉 tunnel；再只显示 tunnel；最后调 `TunnelSmoothFactor`，观察硬切和软融合的区别。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头。难度 3，定位：核心样本。

学习说明：

一个三维噪声等值面飞行 raymarch shader。它用三层 fbm 构造 blob 状隐式表面，用正弦路径构造弯曲 tunnel，并通过 smooth max 把噪声表面与隧道空间平滑结合；相机沿路径飞行，命中后用差分法线、AO、软阴影、Fresnel、双层 specular 和距离雾渲染出湿润青绿色洞穴团块。

在学习地图里，它是“噪声作为几何而不是贴图”的重点案例。读完它以后，再看云、岩洞、体积地形和有机 SDF，会更容易理解 noise field 如何参与 `map(p)`。

学习要点：
- 3D fbm 在这里不是贴在表面的纹理，而是通过 `fbm(p)-isoline` 变成可穿行的隐式体块边界。
- 弯曲通道由 `path(z)` 和圆柱距离场给出，再与噪声等值面做 smooth max，得到“噪声洞穴被开出通道”的空间结构。
- 这个场不是严格 SDF，raymarch 需要 damping 控制步长，法线、阴影和 AO 也要接受近似带来的柔软边界。
- 头灯式光照、边缘菲涅尔和相机沿路径前进共同制造飞越感，适合学习非严格距离场的稳定渲染。

练习方向：
- 第一阶段建立 field thinking。实现 3D value noise 与 3 层 fbm，用 xy/xz/yz 三个切片观察体密度，确认噪声是空间场而不是屏幕纹理。
- 第二阶段把噪声变成隐式表面。用 `fbm(p)-isoline` 作为可 march 的等值面，测试无 damping、轻度 damping、强 damping，观察非严格距离场何时穿透、变慢或变糊。
- 第三阶段加入弯曲通道。写 `path(z)` 中心线和圆柱 tunnel 距离场，先只显示干净通道，再用 smooth max 融合噪声体与通道空间，对比硬切与软融合。
- 第四阶段实现路径相机。相机位置和 lookAt 都沿 path 前进，up 向量随 z 轻微旋转，确认飞行感来自相机路径和空间几何，而不是纹理滚动。
- 第五阶段逐层做材质。加入差分法线、AO、soft shadow、Fresnel、双层 specular、头灯式光照和距离雾，每层单独开关，拆出湿润青绿色洞穴感的来源。
- 第六阶段加入剖面观察。固定 z 值输出 tunnel 与噪声等值面的 2D 切片，并把相机路径画在切片上，帮助理解飞行时看到的洞穴不是贴图滚动，而是穿过三维场。
- 第七阶段做稳定性表。记录 isoline、NoiseScale、TunnelRadius、SmoothFactor、march damping 和最大步数的组合，标出穿透、卡顿、表面变糊和过度收缩的临界区间。
- 第八阶段写边界。`noiseDist` 不是严格 SDF，性能与稳定性依赖经验步长；它适合作为“噪声作为几何”的核心案例，与 2D noise、体积云和 SDF primitive 对照学习。

- 增加 3D noise field inspector。显示 xy/xz/yz 切片、3 层 fBM、isoline、`noiseDist`、非严格距离值和隐式表面区域，把 noise 从纹理思维转成空间场思维。
- 做 tunnel/field 布尔拆层。分别展示 `path(z)`、弯曲圆柱距离 `d2`、纯噪声等值面、纯 tunnel、hard cut、smooth max 合并和 `TunnelSmoothFactor` 扫描。
- 建 raymarch 稳定性面板。比较无 damping、不同 `MarchDumping`、最大步数、穿透、漏步、表面变糊和性能，说明非 SDF field 需要保守推进。
- 做湿润洞穴材质拆层。显示差分法线、AO、soft shadow、头灯 diffuse、Fresnel、双层 specular、距离雾和最终青绿色调。
- 前端展示建议：提供 3D-field slice viewer、isoline-surface/tunnel fusion panel、damping stability table、path-camera overlay、lighting-layer toggles、CC BY-NC-SA badge 和“噪声作为几何场非贴图”提示。

## 其他信息

### 可复用技巧

- 3D fbm 可以作为隐式几何场，而不只是颜色贴图。
- 非严格距离场 march 时使用 damping 能减少穿透风险。
- smooth max/min 适合融合噪声表面和基础几何。
- 头灯式光照适合隧道飞行，因为光源和视线方向一致。
- 额外 specular 法线扰动能给湿润有机表面增加亮点。

### 局限

- 许可为 CC BY-NC-SA 3.0，并包含多处社区参考来源，复用要保留约束和 attribution。
- `noiseDist` 不是严格 SDF，raymarch 参数需要经验调节。
- 没有真实体积散射，雾化主要是距离 fade。
- 单 pass 128 步 raymarch 加 AO/shadow，性能成本高于普通 2D 噪声。

### 二次复查记录

这条应放在“3D 噪声作为隐式几何”的核心章节。`fbm(p)` 不是用来给表面上色，而是通过 `noiseDist(p) = (fbm(p)-NoiseIsoline)*NoiseScale` 变成一个可 march 的等值面信号；当噪声场接近 isoline 时，空间里就出现湿润的 blob 表面。学习者要把 noise 从 texture thinking 转成 field thinking。

隧道来自另一层基础场：`path(z)` 给出中心线，`d2 = length(p.xy-path(p.z))-TunnelRadius` 给出弯曲圆柱；`smax(d, -d2, TunnelSmoothFactor)` 把噪声 blob 和 tunnel 空间平滑合并。这里的教学重点是布尔组合的语义：不是在噪声表面外面贴一个隧道，而是让 `map(p)` 同时描述“可飞行空间”和“有机边界”。

渲染管线是完整 raymarch 教材：`castRay` 对非严格距离场使用 `MarchDumping` 保守推进，命中后中心差分求 normal，沿法线采样 AO，沿光线采样 soft shadow，再叠 Fresnel 和两层 specular。它适合和 2D noise、纯体积云、严格 SDF primitive 对照，帮助学习者理解 noise field 在几何、材质和飞行相机中的不同角色。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 3D noise field 作为隐式几何的核心案例，应放在 foundation.hash-random-noise / noise as geometry field 节点。它把 `fbm(p)` 从颜色贴图提升为可 raymarch 的等值面信号，再与弯曲 tunnel 场平滑组合。

教学拆解应先转变观念：`noiseDist(p)=(fbm(p)-NoiseIsoline)*NoiseScale` 让噪声值接近 isoline 的区域成为 blob 表面；`path(z)` 和 `length(p.xy-path(p.z))-TunnelRadius` 定义飞行通道；`smax(d,-d2,TunnelSmoothFactor)` 把有机噪声边界和可穿行空间合并。渲染上，非严格距离场用 damping 推进，命中后通过差分 normal、AO、soft shadow、Fresnel、双层 specular 和距离雾建立湿润洞穴感。

质量边界：`noiseDist` 不是严格 SDF，步长和 damping 依赖经验；性能也高于普通 2D 噪声。手册中应把它和纯体积云、SDF primitive、2D noise 对照，强调 field thinking。
