# Raymarched reaction-diffusion

```yaml
id: MstXWS
name: Raymarched reaction-diffusion
author: emh
source_url: https://www.shadertoy.com/view/MstXWS
local_folder: assets/love-top-1000/000144-MstXWS-Raymarched_reaction-diffusion
thumbnail: assets/love-top-1000/000144-MstXWS-Raymarched_reaction-diffusion/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Raymarched reaction-diffusion 可作为“2D 模拟纹理驱动 3D SDF”的清晰模板。复刻时可以先只做 buffer 的 `x/y` 两通道反馈，确认反应扩散图案能稳定演化，再把它映射到球、地形或角色表面做位移。

## 视觉理解

Raymarched reaction-diffusion 是一个把 2D 反应扩散纹理包到 3D 球体上的 shader：球面被黄色、绿色、红色的细胞状斑块覆盖，表面有凹凸位移、软阴影和淡蓝天空背景。

原始标签包括：procedural, raymarch。

原始描述线索：Ray-marched sphere with reaction diffusion as displacement. Based on https://www.shadertoy.com/view/XsG3z1, original at https://www.shadertoy.com/view/4dcGW2 . Mouse to rotate ball.

它的亮点是“反馈纹理先长出图案，再作为 SDF 位移和材质色相使用”。因此知识库中应归为 reaction-diffusion feedback + raymarched displaced sphere，而不是单纯 raymarch 球或后处理滤镜。

## 代码理解与教学拆解

### 当前代码阅读

代码结构是 self-feedback reaction-diffusion buffer + image raymarch，复杂度为 medium。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：343
- GLSL 字节数：11869
- 主要函数名：`blur`, `calcAO`, `calcNormal`, `castRay`, `hash`, `hash33`, `hsv2rgb`, `mainImage`, `map`, `noise`, `render`, `rotationMatrix`, `sdSphere`, `setCamera`, `softshadow`, `tx`

- bufferReads: 0
- textureSamples: 2
- loops: 3
- noiseMentions: 22
- raymarchMentions: 2
- sdfMentions: 9
- lightingMentions: 0
- derivativeMentions: 4

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `Buf A` 的 `x` 通道保存当前 reaction-diffusion 值，`y` 通道保存 `x` 的 3x3 加权 blur；前几帧用 `hash33` 噪声初始化。
- 每帧先计算 `avgReactDiff = blur(uv)`，再从上一帧 `y` 通道取邻域差分近似 Laplacian / gradient，把 `uv` 沿梯度偏移一点。
- `newReactDiff` 由上一帧 `x`、随机衰减项和 `dot(texture(...).xy, vec2(1,-1))*0.145` 更新，形成会持续长出斑纹的反馈纹理。
- `Image` pass 把 sphere normal 转成经纬 UV，采样 `iChannel0.y` 作为 `y`，用 `0.4 + 0.1*y` 改变球半径，得到真正参与 raymarch 的凹凸位移。
- `castRay` 最多 50 步，命中后用 `calcNormal`、`calcAO`、`softshadow` 和 hue mapping `hsv2rgb(vec3(iTime/10 + y, 1, 1))` 形成彩色凸起表面。

### 教学拆解建议

- 可抽一个“feedback texture -> SDF displacement”的示例页。
- 本地预览时应等待 buffer 预热，再保存代表性截图。
- 前端源码入口应同时展示 `buffer_a.glsl` 和 `image.glsl`，否则看不出 2D 纹理到 3D 球面的转换。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

Raymarched reaction-diffusion 可作为“2D 模拟纹理驱动 3D SDF”的清晰模板。复刻时可以先只做 buffer 的 `x/y` 两通道反馈，确认反应扩散图案能稳定演化，再把它映射到球、地形或角色表面做位移。

学习要点：
- 这篇的主线是 feedback texture -> SDF displacement：二维反应扩散先在 Buffer A 中演化，再被 Image pass 映射到 3D 球体。
- Buffer A 用 `x` 通道存当前 RD 值、`y` 通道存加权 blur，下一帧用二者差异和扰动继续生成细胞纹理。
- Image pass 把球面 normal 转成经纬 UV，采样 `iChannel0.y` 改变球半径，使 RD 图案成为真实参与 raymarch 的凹凸位移。
- 同一个反馈值还驱动 hue、法线差分、AO 和 soft shadow，因此模拟通道同时影响几何和材质。
- 它不是严格 Gray-Scott 模型，重点在二维反馈纹理如何进入三维 SDF 表面；经纬 UV 接缝和极点压缩需要额外注意。

练习方向：
- 第一阶段只做 Buffer A。用 `x` 通道存当前 RD 值，`y` 通道存 blur 值，等待预热数帧后再判断细胞图案是否稳定演化。
- 第二阶段输出反馈调试图。分别显示 RD 值、blur 值、`x-y` 差值、随机扰动和衰减项，理解反馈项来源，并记录邻域采样对纹理生长速度的影响。
- 第三阶段检查初始化与预热。对比随机初始化、中心点扰动、固定图案初始化三种方式，并保存第 1、8、32、128 帧的演化状态。
- 第四阶段映射到球面。Image pass 中把球面 normal 转经纬 UV，采样 `iChannel0.y` 驱动球半径，单独显示接缝和极点区域来检查映射畸变。
- 第五阶段比较贴图与位移。对比纯 2D RD、只贴色不位移的球、RD 位移后的真实 SDF 球面，明确“贴图花纹”和“几何凹凸”带来的光照差异。
- 第六阶段复用同一模拟通道。让反馈值分别驱动颜色、半径、法线差分、AO、roughness 或 emission，观察一个模拟通道如何同时影响几何和材质。
- 第七阶段做反馈稳定性表。调整 blur 半径、反馈强度、扰动、衰减和预热帧数，记录图案静止、爆炸、全黑、全白和稳定细胞纹之间的阈值区间。
- 第八阶段迁移到其它表面。把球换成平面地形、有机墙面或简单角色头部，比较 UV 接缝、尺度拉伸和位移幅度；同一 RD 图案在不同参数化表面上的问题完全不同。
- 第九阶段写迁移边界。注明它是视觉化简的 reaction-diffusion，不是完整 Gray-Scott 教学；迁移到地形、角色皮肤或有机墙面时重点测试接缝、尺度和预热时间。

### 学习拆解与前端展示补充

- 推荐学习定位：这是“2D feedback 纹理进入 3D SDF”的核心样本，应放在纯 2D 反应扩散之后、程序行星/有机表面之前。
- 前端分区建议：上半区显示 Buffer A 的 RD 值、blur、差值和预热帧；下半区显示球面 UV、位移半径、法线、AO/阴影和最终材质。
- 关键对照：只贴色球、RD 位移球、位移加法线阴影三种模式应并排展示，帮助用户理解同一个反馈通道如何从颜色变成几何。
- 学习边界：它不是严谨 Gray-Scott 化学模型，重点在纹理反馈如何驱动 SDF displacement；经纬 UV 接缝和极点压缩要显式标记。
- 前端展示建议：做成“feedback texture -> SDF displacement 教学页”，提供预热帧控制、球面接缝显示和位移强度滑条。

## 其他信息

### 可复用技巧

- 用一个 buffer 同时存“原始值”和“模糊值”，下一帧就能低成本取近似扩散项。
- 反应扩散纹理不只可以做颜色，也可以作为 SDF 半径、法线或粗糙度的驱动源。
- 球面 UV 映射让二维反馈纹理快速变成 3D 生物/行星表面，但要注意极点和接缝。
- 固定相机加鼠标旋转模型，适合做材质实验的展示模式。

### 局限

- Buffer 需要预热数帧，第一帧噪声状态不能代表最终图案。
- 这里的 reaction-diffusion 是视觉化简公式，不是完整 Gray-Scott 参数系统；如果要教学严谨模型，需要另开条目。
- 经纬 UV 会带来球体接缝和极点压缩，近距离镜头可能暴露纹理畸变。
- no external media dependency detected

### 二次复查记录

这篇适合放在“feedback texture -> SDF displacement”的章节。它直接建立了一个重要学习桥梁：反馈模拟不只能作为屏幕纹理或后处理图案，也可以成为 3D 几何的形体参数。二维 reaction-diffusion buffer 先长出细胞纹理，再被 Image pass 映射到球体表面，参与 raymarch 距离场和材质色相。

Buffer A 和 `Reaction Diffusion - 2 Pass` 结构同源：`x` 通道保存当前值，`y` 通道保存加权 blur，前几帧用 hash 噪声初始化，之后通过模糊场梯度、噪声扰动、衰减和 `x-y` 差值反馈生成图案。因此本篇的模拟本身不是新算法，真正的新意在 Image pass 如何消费这张反馈纹理。

`map(pos)` 先把世界点移动到球体局部坐标，再根据鼠标和时间旋转模型。随后对归一化球面点做经纬 UV：`atan(p.z,p.x)` 得到横向坐标，`asin(p.y)` 得到纵向坐标。采样 `iChannel0.y` 后，用 `0.4 + 0.1*y` 改变球半径，再返回 `sdSphere(sphereO/ss, radius)*ss`。也就是说，RD 图案不是简单贴在球上，而是把细胞斑块变成凸起和凹陷。

渲染端保留标准 SDF 配套：`castRay()` 做 sphere tracing，`calcNormal()` 通过距离差分读取位移后的真实法线，`calcAO()` 和 `softshadow()` 给凸起斑块增加遮蔽，`hsv2rgb(vec3(iTime/10 + y, 1, 1))` 根据同一个反馈值变化颜色。这个设计很适合教学“一个模拟通道同时驱动 displacement、normal、color”。

手册中可把它和纯 2D RD、程序行星、皮肤/生物材质放在一起讲。它的局限也很具体：经纬 UV 有接缝和极点压缩，buffer 需要预热，图案不是严格化学模型。但作为“把二维反馈变成三维有机表面”的模板，它非常清晰。

### 质量审计记录

审计结论：这是 feedback reaction-diffusion 纹理驱动 3D SDF 位移和材质色相的案例，源码没有明确统一许可证。它应放在“2D 模拟纹理如何进入 3D 几何”的关键节点。

教学拆解应分 pass：Buffer A 用 `x` 存当前 RD 值、`y` 存 blur 值，初始化噪声后通过模糊梯度、衰减和 `x-y` 反馈生成细胞图案；Image pass 把球面 normal 转成经纬 UV，采样 `iChannel0.y` 改变球半径，并用同一反馈值驱动颜色。`castRay/calcNormal/AO/softshadow` 再把位移后的球体作为真实 SDF 表面渲染。

质量边界：RD 公式是视觉化简，不是严谨 Gray-Scott；球面经纬 UV 有接缝和极点压缩，buffer 需要预热。手册中应与纯 2D RD、程序行星和有机皮肤材质互相链接。
