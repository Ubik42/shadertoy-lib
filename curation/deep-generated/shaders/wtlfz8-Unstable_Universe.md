# Unstable Universe

```yaml
id: wtlfz8
name: Unstable Universe
author: julianlumia
source_url: https://www.shadertoy.com/view/wtlfz8
local_folder: assets/love-top-1000/000140-wtlfz8-Unstable_Universe
thumbnail: assets/love-top-1000/000140-wtlfz8-Unstable_Universe/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_unstable_universe_multipass_dof
draft_source: curation/generated/shaders/wtlfz8-Unstable_Universe.md
```

## 视觉判断

画面是暗色宇宙/黑色地平面上的发光晶体或雕塑结构，中心有粉橙色高亮，周围有青蓝/紫色反射和径向拖影。整体更像多 pass 后处理实验：SDF 场景、景深、径向模糊、色差和暗角叠在一起。

原始标签包括：dofvisual。原始描述提到作者在一台机器上能编译，另一台 MacBook/Brave 上是黑屏，说明它本身也带有兼容性问题线索。

## 代码理解

这是四 pass 管线：Buffer A 生成主场景和深度，Buffer B 做 depth of field，Buffer D 做径向模糊/色差，Image 负责显示 Buffer D。

Buffer A 是 SDF/raymarch 主场景。`GetDist()` 组合地面、旋转 octahedron、box、sphere、capsule/噪声位移等距离体，并用全局累积量 `g2/g3/g4/g8` 记录近场辉光。`RayMarch()` 最多 64 步，`traceRef()` 额外做反射方向上的短步进，并把 `marchCount` 用作反射/高光强度参考。命中后计算 tetrahedral normal、随机半球 AO、shadow 和从发光球位置来的光照，最后把颜色和距离 `t` 一起写到 `fragColor`，alpha/w 通道被后续当作 depth。

Buffer B 读取 Buffer A，按 GPU Gems 23 的 Circle of Confusion 公式 `getCoC()` 计算景深模糊半径，使用 32 个 golden-angle taps 采样周围像素，并按被采样像素的 CoC 加权。焦平面随 `sin(iTime)+4.4` 缓慢变化。

Buffer D 读取 Buffer B，做 20 步径向 blur，并对 RGB 使用轻微偏移制造 chromatic aberration。末尾有增亮、smoothstep、pow 和 vignette。Image pass 只输出 Buffer D。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer `/media/previz/buffer03.png` | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:XsXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer `/media/previz/buffer01.png` | 0:XdfGR8 |

## 重写简介

一个多 pass 后处理链条示例。它把 SDF 场景渲染、深度写出、景深采样、径向模糊和色差分成独立 pass，适合学习“把空间场景结果变成电影感画面”的基本管线。

## 可复用技巧

- 主渲染 pass 可以把深度塞进 alpha/w 通道，供后续景深 pass 使用。
- golden-angle taps 是景深/散焦采样的实用分布，样本少时也不容易形成明显方向纹。
- 径向 blur 和 chromatic aberration 放在景深后面，会强化中心发光主体和边缘速度感。
- 兼容性不稳定的 shader 应记录 pass 依赖和深度通道假设，方便以后排查黑屏。

## 局限

- Buffer A 中全局累积变量和反射步进较手调，跨 GPU/浏览器可能更容易触发未初始化或精度问题。
- 景深使用单层深度近似，遮挡边缘会有常见 halo/bleeding。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

## 后续复查重点

- 用本地 renderer 分别保存 Buffer A、Buffer B、Buffer D，确认黑屏问题是否与深度/NaN/除零有关。
- 在知识库中标注 `multipass`, `dof`, `radial blur`, `chromatic aberration`。
- 如果以后支持调参，可以把焦平面、aperture、radial blur scale 暴露到前端。

## 二次复查记录

这条应放在“空间渲染结果如何进入电影化后处理链”的章节。Buffer A 是主场景：`GetDist` 组合地面、octahedron、box、sphere、capsule 和噪声位移，`RayMarch` 输出颜色和深度，`traceRef` 做短反射补光，并用全局累积量记录近场辉光。关键是 alpha/w 通道写入距离，后面 pass 都围绕这个深度工作。

Buffer B 是景深层：`getCoC` 使用类似 GPU Gems 的 circle of confusion 公式，焦平面随时间变化，32 个 golden-angle taps 根据采样点自身 CoC 加权。Buffer D 再对 Buffer B 做 20 步径向 blur，并对 RGB 采样坐标做轻微偏移形成 chromatic aberration。Image pass 只是输出 Buffer D，这让整条管线结构非常清楚。

教学手册里要强调它的优缺点：优点是 pass 职责明确，主渲染、深度、DOF、径向模糊和色差可以分开调试；缺点是 Buffer A 手调全局累积和反射步进较多，原描述也提示跨机器黑屏，说明兼容性和 NaN/精度风险要记录。它适合作为多 pass 后处理链，而不是单个可复用材质。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wtlfz8-Unstable_Universe.md`
- Local folder: `assets/love-top-1000/000140-wtlfz8-Unstable_Universe`
- Thumbnail: `assets/love-top-1000/000140-wtlfz8-Unstable_Universe/thumbnail.jpg`

## 质量审计记录

审计结论：这是 SDF 主渲染、深度写出、景深、径向模糊和色差串联的多 pass 后处理案例，源码没有明确统一许可证。它应放在 material.postprocess-color / cinematic multipass 节点，而不是单一 SDF 材质或宇宙题材分类。

教学拆解应按 pass 职责讲：Buffer A 负责 SDF 场景、反射补光、近场辉光，并把距离写入 alpha/w；Buffer B 用 CoC 和 golden-angle taps 做景深，关键输入就是 Buffer A 的深度；Buffer D 在 DOF 结果上做径向 blur 和 RGB 偏移色差；Image pass 只负责输出。这个结构适合讲“主渲染 pass 如何把深度交给电影化后处理链”。

质量边界：原描述已有跨机器黑屏线索，Buffer A 中全局累积、反射步进和精度风险需要记录；DOF 是单层深度近似，遮挡边缘会出现 halo。手册中应配 Buffer A/B/D 对比图，而不是只展示最终效果。
