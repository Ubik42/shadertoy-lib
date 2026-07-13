# "Sprite Sheet" Text Rendering

```yaml
id: XtfyRS
name: "Sprite Sheet" Text Rendering
author: knarkowicz
source_url: https://www.shadertoy.com/view/XtfyRS
local_folder: assets/love-top-1000/000114-XtfyRS-_Sprite_Sheet_Text_Rendering
thumbnail: assets/love-top-1000/000114-XtfyRS-_Sprite_Sheet_Text_Rendering/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_encoded_sprite_text_sdf_deep
```

## 简介

一个面向大块文本的编码式 SDF 字体渲染 shader。它把段落文本离线编码成 `uint` 表，每个整数存 4 个 ASCII 字符；运行时根据当前片元所属字符 cell 取出字符编号，再从 16x16 SDF 字体图集中采样一次距离值，用 `smoothstep` 绘制平滑字形。

在学习地图里，它是“shader 端长文本怎么存、怎么取、怎么画”的案例。它牺牲源码可读性，但比逐字符宏调用更适合大段固定文本。

## 视觉理解

缩略图是一整块灰白背景上的长段落文字，内容说明“如何高效渲染大块文本”。字符是清晰的黑色等宽字体，边缘有轻微平滑，不像手写矩形数字，也不是彩色 UI demo。它展示的是大文本块渲染，而不是单个标签或调试数值。

这个 shader 的重点是编码策略：把文本预先编码成一串 `uint`，每个 `uint` 装 4 个字符，每个字符占 1 byte。运行时片元只需要根据当前像素所在的文本 tile 找到对应字符，再从字体图集采样一次 SDF。它牺牲了手写文本的可读性，换来大块文本的运行效率和可扩展性。

它适合放在“长文本编码与 SDF 字体采样”章节。和 `Easy Text in Shaders` 相比，它不追求 GLSL 源码里的人类可读字符串，而追求大量文本的单次采样性能；和 `Numbers` 相比，它依赖字体图集，但支持完整字符集和段落排版。

它依赖 `iChannel0` 的字体图集。原始描述提到编码器在 GitHub 上可用，说明这类方案通常需要离线工具把普通字符串转换成 shader 端整数表。

## 代码理解与教学拆解

### 当前代码阅读

`GlyphSDF` 负责从 16x16 字体图集中取某个 ASCII 字符的距离值：

```glsl
return 2. * (texture(iChannel0,
    p / 16. + fract(vec2(char, 15. - floor(char / 16.)) / 16.)
).w - 127. / 255.);
```

`p` 是当前字符格内的 0..1 坐标；`char` 是 ASCII 编号；`fract(vec2(char, 15-floor(char/16))/16)` 算出字符在图集中的格子偏移。采样 `.w` 通道并减去 `127/255`，说明字体纹理的 alpha 通道存的是 signed distance field 中心值。乘 2 后把距离范围放大，便于后面做边缘 smoothstep。

`Text` 函数先定义字符比例和格子大小：

```glsl
float glyphRatio = 2.0;
vec2 glyphScale = 6. * vec2(1., glyphRatio);
vec2 t = floor(p / glyphScale + 1e-6);
```

`t` 是当前像素落在哪个字符 cell。接下来大量 `v = t.y == ... ? ... : v;` 代码就是编码后的文本数据。每一行根据 `t.y` 选择段落行，再根据 `t.x` 的范围选择某个 `uint`。注释说明每个 `uint` 存 4 个字符，因此这是一个把二维文本表压缩到 shader 代码里的方案。

取字符时使用：

```glsl
float char = float((v >> uint(8. * t.x)) & 255u);
```

概念上这是从选中的 `uint` 里按 byte offset 取出一个 ASCII 编号。更可移植的写法通常会显式使用当前 4 字符块内的局部索引；这个示例来自编码器输出，依赖目标环境对整数移位的行为，移植到不同 GLSL/HLSL 管线时要重新检查。

拿到 `char` 后，代码把当前像素转换到字符 cell 内：

```glsl
vec2 posInCell = (p - t * glyphScale) / glyphScale;
posInCell.x = (posInCell.x - .5) / glyphRatio + .5;
```

