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
```

## 简介

一个多 pass 后处理链条示例。它把 SDF 场景渲染、深度写出、景深采样、径向模糊和色差分成独立 pass，适合学习“把空间场景结果变成电影感画面”的基本管线。

## 视觉理解

画面是暗色宇宙/黑色地平面上的发光晶体或雕塑结构，中心有粉橙色高亮，周围有青蓝/紫色反射和径向拖影。整体更像多 pass 后处理实验：SDF 场景、景深、径向模糊、色差和暗角叠在一起。

原始标签包括：dofvisual。原始描述提到作者在一台机器上能编译，另一台 MacBook/Brave 上是黑屏，说明它本身也带有兼容性问题线索。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 用本地 renderer 分别保存 Buffer A、Buffer B、Buffer D，确认黑屏问题是否与深度/NaN/除零有关。
- 在知识库中标注 `multipass`, `dof`, `radial blur`, `chromatic aberration`。
- 如果以后支持调参，可以把焦平面、aperture、radial blur scale 暴露到前端。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

一个多 pass 后处理链条示例。它把 SDF 场景渲染、深度写出、景深采样、径向模糊和色差分成独立 pass，适合学习“把空间场景结果变成电影感画面”的基本管线。

学习要点：
- 主渲染 pass 可以把深度塞进 alpha/w 通道，供后续景深 pass 使用。
- golden-angle taps 是景深/散焦采样的实用分布，样本少时也不容易形成明显方向纹。
- 径向 blur 和 chromatic aberration 放在景深后面，会强化中心发光主体和边缘速度感。
- 兼容性不稳定的 shader 应记录 pass 依赖和深度通道假设，方便以后排查黑屏。

练习方向：
- 先把主渲染 pass 的颜色和深度拆开显示，确认 alpha/w 通道里存的深度范围、无命中值和近远裁剪含义；后续 DOF 全靠这个通道驱动，深度解释错了会导致整条后期链失真。
- 给 Buffer A 做三个调试输出：原始颜色、深度灰度、反射/近场辉光贡献。这样可以判断电影感来自场景本身、深度后期还是额外 glow，而不是只看最终合成图。
- 实现一版 golden-angle DOF 采样，逐步调样本数、aperture、焦平面和最大模糊半径；记录样本少时的噪点、边缘 halo、前后景串色和性能变化。
- 把 CoC 或模糊半径单独输出成热力图，检查哪些区域被认为离焦；这一步能快速发现焦平面参数反了、深度非线性未处理、背景无深度被错误模糊等问题。
- 在 DOF 后加入径向 blur，再单独加入 chromatic aberration；分别输出只有径向 blur、只有色差、两者叠加，观察它们如何强化中心主体和边缘速度感。
- 故意破坏深度通道、焦距参数、反射步进上限和曝光值，记录黑屏、NaN、过曝、彩边爆炸这些不稳定 shader 的排查路径；这条案例适合训练多 pass debug，而不只是欣赏画面。
- 把同一个场景分别输出为无后期、只有 DOF、DOF+径向 blur、DOF+径向 blur+色差四张图，训练“最终画面归因”：每一层到底增加了空间感、动势还是摄影缺陷。
- 最后在笔记里写清它是 cinematic multipass 后处理链：SDF 场景负责内容，深度通道负责景深，径向模糊和色差负责镜头感。DOF 是单层深度近似，边缘 halo 和遮挡错误是预期局限。

## 其他信息

### 可复用技巧

- 主渲染 pass 可以把深度塞进 alpha/w 通道，供后续景深 pass 使用。
- golden-angle taps 是景深/散焦采样的实用分布，样本少时也不容易形成明显方向纹。
- 径向 blur 和 chromatic aberration 放在景深后面，会强化中心发光主体和边缘速度感。
- 兼容性不稳定的 shader 应记录 pass 依赖和深度通道假设，方便以后排查黑屏。

### 局限

- Buffer A 中全局累积变量和反射步进较手调，跨 GPU/浏览器可能更容易触发未初始化或精度问题。
- 景深使用单层深度近似，遮挡边缘会有常见 halo/bleeding。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### 二次复查记录

这条应放在“空间渲染结果如何进入电影化后处理链”的章节。Buffer A 是主场景：`GetDist` 组合地面、octahedron、box、sphere、capsule 和噪声位移，`RayMarch` 输出颜色和深度，`traceRef` 做短反射补光，并用全局累积量记录近场辉光。关键是 alpha/w 通道写入距离，后面 pass 都围绕这个深度工作。

Buffer B 是景深层：`getCoC` 使用类似 GPU Gems 的 circle of confusion 公式，焦平面随时间变化，32 个 golden-angle taps 根据采样点自身 CoC 加权。Buffer D 再对 Buffer B 做 20 步径向 blur，并对 RGB 采样坐标做轻微偏移形成 chromatic aberration。Image pass 只是输出 Buffer D，这让整条管线结构非常清楚。

教学手册里要强调它的优缺点：优点是 pass 职责明确，主渲染、深度、DOF、径向模糊和色差可以分开调试；缺点是 Buffer A 手调全局累积和反射步进较多，原描述也提示跨机器黑屏，说明兼容性和 NaN/精度风险要记录。它适合作为多 pass 后处理链，而不是单个可复用材质。

### 质量审计记录

审计结论：这是 SDF 主渲染、深度写出、景深、径向模糊和色差串联的多 pass 后处理案例，源码没有明确统一许可证。它应放在 material.postprocess-color / cinematic multipass 节点，而不是单一 SDF 材质或宇宙题材分类。

教学拆解应按 pass 职责讲：Buffer A 负责 SDF 场景、反射补光、近场辉光，并把距离写入 alpha/w；Buffer B 用 CoC 和 golden-angle taps 做景深，关键输入就是 Buffer A 的深度；Buffer D 在 DOF 结果上做径向 blur 和 RGB 偏移色差；Image pass 只负责输出。这个结构适合讲“主渲染 pass 如何把深度交给电影化后处理链”。

质量边界：原描述已有跨机器黑屏线索，Buffer A 中全局累积、反射步进和精度风险需要记录；DOF 是单层深度近似，遮挡边缘会出现 halo。手册中应配 Buffer A/B/D 对比图，而不是只展示最终效果。
