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

## 视觉判断

截图是浅灰背景上的透明立方体/盒阵列，盒体边缘有粉紫、青色和黑色的色散/折射分离，背景还有细弱六边形/线框纹理。整体重点不是复杂场景，而是透明盒内部多次折射和光谱分散效果。

## 代码理解

单 Image pass，输入一张噪声/蓝噪纹理用于抖动波长。`map` 构造一个被正弦扰动的 box SDF，并附带不同 material id：主壳体、内外壁/线结构、背景辅助元素。`march` 最多 800 步，支持 `invertg` 在内外折射时反转距离符号，法线用四面体采样。

主渲染先做一次 `firstHit`，然后外层 `MAX_DISPERSE` 遍历波长，内层 `MAX_BOUNCE` 处理多次反射/折射。每个 wavelength 用 `ior = mix(1.2, 1.8, wavelength)`，并用纹理随机扰动，产生 RGB 分离。命中表面后加 `light`、fresnel、`env`；遇到全反射则用 reflect，否则 refract，并在内外之间切换 `invert`。最后按 `spectrum` 给不同波长上色。

## 重写简介

一个透明盒体色散实验。它用 SDF 生成动态扰动的 box/line 结构，并把渲染写成多波长、多 bounce 的折射循环，通过每个波长不同 IOR、环境光和全反射分支制造出 shuffle box 的玻璃色散效果。

## 可复用技巧

- 色散可以用外层 wavelength loop 近似，每个波长使用不同 IOR 和 spectrum 权重。
- 对薄壳/玻璃体 raymarch 时，进入物体后可通过距离符号反转追踪内部界面。
- 用噪声纹理抖动 wavelength 能缓和色散采样带状纹。
- 背景线框/hex pattern 对折射材质很重要，能提供可见的扭曲参照。

## 局限

- 800 步 marching 加多波长多 bounce 成本高。
- `invert *= -1` 是作者也承认不完全物理正确的视觉取舍。
- SDF 几何和材质 id 交织在一起，扩展成通用玻璃 renderer 需要重构。

## 二次复查记录

这条应放进“透明材质与色散近似”章节。它不是只给表面加 Fresnel 的假玻璃，而是显式写了外层波长循环和内层 bounce 循环。每个 `disperse` 采样得到一个 `wavelength`，再通过 `ior = mix(1.2, 1.8, wavelength)` 让不同波长的折射方向不同，最后用 `spectrum(-wavelength + .25)` 把样本映射回 RGB。

`invertg` 是理解它的关键。SDF marcher 在外部和内部追踪时会把距离符号翻转，进入盒体后能继续找内部界面，遇到全反射或折射后在 `invert` 正负之间切换。这个写法不是严谨的实体 CSG 追踪，但教学上能说明薄壳/玻璃 raymarch 为什么需要“当前在介质外还是介质内”的状态。

画面成立还依赖背景参照物。背景里的线框、hex pattern 和浅灰场景不是装饰，而是给折射提供可读的扭曲对象。没有这些参照，透明盒的轮廓和色散会弱很多。手册中应把它作为“色散效果等于几何、介质状态、背景信息三者共同作用”的例子，而不是孤立讲 `refract` 函数。

## 后续复查重点

- 标签建议：玻璃折射、光谱色散、多 bounce、内部界面追踪、SDF 符号反转、全反射。
- 手册中应画出 `first hit -> wavelength loop -> bounce loop -> invert sign -> spectrum accumulate`。
- 需要注明它是视觉近似，不适合作为物理准确的玻璃路径追踪模板。
