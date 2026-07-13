# pyroclastic explosion

```yaml
id: XdfGz8
name: pyroclastic explosion
author: simesgreen
source_url: https://www.shadertoy.com/view/XdfGz8
local_folder: assets/love-top-1000/000124-XdfGz8-pyroclastic_explosion
thumbnail: assets/love-top-1000/000124-XdfGz8-pyroclastic_explosion/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_pyroclastic_noise_displaced_sphere_deep
```

## 简介

一个 pyroclastic noise 爆炸表面 shader。它从动画球体距离场出发，用 3D fbm 噪声扰动距离场表面，得到块状、翻滚的爆炸轮廓；sphere tracing 命中后，用同一个噪声位移值查白黄红灰的颜色梯度，并用距离场法线给外层烟尘做简单明暗。代码中保留了体积 raymarch 版本，但当前主输出是 opaque surface 爆炸。

在学习地图里，它是“从球体到爆炸火球”的基础案例。它说明 pyroclastic 效果的核心并不是复杂几何，而是噪声位移同时驱动轮廓和材质分层。

## 视觉理解

画面是一团爆炸火球：内部是白黄高温光，外层有红橙火焰，表面覆盖灰黑色团块状烟尘。它明显强调 pyroclastic noise 的“块状、翻滚、岩浆云”质感，而不是均匀球形火焰。缩略图里能看到一些暗灰块像被从火球里推出的熔岩/烟云团。

这个 shader 的核心是“噪声位移球面”。先从球体距离场出发，再用 fbm 噪声沿表面扰动距离，让球面变成不规则爆炸边界；命中后根据噪声位移值查颜色梯度，从白热、黄、红过渡到灰烟。代码中也保留了体积 raymarch 函数，但当前主路径使用的是 opaque surface 版本。

它适合放在“Pyroclastic 噪声与爆炸表面”章节。它可以帮助学习者理解爆炸火球常见的做法：先做一个粗球体，再用噪声打破轮廓和材质分区。

它没有外部媒体依赖，噪声由 hash 函数程序生成。

## 代码理解与教学拆解

### 当前代码阅读

参数区定义了两套 march：表面 sphere trace 和体积 march。当前主函数实际调用：

```glsl
vec3 hitPos = sphereTrace(ro, rd, hit, displace);
if (hit) {
    col = shade(hitPos, displace);
    // col = rayMarch(...)
}
```

所以缩略图主要是带噪声位移的表面爆炸，而不是完整体积积分。

噪声由 `noise(vec3)` 和 `fbm(vec3)` 构成。`fbm` 使用旋转矩阵 `m` 在不同 octave 间旋转坐标，减少轴向重复。最后一层使用 `abs(noise(p))`，让局部细节更尖锐。

距离场在 `distanceFunc(vec3 p,out float displace)`：

```glsl
float d = length(p) - (sin(iTime*0.25)+0.5);
displace = fbm(p*_NoiseFreq + _NoiseAnim*iTime);
d += displace * _NoiseAmp;
```

基础球半径随时间在 `sin(iTime*0.25)+0.5` 附近变化。`displace` 是当前位置的 fbm 值，乘 `_NoiseAmp=-0.5` 加到距离上。因为幅度为负，高噪声区域会把表面向外/向内推，形成凹凸团块。`_NoiseAnim=vec3(0,-1,0)` 让噪声随时间沿 y 方向滚动，像烟火在翻腾。

法线 `dfNormal` 用距离场差分估计。默认是 forward difference，比 central difference 快。颜色梯度由 `gradient(float x)` 给出四段：

| 区间 | 颜色含义 |
|---|---|
| 低值 | 白热核心 |
| 中低 | 黄色火焰 |
| 中高 | 红色火焰 |
| 高值 | 灰色烟尘 |

`shade(p,displace)` 先把 displacement 重新映射：

```glsl
displace = displace*1.5 - 0.2;
displace = clamp(displace, 0.0, 0.99);
float4 c = gradient(displace);
```

也就是说噪声位移值不只是几何扰动，还直接决定材质颜色。较低噪声区域偏白黄，较高区域更红/灰。随后用法线 z 分量做简单 diffuse：

```glsl
float diffuse = n.z*0.5+0.5;
c.rgb = mix(c.rgb, c.rgb*diffuse, clamp((displace-0.5)*2.0, 0.0, 1.0));
```

只有 displacement 较高的区域更受 diffuse 影响，这让灰烟/外壳更有明暗体积感，而内部高温区域保持发光。

`sphereTrace` 沿距离场前进，命中时设置 `hit=true` 和 `displace=disp`，但循环没有 early break。它继续推进到最大步数，这有点保守/移植痕迹；对学习来说重点仍然是距离场命中和位移值输出。

### 教学拆解

建议按六步读：

1. 先读 `distanceFunc`。爆炸来自球体距离加 fbm 位移。
2. 再读 `_NoiseAmp`。负值决定噪声如何推拉表面。
3. 再读 `gradient`。颜色分层从白热到灰烟。
4. 再读 `shade`。同一个 `displace` 控制颜色和受光程度。
5. 再读 `dfNormal`。噪声表面法线让灰烟有团块明暗。
6. 最后读主函数。当前使用 surface shade，体积 march 是可切换的备选路径。

练习时可以把 `_NoiseAmp` 改小，观察爆炸回到光滑球；把 `gradient` 改成只输出灰阶，看 displace 分区；再启用 `rayMarch` 分支，比较表面爆炸和体积爆炸的差异。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching。难度 3，定位：核心样本。

学习说明：

