# The Typist

```yaml
id: sd3czM
name: The Typist
author: Xor
source_url: https://www.shadertoy.com/view/sd3czM
local_folder: assets/love-top-1000/000146-sd3czM-The_Typist
thumbnail: assets/love-top-1000/000146-sd3czM-The_Typist/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_typist_bokeh_font_texture
draft_source: curation/generated/shaders/sd3czM-The_Typist.md
```

## 视觉判断

缩略图是黑底上大量失焦的彩色字母、数字和符号，像近距离看发光屏幕上的打字字符。字符有明显色散、LCD 子像素条纹和散景模糊。

视觉重点是字体纹理采样、随机字符、景深式多重采样和屏幕色彩错位。它适合归入“字体纹理”“数字雨/字符视觉”“后处理散景”参考。

## 代码理解

实际效果在单 Image pass 中完成。Common 里保留了旧版两 pass 写法，但当前主要代码是一个紧凑的一页版本。输入 0 是字体纹理，输入 1 是蓝噪声/随机纹理。

Image pass 用宏 `T` 采样字体纹理。主循环从 `i=1.` 开始，以 `i += 1./i` 递增，形成约两百多次采样；每次用旋转矩阵更新 bokeh 偏移 `b`，相当于围绕像素做一圈近似随机的散景采样。坐标经过透视、旋转、滚动和随机字符偏移后，从 font texture 中取字符形状。

色彩部分同时做 chromatic aberration 和 LCD 子像素调制：RGB 通道采样位置略有偏移，并叠加 `sin` 条纹，最后用幂次和 gamma 压出高亮彩色字符。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Common | common | `common.glsl` | archived older implementation notes | - |
| Image | image | `image.glsl` | 0:texture font atlas; 1:texture blue/noise texture | 0:4dfGRr |

## 重写简介

一个紧凑的字符散景 shader。它用字体纹理和噪声纹理随机化字符，在单个 Image pass 中做大量旋转采样、色散和 LCD 条纹调制，生成失焦发光屏幕上的打字字符效果。

## 可复用技巧

- 字体纹理可以当作符号 atlas，通过随机偏移选择字符格。
- 多次旋转偏移采样能在单 pass 中模拟 bokeh/景深模糊。
- RGB 通道微偏移和 LCD 正弦条纹能快速营造屏幕近摄质感。
- 极简代码可作为 shader golf 参考，但知识库应额外补结构化解释。

## 局限

- 依赖字体纹理和噪声纹理，本地资源缺失时视觉会直接失效。
- 代码高度压缩，变量语义不直观，不适合作为初学者直接改造的版本。
- 源码中未看到明确授权；字体/噪声资源也要单独确认复用范围。

## 后续复查重点

- 在前端查看器里确认字体 atlas 和噪声纹理路径都能正确加载。
- 拆出“随机字符选择”“散景采样”“LCD 色散”三个可学习片段。
- 记录 Common 中旧版两 pass 写法是否还有文档价值。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/sd3czM-The_Typist.md`
- Local folder: `assets/love-top-1000/000146-sd3czM-The_Typist`
- Thumbnail: `assets/love-top-1000/000146-sd3czM-The_Typist/thumbnail.jpg`
