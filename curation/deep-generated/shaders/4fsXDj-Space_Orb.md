# Space Orb

```yaml
id: 4fsXDj
name: Space Orb
author: cmzw
source_url: https://www.shadertoy.com/view/4fsXDj
local_folder: assets/love-top-1000/000128-4fsXDj-Space_Orb
thumbnail: assets/love-top-1000/000128-4fsXDj-Space_Orb/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_stylized_space_orb
draft_source: curation/generated/shaders/4fsXDj-Space_Orb.md
```

## 视觉判断

画面是风格化行星：黑蓝宇宙背景中有发光蓝色大气边缘，球体表面是类似地球的大陆、海洋和白色云层，但整体偏 2D toon / posterized 风格。

原始标签包括：2d, space, planet, toon, stylized。原始描述提示可点击拖动旋转行星。

## 代码理解

这是 Common + Buffer A + Image 的风格化行星 shader。Common 提供 hash/voronoi、value noise、FBM、blur 和 ACES tone mapping。Buffer A 负责生成行星主体：屏幕坐标先被映射到近似 sphere coords `sp`，鼠标拖动时通过偏移 `spm` 改变采样区域。`wn()` 是 domain-warped FBM，分别生成 terrain noise、cloud noise 和 cloud shadow noise。

地表颜色通过阈值和 smoothstep 分层：深海、浅海、陆地、植被等都是根据 posterized terrain 值混合。云层通过 coverage 阈值叠到地表上，并用略微偏移的 `cs` 做云影。球外使用 Voronoi 生成星点，球边缘叠加蓝色 atmosphere / outer glow，另一侧用距离场做阴影和高光。Image pass 读取 Buffer A，按性能等级叠加两层 blur 做 glow，加入 vignette、色彩强化、ACES tone mapping，并用 `iChannel1` 纹理添加细噪声。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A<br>1:texture `/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

## 重写简介

一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。

## 可复用技巧

- 对行星贴图做 posterize/floor，可以快速得到 toon 地貌。
- 云层和云影用同一噪声的偏移采样，能低成本制造厚度感。
- 2D sphere coordinate mapping 足以做风格化行星，不必完整 3D raymarch。
- 后处理 blur + atmosphere mask 是塑造太空发光边缘的关键。

## 局限

- 行星几何是屏幕空间近似，不能真实改变轮廓或支持复杂相机。
- 鼠标旋转本质是采样偏移，不是完整球面姿态控制。
- 噪声纹理只作为细节后处理，不提供真实星图或地貌数据。

## 后续复查重点

- 做 terrain/cloud/cloud shadow 三层拆分图。
- 与 Protoplanet 对照：一个是 crater height sphere，一个是 toon 2D orb。
- 前端交互说明中标注可拖拽改变采样/视角。

## 二次复查记录

这条适合放在“2D 球面映射 + toon 行星后处理”的章节。Buffer A 是主体生成 pass：屏幕 uv 先通过 `sp = uv/(sqrt(1.3-dduv)+.85)` 近似映射到球面采样坐标，鼠标拖动时改变 `spm` 的采样偏移。它不是完整三维球体旋转，而是用屏幕空间球面坐标制造可拖动的风格化行星。

地貌和云层来自 `wn()`，也就是 domain-warped FBM。terrain、cloud、cloud shadow 三组噪声分别用不同尺度和偏移采样，再通过 `floor`/阈值做 posterized 分层：深海、浅海、陆地、植被、白云和云影都像海报色块一样叠上去。球外的 Voronoi 星点、边缘 atmosphere、outer glow 和阴影高光一起建立太空球体读法。

Image pass 是这条完成度的另一半。它读取 Buffer A 后叠两层 `blur()`，把蓝色边缘和亮部扩成 glow，再加 vignette、ACES tone mapping 和 `iChannel1` 细噪声。教学时应和 `Protoplanet` 对照：`Protoplanet` 是高度场 crater 影响法线的球体材质，这条是 2D/toon compositing + 后处理发光，更适合作 UI/插画式行星生成。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4fsXDj-Space_Orb.md`
- Local folder: `assets/love-top-1000/000128-4fsXDj-Space_Orb`
- Thumbnail: `assets/love-top-1000/000128-4fsXDj-Space_Orb/thumbnail.jpg`

## 质量审计记录

审计结论：这是 2D sphere-coordinate toon planet 与后处理 glow 的案例，应放在 natural.space-planet-nebula / stylized screen-space planet 节点。它不做真实 3D raymarch，而是在 Buffer A 中用屏幕空间球面坐标和 domain-warped FBM 合成行星表层，再由 Image pass 完成发光与调色。

教学拆解应分两 pass：Buffer A 把屏幕 uv 近似映射到球面采样坐标，鼠标拖拽改变采样偏移；`wn()` 生成 terrain、cloud、cloud shadow 三组噪声，并通过 posterize/阈值分出深海、浅海、陆地、植被、云层和云影；球外 Voronoi 星点、边缘 atmosphere、outer glow 和阴影高光建立太空读法。Image pass 再叠 blur glow、vignette、ACES 和细噪声。

质量边界：拖拽是采样偏移，不是完整球体姿态；地貌和云层是风格化合成。手册中应把它和解析行星、crater/protoplanet 类条目对照，明确这是 UI/插画式 planet pipeline。