一个 pyroclastic noise 爆炸表面 shader。它从动画球体距离场出发，用 3D fbm 噪声扰动距离场表面，得到块状、翻滚的爆炸轮廓；sphere tracing 命中后，用同一个噪声位移值查白黄红灰的颜色梯度，并用距离场法线给外层烟尘做简单明暗。代码中保留了体积 raymarch 版本，但当前主输出是 opaque surface 爆炸。

在学习地图里，它是“从球体到爆炸火球”的基础案例。它说明 pyroclastic 效果的核心并不是复杂几何，而是噪声位移同时驱动轮廓和材质分层。

学习要点：
- 当前主路径是被 fbm 位移的 opaque sphere tracing 表面，不是完整体积爆炸；这点决定了阅读和复做顺序。
- `distanceFunc` 从 `length(p)-radius` 出发，用 3D fbm 与负 `_NoiseAmp` 推拉球面，形成 pyroclastic 团块轮廓。
- 同一个 `displace` 同时改变几何边界、查询白黄红灰渐变、决定外层烟尘受 diffuse 的程度，是这篇最重要的耦合设计。
- 旋转 octave 的 fbm 能减少轴向重复，最后一层 `abs(noise)` 让小尺度火山碎屑边界更尖锐。
- 代码保留 surface 与 volume 两条路径，适合用来比较“噪声位移表面爆炸”和“沿 ray 积分体积爆炸”的成本与读感。

练习方向：
- 第一阶段从普通球体开始。渲染 `length(p)-radius` 的平滑球，输出轮廓、法线和步数；再把球体半径做时间变化，得到最小爆炸膨胀。这个阶段只验证 sphere tracing 稳定性，先不要加入噪声和颜色。
- 第二阶段加入 pyroclastic fBM 位移。把 `_NoiseAmp` 从 0 逐步调到负值，观察球面如何被推拉成块状火山碎屑轮廓，同时记录命中步数、漏检、法线抖动和 silhouette 破碎程度。练习时保留未位移球半透明轮廓作为对照。
- 第三阶段拆噪声结构。分别显示基础 3D noise、旋转 octave fBM、最后一层 `abs(noise)` 和最终 displacement，观察旋转 octave 如何降低轴向重复，小尺度尖锐噪声如何制造烟尘边缘。这样能避免把所有自然感都归因于一个黑箱 fBM。
- 第四阶段让同一个 displacement 驱动材质。低位移映射白热/黄色核心，高位移映射红色外焰和灰烟，并让外层 diffuse 更强。重点理解这篇的耦合设计：几何边界、颜色梯度和烟尘明暗共享同一个噪声位移，所以材质像贴着形体生长。
- 第五阶段做调试分屏。分别输出 displacement、法线 diffuse、颜色 ramp、步进次数、最终颜色和时间动画偏移，检查爆炸是由半径变化、噪声平移、法线明暗还是颜色 ramp 主导。每个分量要能单独关闭。
- 第六阶段对比体积版本。补写或打开保留的 volume raymarch 分支，比较表面爆炸与体积爆炸在透明度、内部发光、烟尘厚度、阴影和成本上的差异。总结时明确当前主输出是噪声位移 opaque surface，不是完整物理爆炸或真实吸收散射模型。

## 其他信息

### 可复用技巧

- Pyroclastic 爆炸可从“球体 SDF + 噪声位移”开始。
- 噪声位移值可以同时控制形状和颜色梯度。
- 外层烟尘适合比内部火焰更依赖法线明暗。
- 旋转 octave 的 fbm 能减少噪声方向性。
- 保留 surface 和 volume 两条路径，便于比较效果和成本。

### 局限

- 当前主输出不是完整透明体积，只是噪声位移表面。
- sphere tracing 循环没有命中后提前退出，效率不够理想。
- 光照非常简化，没有真实自发光遮挡、阴影或散射。
- 爆炸动画主要来自半径和噪声平移，不是物理爆炸模拟。

### 二次复查记录

这个条目应放在“pyroclastic 表面噪声”章节，而不是体积爆炸章节。源码保留了 volume `rayMarch` 分支，但当前主路径实际是 sphere tracing 一个被 fbm 位移的球面，然后按位移值着色。教学中要明确这一点，避免把它误当成完整烟火体积积分。

最重要的学习点是同一个 `displace` 同时服务三件事：改变距离场轮廓、驱动白黄红灰的颜色梯度、决定外层烟尘是否受法线 diffuse 影响。这个耦合很适合爆炸火球：低位移像高温核心，高位移像冷却烟尘，视觉分层自然跟着形体走。

它也适合作为“从简单球体到自然现象”的教学桥梁。先有 `length(p)-r`，再加旋转 octave 的 fbm，最后接 gradient 和法线明暗，就能得到可读爆炸。后续如果要进入真实体积火焰，应在这个基础上加入沿 ray 的密度积分、自发光吸收和阴影，而不是只加更多表面噪声。

### 质量审计记录

审计结论：这是 pyroclastic noise 位移球面爆炸案例，应放在 natural.fire-energy / pyroclastic displaced surface 节点。它当前主输出是 opaque surface 爆炸，不是完整体积火焰；代码中保留的 volume raymarch 是备选路径。

教学拆解应围绕 `distanceFunc()`：基础距离是 `length(p)-radius`，3D fbm `displace` 乘负 `_NoiseAmp` 推拉球面轮廓，噪声随时间沿 y 方向滚动；sphere tracing 命中后，同一个 `displace` 被 remap 后查白热、黄、红、灰烟的 `gradient()`，并决定外层烟尘受法线 diffuse 的程度。这样几何凹凸和材质分层绑定在一起，形成火球核心到烟尘外壳的自然过渡。

质量边界：没有真实吸收散射、阴影或爆炸动力学，sphere trace 还没有命中提前退出。手册中应把它作为“球体 + 噪声位移 + 梯度材质”的基础爆炸表面案例，后续再引到体积火焰。
