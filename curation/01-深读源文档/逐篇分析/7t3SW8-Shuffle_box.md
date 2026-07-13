# Shuffle box

```yaml
id: 7t3SW8
name: Shuffle box
author: tdhooper
source_url: https://www.shadertoy.com/view/7t3SW8
local_folder: assets/love-top-1000/000178-7t3SW8-Shuffle_box
render_sample: artifacts/render-samples/7t3SW8-Shuffle_box.png
deep_status: reviewed_visual_and_code
```

## 简介

一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。

## 视觉理解

截图是浅灰背景上的透明立方体/盒阵列，盒体边缘有粉紫、青色和黑色的色散/折射分离，背景还有细弱六边形/线框纹理。整体重点不是复杂场景，而是透明盒内部多次折射和光谱分散效果。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张噪声/蓝噪纹理用于抖动波长。`map` 构造一个被正弦扰动的 box SDF，并附带不同 material id：主壳体、内外壁/线结构、背景辅助元素。`march` 最多 800 步，支持 `invertg` 在内外折射时反转距离符号，法线用四面体采样。

主渲染先做一次 `firstHit`，然后外层 `MAX_DISPERSE` 遍历波长，内层 `MAX_BOUNCE` 处理多次反射/折射。每个 wavelength 用 `ior = mix(1.2, 1.8, wavelength)`，并用纹理随机扰动，产生 RGB 分离。命中表面后加 `light`、fresnel、`env`；遇到全反射则用 reflect，否则 refract，并在内外之间切换 `invert`。最后按 `spectrum` 给不同波长上色。

### 教学拆解建议

- 标签建议：玻璃折射、光谱色散、多 bounce、内部界面追踪、SDF 符号反转、全反射。
- 手册中应画出 `first hit -> wavelength loop -> bounce loop -> invert sign -> spectrum accumulate`。
- 需要注明它是视觉近似，不适合作为物理准确的玻璃路径追踪模板。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度。难度 5，定位：进阶样本。

学习说明：

一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。

学习要点：
- 色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。
- 对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追踪内部界面。
- 用噪声纹理抖动 wavelength 能缓和色散采样带状纹。
- 背景线框/hex pattern 对折射材质很重要，能提供可见的扭曲参照。

练习方向：
- 第一阶段搭出三层追踪结构：先做普通 SDF first hit，缓存命中位置、法线和材质信息；外层循环遍历 wavelength；内层循环做多次反射/折射 bounce。先把每个阶段用纯色可视化，确认第一次命中不会被每个波长重复求交浪费掉。
- 第二阶段实现波长到 IOR 与颜色权重的映射。让每个 wavelength 使用不同 `ior`，并通过 `spectrum` 或自定义曲线映射回 RGB；分别测试 3、8、16 个波长样本，观察 RGB 分离、色带、噪声和成本之间的关系。这个练习能说明色散不是简单把边缘染成彩色。
- 第三阶段加入噪声扰动。用噪声纹理或 hash 轻微抖动 wavelength、采样相位或 bounce 权重，比较没有 jitter 时的明显色带和加入 jitter 后的颗粒感。记录噪声强度过大时色散会变脏、透明体边界会丢失的问题。
- 第四阶段专门练习介质内外状态。进入玻璃体后维护 `invert` 或类似标志，通过距离符号反转继续找内部界面；当发生全反射或折射出介质时更新状态。这里要在笔记中写清楚：这是一种 demo 级视觉近似，能帮助理解薄壳/玻璃 raymarch，但不是严格物理实体追踪。
- 第五阶段给透明体准备背景参照。加入 hex pattern、线框、棋盘格或细密文字，观察透明盒在纯色背景、低频背景、高频线框背景下的可读性差异。透明与色散效果很依赖被折射的内容，没有参照物时技术正确也不一定看得出来。
- 第六阶段记录性能边界。把最大步数、多波长数量、bounce 次数做成参数表，比较画质和帧率；最后总结它适合做玻璃色散教学、晶体展示和视觉 demo，不适合作为生产级物理路径追踪玻璃，也不应忽略多 bounce 带来的高成本。
- 增加 wavelength/bounce trace viewer。逐样本显示 wavelength、IOR、spectrum 权重、当前介质状态、反射/折射分支、全反射和累计颜色。
- 做 invert 状态机面板。外部、进入介质、内部界面、全反射、折射出介质五种状态和距离符号翻转过程可视化。
- 建色散采样质量对照。3/8/16/32 个波长、无 jitter、有 jitter 和过强 jitter 并排，观察色带、颗粒和成本。
- 做背景参照物测试。纯色、低频渐变、hex 线框、棋盘格、文字细线五种背景下比较透明体轮廓和折射可读性。
- 前端展示建议：提供 wavelength loop debugger、bounce-state diagram、dispersion-sample slider、background-reference compare、cost budget table 和“demo 级色散近似非物理路径追踪”提示。

## 其他信息

### 可复用技巧

- 色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。
- 对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追踪内部界面。
- 用噪声纹理抖动 wavelength 能缓和色散采样带状纹。
- 背景线框/hex pattern 对折射材质很重要，能提供可见的扭曲参照。

### 局限

- 800 步 marching 加多波长多 bounce 成本高。
- `invert *= -1` 是作者也承认不完全物理正确的视觉取舍。
- SDF 几何和材质 id 交织在一起，扩展成通用玻璃 renderer 需要重构。

### 二次复查记录

这条应放进“透明材质与色散近似”章节。它不是只给表面加 Fresnel 的假玻璃，而是显式写了外层波长循环和内层 bounce 循环。每个 `disperse` 采样得到一个 `wavelength`，再通过 `ior = mix(1.2, 1.8, wavelength)` 让不同波长的折射方向不同，最后用 `spectrum(-wavelength + .25)` 把样本映射回 RGB。

`invertg` 是理解它的关键。SDF marcher 在外部和内部追踪时会把距离符号翻转，进入盒体后能继续找内部界面，遇到全反射或折射后在 `invert` 正负之间切换。这个写法不是严谨的实体 CSG 追踪，但教学上能说明薄壳/玻璃 raymarch 为什么需要“当前在介质外还是介质内”的状态。

画面成立还依赖背景参照物。背景里的线框、hex pattern 和浅灰场景不是装饰，而是给折射提供可读的扭曲对象。没有这些参照，透明盒的轮廓和色散会弱很多。手册中应把它作为“色散效果等于几何、介质状态、背景信息三者共同作用”的例子，而不是孤立讲 `refract` 函数。

### 质量审计记录

审计结论：这篇应归入 SDF glass dispersion / multi-bounce refraction approximation。它的核心不是盒子建模，而是把波长采样、IOR 变化、介质内外状态和背景参照物组合成可读的透明色散。

教学手册中建议重点拆 `firstHit`、`MAX_DISPERSE`、`MAX_BOUNCE` 三层循环。第一个命中缓存减少每个波长重复求交；外层每个 wavelength 用 `mix(1.2,1.8,wavelength)` 得到不同 IOR，并用纹理随机扰动波长；内层 bounce 用 `reflect`、`refract`、全反射检测和 `invert *= -1` 在内外界面之间切换。背景 hex/line pattern 要一起讲，因为透明体需要可折射的参照物才读得出来。

质量边界：源码未见明确许可证，依赖一张噪声纹理。`invert *= -1` 源码注释已说明不是严格物理，只是更有趣；800 步 marcher 叠加多波长多 bounce 成本很高。教学时应明确这是 demo 级色散近似，不是可直接迁移到生产透明材质的物理路径追踪。
