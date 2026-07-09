# tm gyroid 2

```yaml
id: tXtyW8
name: tm gyroid 2
author: tubeman
source_url: https://www.shadertoy.com/view/tXtyW8
local_folder: assets/love-top-1000/000155-tXtyW8-tm_gyroid_2
render_sample: artifacts/render-samples/tXtyW8-tm_gyroid_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫橙色 gyroid 管状空间。画面中央有旋涡状开口，表面带颗粒/斑点 bump 和反射高光，整体像穿行在双层周期极小曲面中。

## 代码理解

单 Image pass，核心距离函数是 gyroid：`dot(cos(p), sin(p.zxy)) + 1`。`map(p)` 同时评估两套 gyroid，一套在原点，一套在 z 方向平移 `PI`，选择较小距离并把全局 material id `m` 设为 1 或 2。这样场景有两类交错的 gyroid 壳层。

`raymarch` 迭代最多 150 步，命中阈值 `abs(d)<.001`。`getNormal` 使用 tetrahedral 差分，`getAO` 沿法线采样 4 次做简易 AO。`trace` 支持 2 次 bounce：每次 raymarch 命中后计算 fog、法线、光照、材质色、AO，然后将射线按法线反射并用 fresnel 更新 throughput。

法线在基础差分上加了一项 `pow(abs(cos(p*64)),16)*.1`，制造细密 bump。光照包括主光方向、`sin(sn*2)` 派生的彩色项、另一方向的 diffuse、specular 和材质斑点 `freck=dot(cos(p*23),vec3(1))`。材质 id 1 偏蓝紫，id 2 偏棕橙，并用 freck 做点状明暗。

相机沿 z 方向随时间前进，默认会旋转视线并用 `lookAt` 朝向时间变化的目标；按鼠标时可手动旋转。最后做 vignette 和 gamma。

## 重写简介

一个双 gyroid 周期曲面 raymarch shader。它在原点和 z+PI 两套 gyroid 中取最近层作为材质 id，叠加高频 normal bump、AO、彩色光照、一次反射和 fresnel，形成紫橙色管状空间。

## 可复用技巧

- 两个相位错开的 gyroid 可用同一公式加偏移实现双材质结构。
- 全局 material id 可在 `map` 中随最近距离更新，供命中后着色。
- 高频 `cos(p*freq)` 加到法线上，是廉价颗粒 bump。
- 少量反射 bounce 能显著增加周期曲面空间感。

## 局限

- `map` 通过全局变量记录材质，差分法线时会多次改写，复杂扩展要谨慎。
- gyroid 距离不是严格 SDF，raymarch 步进依赖参数保守。
- 场景主要靠材质和相机运动变化，几何拓扑固定。

## 二次复查记录

tm gyroid 2 应放在“周期隐式曲面 / gyroid 空间 / 少量反射增强深度”的分支。它的核心公式 `dot(cos(p), sin(p.zxy)) + 1` 不是严格 signed distance，却能稳定产生类似极小曲面的连续通道。学习者应把它当作“可 raymarch 的周期场”而不是精确几何 primitive。

最值得学的是双相位结构：`map` 同时评估原点 gyroid 和 `p - vec3(0,0,PI)` 的 gyroid，通过最近距离选择材质 id。这样只用同一个公式就得到两套交错壳层，后续着色可以一套偏蓝紫、一套偏棕橙。高频 `pow(abs(cos(p*64)),16)` 被加到法线上，制造颗粒 bump；`freck=dot(cos(p*23),vec3(1))` 再提供斑点材质。

`trace` 只做 2 次 bounce，但对这类周期管道非常有效。第一次命中提供主要材质和 AO，第二次反射把周围通道颜色带回表面，再用 Fresnel/throughput 控制强度。教学上可以用它说明：周期空间不一定需要复杂几何，公式、材质相位和少量反射就能制造“深处还有结构”的感觉。

## 后续复查重点

- 教学书中可作为 gyroid/TPMS 入门样本，和 Menger/Kleinian 这类折叠分形区分。
- 可补“gyroid 标量场不是严格 SDF”的说明，提示步长需要保守。
- 前端源码入口优先指向 `gyroid`、`map` 和 `trace`。

## 质量审计记录

审计结论：这是一个 gyroid/TPMS 风格周期隐式曲面案例，源码没有明确统一许可证。它适合放在“周期场可 raymarch 化”的章节，强调 gyroid 标量场不是严格 SDF。

教学拆解应先讲单个 gyroid 标量场，再讲 `map` 同时评估原相位和 z+PI 相位，并用最近距离写全局 material id。随后讲材质：高频 cos bump、freck 斑点、蓝紫/棕橙双材质和两次 bounce 反射共同增强空间深度。

质量边界：全局材质 id 在法线差分时会被多次改写，扩展时要谨慎；步进依赖保守参数。手册中应把它与 Menger/Kleinian 折叠分形区分。
