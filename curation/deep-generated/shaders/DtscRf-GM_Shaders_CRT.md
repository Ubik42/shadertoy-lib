# GM Shaders: CRT

```yaml
id: DtscRf
name: GM Shaders: CRT
author: Xor
source_url: https://www.shadertoy.com/view/DtscRf
local_folder: assets/love-top-1000/000128-DtscRf-GM_Shaders_CRT
thumbnail: assets/love-top-1000/000128-DtscRf-GM_Shaders_CRT/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_crt_multipass_tutorial
draft_source: curation/generated/shaders/DtscRf-GM_Shaders_CRT.md
```

## 视觉判断

画面是 CRT 显示器效果教程：底图是彩色发光旋涡/弧线，经过屏幕曲率、RGB 子像素 mask、色差、暗角、横向 pulse 和 bloom 后，呈现近距离拍摄老式屏幕的点阵质感。

原始标签包括：crt, demo, tut。描述只给出 GM Shaders Mini CRT 文章链接。

## 代码理解

这是三段管线：Buffer A 生成原始发光图案，Buffer B 做 CRT 屏幕模拟，Image 做 bloom。Image pass 的 `iChannel0` 读取 Buffer B；它还声明了 Buffer A 输入在 channel 1，但当前 `image.glsl` 实际没有使用。

Buffer A 是 color pass，基于 Cosmic 一类极简循环写法：循环 10 次生成旋转弧线，按距离和角度衰减累加颜色，并 clamp 到 0..1。它只是教程中的源图像，不是 CRT 逻辑本身。

Buffer B 是 CRT pass。它先把 uv 从 -1 到 1 映射，按 `SCREEN_CURVATURE` 做桶形弯曲，再用 `pow(edge.x * edge.y, SCREEN_VIGNETTE)` 做边缘暗角。`MASK_SIZE` 控制像素 cell 尺寸，`subcoord = coord * vec2(3,1)` 把一个 cell 切成 RGB 三个子像素，用 `mod(floor(subcoord.x), 3.0)` 生成红/绿/蓝 mask。色差通过左右偏移采样，绿色通道反向偏移。最后叠加横向 pulsing。

Image pass 是 bloom：以 golden-angle 旋转采样 32 个点，半径 `BLOOM_RADIUS`，按 `1-i/BLOOM_SAMPLES` 衰减，再加回 base sample。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer `/media/previz/buffer01.png`<br>1:buffer `/media/previz/buffer00.png` | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:XsXGR8 |

## 重写简介

一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。

## 可复用技巧

- CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。
- 子像素 mask 可以用 `floor(subcoord.x) mod 3` 生成，不需要贴图。
- 色差可只对 RGB 某些通道做偏移采样，成本低且观感明显。
- Bloom 放在 CRT pass 后，可以让 mask 和色差后的亮部继续扩散。

## 局限

- Buffer A 是演示图案，真实项目里应替换为游戏/视频源。
- Image pass 声明了 Buffer A 输入但不使用，后续可清理或在文档中标注为冗余输入。
- 当前本地源码未见明确开源许可证，知识库中按教程学习条目处理。

## 后续复查重点

- 前端可把它作为后处理专题样本，展示三 pass 中间结果。
- 增加 `crt`, `rgb-mask`, `bloom`, `chromatic-aberration` 检索标签。
- 对比其它 CRT/VCR 条目，区分像素 mask、扫描线和模拟故障三类技术。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DtscRf-GM_Shaders_CRT.md`
- Local folder: `assets/love-top-1000/000128-DtscRf-GM_Shaders_CRT`
- Thumbnail: `assets/love-top-1000/000128-DtscRf-GM_Shaders_CRT/thumbnail.jpg`
