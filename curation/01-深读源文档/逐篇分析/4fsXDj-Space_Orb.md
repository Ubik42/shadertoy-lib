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
```

## 简介

一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。

## 视觉理解

画面是风格化行星：黑蓝宇宙背景中有发光蓝色大气边缘，球体表面是类似地球的大陆、海洋和白色云层，但整体偏 2D toon / posterized 风格。

原始标签包括：2d, space, planet, toon, stylized。原始描述提示可点击拖动旋转行星。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的风格化行星 shader。Common 提供 hash/voronoi、value noise、FBM、blur 和 ACES tone mapping。Buffer A 负责生成行星主体：屏幕坐标先被映射到近似 sphere coords `sp`，鼠标拖动时通过偏移 `spm` 改变采样区域。`wn()` 是 domain-warped FBM，分别生成 terrain noise、cloud noise 和 cloud shadow noise。

地表颜色通过阈值和 smoothstep 分层：深海、浅海、陆地、植被等都是根据 posterized terrain 值混合。云层通过 coverage 阈值叠到地表上，并用略微偏移的 `cs` 做云影。球外使用 Voronoi 生成星点，球边缘叠加蓝色 atmosphere / outer glow，另一侧用距离场做阴影和高光。Image pass 读取 Buffer A，按性能等级叠加两层 blur 做 glow，加入 vignette、色彩强化、ACES tone mapping，并用 `iChannel1` 纹理添加细噪声。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A<br>1:texture `/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png` | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

### 教学拆解建议

- 做 terrain/cloud/cloud shadow 三层拆分图。
- 与 Protoplanet 对照：一个是 crater height sphere，一个是 toon 2D orb。
- 前端交互说明中标注可拖拽改变采样/视角。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。

学习要点：
- 对行星贴图做 posterize/floor，可以快速得到 toon 地貌。
- 云层和云影用同一噪声的偏移采样，能低成本制造厚度感。
- 2D sphere coordinate mapping 足以做风格化行星，不必完整 3D raymarch。
- 后处理 blur + atmosphere mask 是塑造太空发光边缘的关键。

练习方向：
- 用屏幕空间圆形 mask 和球面坐标映射生成可拖动的行星采样区域，先输出经纬线、mask 和鼠标偏移调试图。这个行星不是完整 3D 球体，而是在圆盘内近似恢复球面采样坐标；先看经纬线能确认映射是否稳定。
- 对地貌高度做 posterize/floor，生成 toon 风格陆海分块，而不是追求真实地形数据。风格化行星需要清晰色块和层次，过于连续的噪声会削弱插画感。
- 用同一组 domain-warped fBM 生成云层和云影，只改变偏移、阈值和透明度，观察低成本厚度感。云和云影来自相关噪声，能保持空间关系；偏移后会像云层投在地表上，而不是两张无关图案。
- 在 Image pass 中叠 atmosphere mask、blur glow、ACES 和暗角，并逐项关闭后处理对比边缘发光变化。行星太空感很大程度来自边缘大气、外发光和 tone mapping，Buffer A 只是生成表层图案。
- 与完整 3D 行星 raymarch 或带 crater height 的行星对照，标明本例是 2D orb 近似。它适合 UI、插画、头像和轻量太空背景，不适合近距离绕飞或真实地貌模拟。
- 前端交互说明中写清鼠标旋转本质是采样偏移，不是完整球面姿态控制；噪声纹理只是风格细节。分类应归为 stylized screen-space planet pipeline。
- 增加球面坐标调试。显示圆盘 mask、近似球面坐标 `sp`、鼠标偏移后的采样坐标、经纬线和背面阴影，让学习者确认“拖动行星”其实是在移动纹理采样空间。
- 做 terrain posterize 阈值表。列出深海、浅海、陆地、植被、雪/高亮的 terrain 范围、smoothstep 宽度和最终颜色，说明 toon 地貌靠离散分层而非真实地形。
- 做云层与云影联动实验。固定 terrain，只改变 cloud coverage、cloud shadow offset、透明度和模糊半径，观察云影如何制造低成本厚度感。
- 做后处理贡献矩阵。分别关闭 blur glow、atmosphere、vignette、ACES、细噪声和星点，记录哪一层负责太空感、哪一层负责插画感、哪一层只做镜头包装。
- 前端学习页建议提供 Buffer A 表层分解和 Image pass 后处理分解两个面板，用户拖动鼠标时同步显示采样偏移、云影偏移和边缘 glow mask。
- 增加 screen-space sphere inspector。显示圆盘 mask、近似球面坐标 `sp`、鼠标拖拽偏移 `spm`、经纬线、背面阴影和边缘 atmosphere mask。
- 做 terrain/cloud posterize 面板。列出 terrain 噪声、posterize 阈值、深海/浅海/陆地/植被颜色、cloud coverage、cloud shadow offset 和最终表层合成。
- 建 Buffer A / Image pass 对照。分别展示行星表层、星点、外发光、blur glow、vignette、ACES、细噪声和最终输出，避免把后处理误认为表面纹理。
- 做交互边界提示。拖拽时显示采样偏移、不是完整 3D 姿态；与 crater height sphere、真实 3D 行星 raymarch 和 cubemap 星球做对照。
- 前端展示建议：提供 sphere-coordinate viewer、terrain-posterize table、cloud-shadow linkage panel、BufferA/Image split preview、drag-sampling debugger 和“2D 插画式行星非完整 3D 星球模拟”提示。

## 其他信息

### 可复用技巧

- 对行星贴图做 posterize/floor，可以快速得到 toon 地貌。
- 云层和云影用同一噪声的偏移采样，能低成本制造厚度感。
- 2D sphere coordinate mapping 足以做风格化行星，不必完整 3D raymarch。
- 后处理 blur + atmosphere mask 是塑造太空发光边缘的关键。

### 局限

- 行星几何是屏幕空间近似，不能真实改变轮廓或支持复杂相机。
- 鼠标旋转本质是采样偏移，不是完整球面姿态控制。
- 噪声纹理只作为细节后处理，不提供真实星图或地貌数据。

### 二次复查记录

这条适合放在“2D 球面映射 + toon 行星后处理”的章节。Buffer A 是主体生成 pass：屏幕 uv 先通过 `sp = uv/(sqrt(1.3-dduv)+.85)` 近似映射到球面采样坐标，鼠标拖动时改变 `spm` 的采样偏移。它不是完整三维球体旋转，而是用屏幕空间球面坐标制造可拖动的风格化行星。

地貌和云层来自 `wn()`，也就是 domain-warped FBM。terrain、cloud、cloud shadow 三组噪声分别用不同尺度和偏移采样，再通过 `floor`/阈值做 posterized 分层：深海、浅海、陆地、植被、白云和云影都像海报色块一样叠上去。球外的 Voronoi 星点、边缘 atmosphere、outer glow 和阴影高光一起建立太空球体读法。

Image pass 是这条完成度的另一半。它读取 Buffer A 后叠两层 `blur()`，把蓝色边缘和亮部扩成 glow，再加 vignette、ACES tone mapping 和 `iChannel1` 细噪声。教学时应和 `Protoplanet` 对照：`Protoplanet` 是高度场 crater 影响法线的球体材质，这条是 2D/toon compositing + 后处理发光，更适合作 UI/插画式行星生成。

### 质量审计记录

审计结论：这是 2D sphere-coordinate toon planet 与后处理 glow 的案例，应放在 natural.space-planet-nebula / stylized screen-space planet 节点。它不做真实 3D raymarch，而是在 Buffer A 中用屏幕空间球面坐标和 domain-warped FBM 合成行星表层，再由 Image pass 完成发光与调色。

教学拆解应分两 pass：Buffer A 把屏幕 uv 近似映射到球面采样坐标，鼠标拖拽改变采样偏移；`wn()` 生成 terrain、cloud、cloud shadow 三组噪声，并通过 posterize/阈值分出深海、浅海、陆地、植被、云层和云影；球外 Voronoi 星点、边缘 atmosphere、outer glow 和阴影高光建立太空读法。Image pass 再叠 blur glow、vignette、ACES 和细噪声。

质量边界：拖拽是采样偏移，不是完整球体姿态；地貌和云层是风格化合成。手册中应把它和解析行星、crater/protoplanet 类条目对照，明确这是 UI/插画式 planet pipeline。
