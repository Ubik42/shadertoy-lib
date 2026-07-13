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
```

## 简介

一个紧凑的字符散景 shader。它用字体纹理和噪声纹理随机化字符，在单个 Image pass 中做大量旋转采样、色散和 LCD 条纹调制，生成失焦发光屏幕上的打字字符效果。

## 视觉理解

缩略图是黑底上大量失焦的彩色字母、数字和符号，像近距离看发光屏幕上的打字字符。字符有明显色散、LCD 子像素条纹和散景模糊。

视觉重点是字体纹理采样、随机字符、景深式多重采样和屏幕色彩错位。它适合归入“字体纹理”“数字雨/字符视觉”“后处理散景”参考。

## 代码理解与教学拆解

### 当前代码阅读

实际效果在单 Image pass 中完成。Common 里保留了旧版两 pass 写法，但当前主要代码是一个紧凑的一页版本。输入 0 是字体纹理，输入 1 是蓝噪声/随机纹理。

Image pass 用宏 `T` 采样字体纹理。主循环从 `i=1.` 开始，以 `i += 1./i` 递增，形成约两百多次采样；每次用旋转矩阵更新 bokeh 偏移 `b`，相当于围绕像素做一圈近似随机的散景采样。坐标经过透视、旋转、滚动和随机字符偏移后，从 font texture 中取字符形状。

色彩部分同时做 chromatic aberration 和 LCD 子像素调制：RGB 通道采样位置略有偏移，并叠加 `sin` 条纹，最后用幂次和 gamma 压出高亮彩色字符。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Common | common | `common.glsl` | archived older implementation notes | - |
| Image | image | `image.glsl` | 0:texture font atlas; 1:texture blue/noise texture | 0:4dfGRr |

### 教学拆解建议

- 在前端查看器里确认字体 atlas 和噪声纹理路径都能正确加载。
- 拆出“随机字符选择”“散景采样”“LCD 色散”三个可学习片段。
- 记录 Common 中旧版两 pass 写法是否还有文档价值。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。

学习说明：

一个紧凑的字符散景 shader。它用字体纹理和噪声纹理随机化字符，在单个 Image pass 中做大量旋转采样、色散和 LCD 条纹调制，生成失焦发光屏幕上的打字字符效果。

学习要点：
- 这条是 font atlas + 散景采样 + LCD 色差的字符视觉案例，不是通用文字排版系统。
- 字体纹理被当作符号 atlas，坐标偏移和 blue/noise 随机决定当前采样字符。
- `for(float i=1.; i<16.; i+=1./i)` 产生大量旋转偏移采样，在单 Image pass 中近似 defocus/bokeh。
- 每次散景采样后重新读取字符 atlas，因此模糊结果像失焦发光字符，而不是普通图像 blur。
- RGB 采样错位、正弦子像素条纹和 gamma 调色共同形成近摄屏幕/LCD 观感。

练习方向：
- 准备一个字体 atlas，先实现固定字符格采样，再加入 blue/noise texture 或 hash 随机字符偏移，确认字符选择和屏幕坐标滚动是两件独立的事。字符 atlas 决定符号形状，噪声或 hash 决定当前格子选哪个字符；滚动坐标只负责画面运动，不应和字符随机逻辑混在一起。
- 将旋转散景采样数从少到多增加，单独输出采样偏移点分布，观察字符从清晰、轻微重影到失焦发光团的变化。这个 shader 的 bokeh 感来自大量旋转偏移采样，不是简单高斯模糊。采样点分布越密，字符越像发光屏幕上的失焦符号。
- 对比普通 blur 字符图像和“每次偏移后重采 atlas”的散景结果，记录后者为什么更像失焦符号光点而不是被涂抹的文字。普通 blur 是把已经生成的字符图像扩散；重采 atlas 则让每个散景采样仍保留字符结构，因此更像镜头里不同焦平面的发光字。
- 加入 RGB 通道错位、LCD 子像素正弦条纹和 gamma/brightness 调色，做近距离屏幕质感，并保留无色散版本作为对照。RGB 错位提供色差，子像素条纹提供显示器纹理，gamma 和亮度决定发光屏幕是否有过曝边缘。
- 检查字体/噪声纹理缺失时的退化路径，给前端资源依赖写清提示；同时整理一版结构化变量名，避免直接学习压缩代码的命名风格。这个条目适合作为 font atlas + bokeh + LCD aberration 案例，不是通用文字排版系统。
- 增加 atlas inspector。显示当前 UV 所在字符格、随机偏移后的字符索引、字体纹理采样结果和蓝噪声值，避免把随机字符逻辑误认为文本排版。
- 做散景采样轨迹图。把 `i += 1./i` 产生的采样序列、旋转偏移半径和累计亮度画成点云，解释为什么采样越后期越密、失焦越稳定。
- 建屏幕近摄材质分层。清晰字符、散景累积、RGB 色差、LCD 条纹、gamma/overbright 五层逐项开关，形成可学习的后处理拆解。
- 做资源错误提示。字体 atlas 缺失、噪声纹理缺失、采样 wrap 错误三种情况分别给样张，方便前端资源面板定位问题。
- 前端展示建议：提供 atlas cell viewer、bokeh sample cloud、LCD/chromatic toggles、resource dependency badges 和 codegolf readable rewrite 链接。

## 其他信息

### 可复用技巧

- 字体纹理可以当作符号 atlas，通过随机偏移选择字符格。
- 多次旋转偏移采样能在单 pass 中模拟 bokeh/景深模糊。
- RGB 通道微偏移和 LCD 正弦条纹能快速营造屏幕近摄质感。
- 极简代码可作为 shader golf 参考，但知识库应额外补结构化解释。

### 局限

- 依赖字体纹理和噪声纹理，本地资源缺失时视觉会直接失效。
- 代码高度压缩，变量语义不直观，不适合作为初学者直接改造的版本。
- 源码中未看到明确授权；字体/噪声资源也要单独确认复用范围。

### 二次复查记录

这条属于“字体 atlas + 屏幕空间散景”的紧凑 shader。它不是在 3D 场景里摆字符，而是把字符贴图当成被采样的亮点图案：`iChannel0` 是 font texture，`iChannel1` 是 blue noise，坐标经过旋转、透视感偏移和滚动后落到 atlas 上，再用 blue noise 决定字符随机性。Common 里还保留了分 pass 写法说明，Image 版则把核心逻辑压进单 pass，便于观察作者如何压缩表达。

最值得讲的是采样循环 `for(float i=1.; i<16.; i+=1./i)`。这个步进会产生大约 256 次采样量，用越来越密的偏移模拟 bokeh/defocus 的累积；每次采样并非简单 blur，而是在偏移后重新取字符 atlas，于是画面像一层层失焦的发光字符。`sin(p*=16e2)` 与 `sin(p.x+vec4(0,2,4,6))` 叠出 LCD 子像素色彩，最后再做 gamma/brightness 调整，让文字亮点更像屏幕/镜头里的发光物。

教学价值在于它把“文字”当作纹理采样语言，而不是排版系统。学习者可以从这条理解：字体 atlas、随机蓝噪、透视滚动、色差/LCD 和高采样散景组合起来，可以快速得到“字符雨、打字机、屏幕失焦”的视觉。但它对外部资源依赖明显，如果 font 或 blue noise 没有正确拉取，本地效果会严重退化；同时它偏 codegolf 风格，变量压缩较重，适合先看结构化解释再读源码。

### 质量审计记录

审计结论：这是 font atlas、blue/noise texture、旋转散景采样和 LCD 色差组合的字符视觉案例，源码没有明确统一许可证且缺完整 render_sample。它应作为“文字不是排版系统，而是可采样图案”的 shader 学习样本。

教学拆解应分三块：随机字符选择由字体 atlas 坐标偏移和 noise 控制；`for(float i=1.; i<16.; i+=1./i)` 形成大量旋转偏移采样，制造 defocus/bokeh；RGB 采样偏移、`sin` 子像素条纹和 gamma 调色提供近摄发光屏幕观感。Common 中旧版两 pass 可作为历史结构补充。

质量边界：字体和噪声纹理缺失会直接破坏效果；代码偏 codegolf，不适合初学者直接改。前端索引应标记为 font texture / bokeh / LCD aberration，而不是普通字符雨。
