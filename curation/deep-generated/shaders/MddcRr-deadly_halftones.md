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
draft_source: curation/generated/shaders/MddcRr-deadly_halftones.md
```

## 视觉判断

这是一个三段式风格化后处理案例：Buffer A 渲染 SDF 骷髅，Buffer B 转成 halftone 网点，Image pass 再叠加 musicstream 驱动的 glitch、RGB split、颗粒和暗角。它应作为“SDF 主体 -> halftone -> audio glitch”的链路学习，不是单纯几何或抽象纹理。

原始标签包括：3d, sound, postprocessing, sdf, skull, multipass。

原始描述线索：Testing multipass to make a halftone/glitch post processing effect over the skull sdf rendering (note the sound interaction on the glitch). To see the skull without the halftones simply change from buffer B to A in the image buffer.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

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

## 重写简介

deadly_halftones 是一个以程序几何为核心的三维 shader。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、fractal iteration / folding。它还会采样 musicstream 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用 hash/noise/fbm 叠加出自然纹理、形变和细节。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000134-MddcRr-deadly_halftones/thumbnail.jpg
- preview support limited by musicstream input

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MddcRr-deadly_halftones.md`
- Local folder: `assets/love-top-1000/000134-MddcRr-deadly_halftones`
- Thumbnail: `assets/love-top-1000/000134-MddcRr-deadly_halftones/thumbnail.jpg`

## 质量审计记录

审计结论：这是 SDF 骷髅、halftone 网点后处理和 musicstream 驱动 glitch 的三段式案例，源码没有明确统一许可证。它应放在 composition.style-illustration / halftone postprocess 节点，并与 systems.audio-interaction 交叉引用。

教学拆解应按 pass 链路讲：Buffer A 用 `sdSkull/map/castRay/calcNormal/render` 生成基础 SDF 骷髅；Buffer B 的 `make_dot/get_tex` 根据亮度控制网点半径，转成印刷 halftone 风格；Image pass 从 musicstream FFT 读取低/中频能量，用音频强度改变 RGB 采样偏移，叠加 glitch、RGB split、grain、vignette 和 scan/cell line。音频不是 metadata，而是最终动态的控制信号。

质量边界：没有 musicstream 时最终 glitch 强度不完整；骷髅是场景主体，halftone pass 才是可迁移的设计工具。手册中应把它拆成“SDF 主体 -> halftone -> audio glitch”三张图。
