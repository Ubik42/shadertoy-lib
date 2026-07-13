# Rain Screen

```yaml
id: 4ljXDy
name: Rain Screen
author: jt
source_url: https://www.shadertoy.com/view/4ljXDy
local_folder: assets/love-top-1000/000144-4ljXDy-Rain_Screen
thumbnail: assets/love-top-1000/000144-4ljXDy-Rain_Screen/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。

## 视觉理解

Rain Screen 是一个单 pass 雨窗折射效果：背景照片被密集水滴法线扰动，形成像隔着湿玻璃看城市/街景的碎裂折射；水滴沿竖直方向随时间缓慢滑动。

原始标签包括：distortion, particles。

原始描述线索：First try to let water-drops slide down the window.

它不是海面或流体模拟，而是 procedural droplet normal + background texture distortion。适合作为低成本“雨天玻璃 / wet screen / refraction filter”参考。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是单 image pass 的程序化雨滴法线折射，复杂度为 low。

主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。

- GLSL 行数：109
- GLSL 字节数：3095
- 主要函数名：`blob_noise`, `blob_noise_normal`, `blob_noises`, `blob_noises_normal`, `drop`, `grid_noise`, `hash`, `mainImage`

- bufferReads: 0
- textureSamples: 3
- loops: 4
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/8de3a3924cb95bd0e95a443fff0326c869f9d4979cd1d5b6e94e2a01f5be53e9.jpg | 0:4dfGRr |

核心链路：

- `grid_noise` 把空间分格，遍历当前格和 8 个邻格，用 hash 生成每个格内随时间摆动的圆形 droplet center，再返回当前点到最近 droplet 的距离。
- `blob_noise` 把距离转换成余弦凸起，`blob_noises` 叠加 3 个不同下落速度/尺度的 droplet layer。
- `blob_noises_normal` 通过中心差分估计高度场法线，输出 `n.xy` 作为折射偏移。
- `mainImage` 用 `25.0 * p * aspect` 控制雨滴密度，然后采样 `texture(iChannel0, p + 0.05 * n.xy)`，即背景图被雨滴法线扭曲。
- 文件末尾保留了一个被注释掉的“10000 个粒子 droplet”慢版本，说明当前实现是用噪声场近似大量水滴，而不是逐滴模拟。

### 教学拆解建议

- 前端源码入口应标出 `grid_noise`、`blob_noises_normal`、最终 `texture(iChannel0, p + 0.05*n.xy)`。
- 可作为“rainy glass filter”组件的简化参考。
- 如果后续做本地实验，可替换 `iChannel0` 为任意网页/照片截图验证通用性。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。

学习说明：

Rain Screen 可作为“背景纹理折射类雨窗”的最小实现。复刻时只需要一张背景图、droplet height function 和法线差分；无需 buffer、物理水流或真实粒子系统。

学习要点：
- `grid_noise` 在 3x3 邻格中查找最近 droplet center，是雨滴分布的低成本核心。
- `blob_noise` 把距离转成圆滑高度凸起，负责把离散水滴中心变成可差分的玻璃高度场。
- 高度场中心差分得到法线，再偏移背景 UV，是雨窗折射最直接的做法。
- 多层不同速度的 blob noise 能模拟大小水滴叠加和下滑感。

练习方向：
- 先实现 `grid_noise`：在当前格和 8 个邻格里用 hash 生成 droplet center，分别显示 cell id、随机中心点和最近水滴距离；这一步要确认水滴不会在格子边界断裂。
- 用 `blob_noise` 把距离场转成圆滑高度凸起，单独输出高度曲线和阈值 mask；调半径、边缘 smoothstep 和峰值高度，观察水滴从硬圆点变成玻璃凸起的过程。
- 叠加 3 层不同尺度和下落速度的水滴高度场：大滴数量少、位移慢，小滴数量多、扰动细。建议分别开关每一层，记录它们对折射丰富度和噪声感的贡献。
- 通过中心差分从高度场得到 `n.xy` 法线偏移，先显示法线，再采样 `texture(iChannel0, p + 0.05*n.xy)`；确认这个雨窗效果只依赖背景图和水滴高度场，没有真实透明材质求交。
- 做一次偏移强度扫描：0、0.01、0.05、0.1 四档对比。偏移过低像贴图，过高会让背景撕裂；雨窗 shader 的可信度主要靠法线幅度和背景细节共同决定。
- 与注释中的“10000 个粒子”思路对照，写清本例用程序噪声近似大量雨滴，缺少真实合并、拖尾、表面张力和水滴质量守恒；它是滤镜，不是流体模拟。
- 扩展时按顺序加入 streak、背景 blur、玻璃反射和小高光。每一项都做可开关版本，避免把雨窗效果混成不可调的单层滤镜。
- 最后整理成“背景纹理 + 高度场 + 法线差分 + UV 折射”的最小模板，适合在任意已有画面上叠雨窗，但视觉信息量高度依赖输入背景。
- 增加 droplet-grid inspector。显示当前 cell、8 个邻格、hash 生成的水滴中心、最近距离和随时间下滑的中心位置。
- 做 height-to-refraction 面板。分别展示 blob height、高度叠层、中心差分法线、`n.xy` 偏移量、背景 UV 和折射后采样结果。
- 建多层雨滴对照。单独开关大滴、中滴、小滴、不同比例下落速度、偏移强度和背景图，说明折射效果高度依赖背景细节。
- 做滤镜边界说明。对照程序水滴噪声场、显式粒子方案、真实合并拖尾、玻璃反射、背景 blur 和高光扩展路线。
- 前端展示建议：提供 droplet-cell/hash viewer、height/normal/refraction split、offset-strength sweep、background replacement test、extension toggles 和“雨窗折射滤镜非真实水滴流体模拟”提示。

## 其他信息

### 可复用技巧

- 用邻格 hash 生成 droplet center，比显式维护大量水滴粒子便宜很多。
- `blob_noise` 把距离转为圆滑高度凸起，适合做湿玻璃上的局部水滴。
- 多层不同尺度和下落速度的 blob noise 能模拟大小水滴叠加和下滑感。
- 高度场中心差分得到法线后偏移背景 UV，是雨窗折射最直接的做法。
- 单 pass 纹理折射适合做前端背景滤镜或 post effect 原型。

### 局限

- 依赖外部背景 texture；没有背景图时只剩折射采样逻辑，视觉信息会很弱。
- 水滴没有真实合并、拖尾和表面张力，只是噪声高度场近似。
- 只有折射，没有玻璃反射、焦散或景深；要做高级雨窗还需增加 streak、blur 和高光。

### 二次复查记录

这条是雨窗/湿玻璃效果的最小可学版本。它没有模拟真实水滴粒子，而是把水滴看作高度场：`grid_noise` 在邻近 3x3 格中用 hash 生成随时间摆动的 droplet center，返回当前点到最近水滴的距离；`blob_noise` 把距离转为圆滑凸起；`blob_noises` 叠加多层不同尺度/速度的水滴。最终 `blob_noises_normal` 用中心差分把高度场转换成法线。

`mainImage` 的核心就一行思路：用 `n.xy` 偏移背景纹理坐标，采样 `texture(iChannel0, p + 0.05*n.xy)`。所以它不是水体渲染，而是背景折射滤镜。源码后半段还保留了被注释的显式粒子 droplet 方案，刚好说明作者选择了更便宜的噪声场近似，避免维护大量水滴状态。

教学手册里可以把它作为“折射类屏幕滤镜”的入门模板：先做高度函数，再差分法线，最后偏移背景。要做更高级雨窗，可以在这个基础上加竖向拖尾、合并流痕、玻璃反射、背景 blur 和高光。局限是外部背景纹理决定视觉内容，水滴没有真实表面张力或合并行为；但作为前端网页/照片的 rainy glass filter 原型非常实用。

### 质量审计记录

审计结论：这是单 pass 雨窗/湿玻璃折射滤镜案例，源码没有明确统一许可证且依赖背景纹理。它应放在 material.reflection-refraction-fresnel 与 postprocess 的交叉位置，重点是高度场法线扰动背景 UV。

教学拆解应按最小滤镜流程讲：`grid_noise` 在邻近格中用 hash 生成 droplet center，`blob_noise` 把距离转为圆滑高度凸起，`blob_noises` 叠加多层不同尺度/下落速度的水滴，`blob_noises_normal` 用中心差分得到法线，最后 `texture(iChannel0, p + 0.05*n.xy)` 完成背景折射。

质量边界：没有真实水滴合并、拖尾、表面张力、玻璃反射或景深；外部背景图决定视觉信息量。手册中应把它作为 rainy glass filter 的入门模板，再向 streak/blur/highlight 扩展。