因为 glyphRatio 为 2，x 坐标要向中心压缩，避免字符横向过宽。`GlyphSDF(posInCell, char)` 得到距离值后，`smoothstep(-.04, +.04, sdf)` 用来抗锯齿混合背景和文字颜色。空字符 `char == 0` 时不绘制。

主函数只是构造背景和坐标。`p = p * 100. - vec2(-150, -78)` 把屏幕坐标放大并平移到文本块区域；背景用 `smoothstep` 做了一点垂直渐变，文字函数在这个背景上把颜色混到深灰。

### 教学拆解

建议按六步读：

1. 先读 `GlyphSDF`。理解 ASCII 编号到 16x16 字体图集的 UV 映射。
2. 再读 `glyphScale` 和 `t`。文本渲染的第一步是把屏幕划分成字符格。
3. 再读 `uint v` 的选择逻辑。它是离线编码后的文本数据，不是手写排版逻辑。
4. 再读 byte 提取。每个字符占 8 bit，4 个字符打包进一个 `uint`。
5. 再读 `posInCell` 和 `glyphRatio`。它们决定字符在格子里的宽高比例。
6. 最后读 `smoothstep(-.04,+.04,sdf)`。SDF 字体的边缘质量来自距离场阈值混合。

练习时可以先只保留一行 `uint` 数据；再改 `glyphScale` 看字符密度变化；最后换一张字体图集或调整 SDF 阈值，观察字重和边缘平滑度。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿。难度 1，定位：教程样本。

学习说明：

一个面向大块文本的编码式 SDF 字体渲染 shader。它把段落文本离线编码成 `uint` 表，每个整数存 4 个 ASCII 字符；运行时根据当前片元所属字符 cell 取出字符编号，再从 16x16 SDF 字体图集中采样一次距离值，用 `smoothstep` 绘制平滑字形。

在学习地图里，它是“shader 端长文本怎么存、怎么取、怎么画”的案例。它牺牲源码可读性，但比逐字符宏调用更适合大段固定文本。

学习要点：
- 固定大段文本适合离线编码，避免在 shader 里维护冗长字符宏。
- 每个 uint 打包 4 个 ASCII 字符，是 shader 端文本存储的实用折中。
- SDF 字体图集只需一次纹理采样，就能在不同缩放下保持较好边缘。
- 用字符 cell 坐标组织排版，可以让长文本定位和换行更稳定。
- 它适合大段固定文本，不适合频繁手写修改；真正复用时应保留离线编码器。
- 字符 cell、字节解码和字体图集采样是三层独立逻辑，调试时应逐层验证。

练习方向：
- 先只保留一个 `uint`，手动打包 4 个 ASCII 字符，并把解出的字符编号以颜色或数字调试形式显示出来。重点验证 byte 位移、字节顺序和 `& 255u` 的结果，避免后面大段文本出错却无从定位。
- 写一个独立的字符 cell 定位 demo：把屏幕坐标映射到行列号、cell 内 `0..1` 局部坐标和当前字符索引。把 cell 网格线画出来，确认缩放、平移和换行都稳定后再接字体采样。
- 从 16x16 SDF 字体图集采样单个 glyph，分别调节 `smoothstep` 阈值宽度和中心偏移，观察字重、边缘抗锯齿和小字号可读性的变化。这个阶段不要接长文本，只训练“字符图集 -> SDF mask”的链路。
- 扩展到多行 `uint` 文本表，并把离线编码前的原始字符串和 shader 内编码数字放在文档中对照。练习重点不是手写很多数字，而是理解固定大段文本为什么需要配套编码器维护。
- 比较三种 shader 文字方案：源码可读的短文本宏、数字/调试专用字符函数、`uint` 编码长文本。分别记录编辑成本、运行成本、支持字符集、字体质量和适合的使用场景。
- 替换字体图集或调整 `glyphScale/glyphRatio`，观察等宽排版、缩放比例和抗锯齿稳定性。移植到 WebGL、WGSL 或 HLSL 时，额外验证整型位移语义与纹理通道布局是否一致。
- 增加字节解码检查器。鼠标指向某个字符 cell 时显示行列、uint 块索引、byte offset、解出的 ASCII、glyph atlas 坐标和空字符判断。
- 做字体图集采样面板。显示 16x16 atlas、当前字符格、cell 内 UV、SDF alpha 值、阈值前距离和 smoothstep 后 mask，帮助调试字体绑定和通道布局。
- 做离线编码器流程图。普通文本 -> 每 4 字符打包 -> uint 表 -> shader 行选择 -> byte 解码 -> glyph 采样，说明维护大段文本需要工具链而不是手写数字。
- 做排版限制实验。测试等宽、比例字体假压缩、行间距、字距、长行裁切和不同 DPI，记录该方案适合固定段落而不适合复杂文本布局。
- 前端学习页建议提供 “encoded data / cell grid / glyph atlas / SDF mask / rendered paragraph” 五层视图，并标注需要正确绑定字体纹理。

