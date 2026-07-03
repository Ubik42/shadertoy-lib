# 80's raymarching

```yaml
id: lsVSRt
name: 80's raymarching
author: villedieumorgan
source_url: https://www.shadertoy.com/view/lsVSRt
local_folder: assets/love-top-1000/000116-lsVSRt-80_s_raymarching
thumbnail: assets/love-top-1000/000116-lsVSRt-80_s_raymarching/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_80s_raymarch_music_limited
draft_source: curation/generated/shaders/lsVSRt-80_s_raymarching.md
```

## 视觉判断

这是一个 80 年代 synthwave 风格的 raymarch 场景：蓝紫色网格地面向远处延伸，地平线有粉色太阳和山脊轮廓，画面叠加旧屏幕扫描线、RGB shift 和噪声。缩略图非常明确，适合作为“复古未来主义/80s grid/synthwave sunset”的视觉参考。

它有 music 输入，但源码里音乐纹理只被非常轻量地采样进天空颜色，并不是强音频驱动作品。知识库中应标记为“含 music 输入，音频影响有限”，避免误判成典型音频反应 shader。

原始标签：raymarching, 80s, eighties。

## 代码理解

结构是 Buffer A + Image。Buffer A 是主场景 raymarch，Image 是旧屏幕后处理。Buffer A 输入 ch2 是 mp3 music，ch0/ch1 是纹理；Image 只采样 Buffer A。

Buffer A 定义了 `Scene()`、`MR()`、`Shade()` 等典型 SDF/raymarch 路径。场景主体是带 displacement 的平面和 skydome：`sdPlane()` 通过 `displace()` 让地面/山脊产生起伏，`MR()` 最多 96 步前进，命中后根据 id 选择 sky 或 floor shading。地面用 `mod(hit.position.xy, GRID_SIZE)` 生成网格线，远处用 distance fog 混入粉色雾。太阳通过 ray direction 与 `SUN_DIRECTION` 的 dot 做 smoothstep。

相机默认自动倾斜，也支持鼠标拖拽旋转。`orig.x += iTime*SPEED` 让镜头沿网格高速前进。后段 particles 逻辑按角度和半径生成向前飞的亮点，增强 80s 飞行感。

Image pass 用 `rgbShift()` 分别偏移 r/g/b 通道，再叠加 `oldScreenLines` 和随机噪声，最后整体放大亮度。这个 pass 是画面复古感的关键。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 2: music `a6a1...da1.mp3`<br>1: texture `85a6...05c.png`<br>0: texture `ad56...c57.png` | 0: `4dXGR8` |

## 重写简介

80's raymarching 是一个 synthwave 网格地面和粉色落日的 raymarch 场景。Buffer A 用 SDF 平面、网格线、山脊 displacement、雾和粒子生成主画面，Image pass 再加 RGB shift、扫描线和噪声。它含 music 输入，但音频只轻微影响天空采样，主要价值是 80s 复古视觉和后处理组合。

## 可复用技巧

- 网格地面可以直接由世界坐标 `mod()` 和 `fwidth()` 抗锯齿生成。
- 粉色太阳、雾和蓝紫网格是 synthwave 场景的核心配色结构。
- 主场景和 CRT/旧屏幕后处理拆成两 pass，方便替换风格。
- 鼠标相机和自动模式并存，既能展示也能交互观察。
- 对音频输入要读源码确认采样位置，不能只看 pass 类型判断反应强度。

## 局限

- 音乐输入不是主要驱动源，不能作为强音乐可视化样本。
- 地面和山体几何较简化，主要靠配色、雾和后处理成立。
- Dither 宏默认未启用，色彩位深模拟只保留为可选代码。
- 如果关闭 Image pass 的 RGB shift/scanline，风格识别度会明显下降。

## 后续复查重点

- 可加入“synthwave/80s/CRT 后处理”查询回归。
- 本地预览需确认 music texture 不缺失，但即使音频 fallback，视觉主体也应可看。
- 二次深读可把 Buffer A 的主场景和 Image 的 old screen pass 分开讲。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsVSRt-80_s_raymarching.md`
- Local folder: `assets/love-top-1000/000116-lsVSRt-80_s_raymarching`
- Thumbnail: `assets/love-top-1000/000116-lsVSRt-80_s_raymarching/thumbnail.jpg`
