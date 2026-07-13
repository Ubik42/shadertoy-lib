# deadly_halftones

```yaml
id: MddcRr
name: deadly_halftones
author: duvengar
source_url: https://www.shadertoy.com/view/MddcRr
local_folder: assets/love-top-1000/000134-MddcRr-deadly_halftones
thumbnail: assets/love-top-1000/000134-MddcRr-deadly_halftones/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

deadly_halftones 是一个“SDF 主体 -> halftone 后处理 -> audio glitch”的三段式风格化案例。Buffer A 用 SDF/raymarch 渲染骷髅，Buffer B 根据亮度生成印刷网点，Image pass 再读取 musicstream FFT 控制 glitch、RGB split、颗粒、暗角和扫描线。它适合放在风格化后处理与音频交互的交叉章节中学习。

## 视觉理解

这是一个三段式风格化后处理案例：Buffer A 渲染 SDF 骷髅，Buffer B 转成 halftone 网点，Image pass 再叠加 musicstream 驱动的 glitch、RGB split、颗粒和暗角。它应作为“SDF 主体 -> halftone -> audio glitch”的链路学习，不是单纯几何或抽象纹理。

原始标签包括：3d, sound, postprocessing, sdf, skull, multipass。

原始描述线索：Testing multipass to make a halftone/glitch post processing effect over the skull sdf rendering (note the sound interaction on the glitch). To see the skull without the halftones simply change from buffer B to A in the image buffer.

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：500
- GLSL 字节数：15129
- 主要函数名：`calcNormal`, `castRay`, `get_tex`, `hash`, `hash2`, `mainImage`, `make_dot`, `map`, `noise`, `rem`, `render`, `sdBox`, `sdSkull`, `sdSphere`, `setCamera`, `smax`, `smin`

- bufferReads: 2
- textureSamples: 4
- loops: 1
- noiseMentions: 15
- raymarchMentions: 3
- sdfMentions: 61
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer01.png<br>1:musicstream https://soundcloud.com/alex-jedi/space-effect-5 | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、音频、鼠标、键盘与交互控制。难度 5，定位：参考样本。

学习说明：

deadly_halftones 是一个“SDF 主体 -> halftone 后处理 -> audio glitch”的三段式风格化案例。Buffer A 用 SDF/raymarch 渲染骷髅，Buffer B 根据亮度生成印刷网点，Image pass 再读取 musicstream FFT 控制 glitch、RGB split、颗粒、暗角和扫描线。它适合放在风格化后处理与音频交互的交叉章节中学习。

学习要点：
- Buffer A 的 SDF 骷髅是主体源画面，Buffer B 的 halftone 才是可迁移的风格化层。
- Halftone pass 应根据亮度控制网点半径，而不是简单 RGB 阈值化。
- Image pass 从 musicstream FFT 读取低/中频能量，驱动 glitch、RGB split、grain 和扫描线。
- 三段式链路应拆开调试：原始骷髅、网点图、音频故障合成。

练习方向：
- 第一阶段只看 Buffer A 主体。调试 `sdSkull()`、`map()`、`castRay()`、`calcNormal()`、法线、阴影和基础骷髅明暗，先得到稳定源画面。
- 第二阶段实现 halftone pass。Buffer B 读取 Buffer A 亮度，用 `make_dot()` / `get_tex()` 控制网点半径，比较亮度驱动网点、普通阈值化和固定半径网点的差异。
- 第三阶段保持 pass 对照。Image pass 增加开关，分别观察无网点骷髅、纯 halftone、音频 glitch 前、最终合成四个阶段。这样能分清主体、风格化层和故障层。
- 第四阶段接 musicstream FFT。读取低频/中频 `amp`，用它驱动 RGB 采样偏移、glitch 强度、颗粒密度、扫描线扰动和采样 offset。无音频时用固定/合成频谱做 fallback，并标明动态不完整。
- 第五阶段补平面设计质感。叠加 vignette、scan/cell line、grain、颜色错位、脏旧屏幕和海报调色，每层单独开关，整理“SDF 主体 -> 网点海报 -> 音频故障合成”的三段式流程。
- 第六阶段写可迁移边界。骷髅是场景主体，halftone pass 才是通用设计工具；音频不是 metadata，而是最终 glitch 的控制信号。源码许可未明，复用前需回查。
- 增加 pass chain inspector。固定同一时间点并排展示 Buffer A 原始骷髅、Buffer B halftone、Image audio glitch、最终调色，帮助学习者看到风格不是在一个函数里完成的。
- 做 halftone 网点参数面板。调 dot 网格尺寸、亮度到半径映射、旋转角、抗锯齿宽度和黑白/彩色模式，区分印刷网点与普通阈值化。
- 建 audio FFT fallback。显示 musicstream 低频/中频能量、采样 texel、合成频谱 fallback 和最终 glitch offset，让本地无音频时也能讲清动态控制来源。
- 做 SDF 主体简化版。用基础球/盒先走一遍 halftone/glitch 后处理，再切回骷髅，说明可迁移的是后处理链路而不是骷髅几何。
- 前端展示建议：提供 Buffer A/B/Image 标签、halftone 参数、audio meter、glitch layer toggles、fallback 开关和源码许可待查提示。

## 其他信息

### 可复用技巧

- 把主体渲染、网点化和 glitch 分成三个 pass，能清楚控制每层风格强度。
- Halftone pass 应读取亮度并控制点半径，而不是直接对 RGB 做普通阈值。
- 音频 FFT 适合驱动 glitch 强度、RGB 偏移和颗粒，而不是强行改变 SDF 主体。
- 保留可切换的原始主体 buffer，便于比较“无网点”和“网点后处理”的差异。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

这是一个“三段式”后处理案例：Buffer A 生成 SDF 骷髅，Buffer B 把画面转成 halftone 网点，Image pass 再叠加音乐驱动的 glitch、RGB split、颗粒和暗角。它确实依赖 `musicstream`，没有音频时最终的动态强度会明显不完整。

源码关键路径：

- Buffer A 的 `sdSkull()` 用球体、盒体、smooth min/max、噪声形变和牙齿结构拼出骷髅 SDF。
- `map()`、`castRay()`、`calcNormal()`、`render()`、`setCamera()` 组成基本 raymarch 渲染路径。
- Buffer B 的 `make_dot()` / `get_tex()` 按屏幕网格计算 halftone dot，依据亮度控制圆点半径，形成印刷网点风格。
- Image pass 的 `amp` 从 musicstream FFT 纹理读取低频/中频能量，例如 `texelFetch(iChannel1, ivec2(20,0),0).x` 和 `ivec2(400,0)`。
- 音频强度会改变采样偏移 `off`，再分别采样 Buffer B 的 RGB 通道，得到音乐响应的颜色错位和 glitch。
- 末端还叠加 `hash2` grain、vignette、scan/cell line，让画面更像脏旧屏幕或海报印刷。

可学习点：

- 很适合拆成教学链路：SDF 主体 -> halftone 后处理 -> audio glitch 合成。
- 音频输入不是装饰性 metadata，而是 Image pass 的关键控制信号；本地预览要补足 musicstream 才能正确观察动态。
- halftone pass 可单独复用到其他 shader，尤其适合把写实/体积画面转成平面设计风。

### 质量审计记录

审计结论：这是 SDF 骷髅、halftone 网点后处理和 musicstream 驱动 glitch 的三段式案例，源码没有明确统一许可证。它应放在 composition.style-illustration / halftone postprocess 节点，并与 systems.audio-interaction 交叉引用。

教学拆解应按 pass 链路讲：Buffer A 用 `sdSkull/map/castRay/calcNormal/render` 生成基础 SDF 骷髅；Buffer B 的 `make_dot/get_tex` 根据亮度控制网点半径，转成印刷 halftone 风格；Image pass 从 musicstream FFT 读取低/中频能量，用音频强度改变 RGB 采样偏移，叠加 glitch、RGB split、grain、vignette 和 scan/cell line。音频不是 metadata，而是最终动态的控制信号。

质量边界：没有 musicstream 时最终 glitch 强度不完整；骷髅是场景主体，halftone pass 才是可迁移的设计工具。手册中应把它拆成“SDF 主体 -> halftone -> audio glitch”三张图。