## 其他信息

### 可复用技巧

- 固定大段文本适合离线编码，避免在 shader 里维护冗长字符宏。
- 每个 `uint` 打包 4 个 ASCII 字符，是 shader 端文本存储的实用折中。
- SDF 字体图集只需一次纹理采样，就能在不同缩放下保持较好边缘。
- 用字符 cell 坐标组织排版，可以让长文本定位和换行更稳定。
- 背景、文字颜色和 SDF mask 分离后，文字渲染可以很容易套不同主题。

### 局限

- 文本内容在源码里变成编码整数，人工编辑不方便，最好配套离线编码器。
- 每个 glyph 必须同尺寸，适合等宽大块文本，不适合复杂排版和比例字体。
- 依赖 SDF 字体纹理，本地渲染必须正确绑定 `iChannel0`。
- 整数位移和编码细节移植到其他 shader 语言时需要重新验证。

### 二次复查记录

### 学习定位

这个 shader 应该放在“长文本编码 / SDF 字体图集采样”这一类。它解决的问题不是随机符号墙，而是固定大段文字如何在 shader 里高效显示：文本离线压进整数表，运行时每个片元只定位当前字符格、取一个 ASCII 编号、采一次字体 SDF。

### 源码确认

`GlyphSDF(p, char)` 把 ASCII 编号映射到 16x16 字体图集：x 方向用 `char`，y 方向用 `15. - floor(char / 16.)`，采样 `.w` 通道并减去 `127./255.` 得到 signed distance。`Text` 先用 `glyphScale = 6. * vec2(1., glyphRatio)` 把屏幕坐标划成字符 cell，`t = floor(p / glyphScale + 1e-6)` 是当前字符坐标。

大段 `v = t.y == ... ? ... : v` 是离线编码后的文本数据。每个 `uint` 存 4 个字符，源码用位移和 `& 255u` 取出当前字符。拿到 `char` 后，`posInCell` 把当前像素转回单个字格内部，`GlyphSDF` 返回距离，最后用 `smoothstep(-.04, +.04, sdf)` 混合深灰文字和浅色背景。

### 和相邻案例的区别

它和 `Decodering` 都依赖字体图集，但目标完全不同：这里是语义文本排版，字符内容固定可读；`Decodering` 是随机字符信息墙，重点在透视、滚动和视觉密度。它也和 `Easy Text in Shaders` 不同，后者更关注源码可读和小量文字，这个方案更适合大段固定文本。

### 学习建议

读它时先暂时忽略所有编码整数，只保留一行一组 `uint`，确认“cell -> char -> glyph atlas -> SDF mask”的链路。真正复用时应该保留离线编码器，不要手写这些数字表。移植到 WebGL、WGSL 或 HLSL 时，要重新验证整数位移和字节顺序。

### 质量审计记录

- 分类确认：保持在 `systems.shader-app-game-ui` 下合理，教学书里应细分为“长文本编码 / sprite sheet SDF 字体”。它不是随机字符墙，也不是调试数字 HUD。
- 技术可信度：现有分析准确说明了 16x16 SDF 字体图集、字符 cell 定位、`uint` 打包 4 个 ASCII 字符、位移解码和 SDF smoothstep。需要强调它依赖离线编码器维护文本内容。
- 学习价值：适合作为文字系统章节的“大段固定文本”方案。读者可以理解源码可读性、运行效率、编辑成本和字体资源之间的取舍。
- 对照关系：可和 Easy Text、SDF Texture Font、Numbers 对照。它负责长文本与编码压缩；Easy Text 负责短文本可读宏；SDF Texture Font 负责字体几何化；Numbers 负责零资源数值调试。
