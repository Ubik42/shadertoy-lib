# 96-bit 8x12 Font

```yaml
id: Mt2GWD
name: 96-bit 8x12 Font
author: Flyguy
source_url: https://www.shadertoy.com/view/Mt2GWD
local_folder: assets/love-top-1000/000136-Mt2GWD-96-bit_8x12_Font
thumbnail: assets/love-top-1000/000136-Mt2GWD-96-bit_8x12_Font/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_bitpacked_font_8x12_deep
```

## 简介

一个无纹理 8x12 位图字体 shader。它把每个 8x12 字符的 96 个像素位拆成四个 24-bit 整数，存入 `vec4` 常量；渲染时通过 `extract_bit` 从对应 chunk 取出字符像素，再用 `char`、`print_integer`、`print_number` 和 `text` 组成字符串、日期、时间和分辨率。整个系统不依赖外部字体贴图，非常适合 Shadertoy 里的调试文本、HUD 和复古像素 UI。

在学习地图里，它应该作为“shader 内文字系统”基础案例。很多复杂项目会先缺一个可靠的文本层；这个 shader 说明即便没有纹理和 CPU 字体 API，也可以在 GLSL 里维护一套可复用字形表。

## 视觉理解

缩略图是一个复古终端风格的文字界面：深灰背景，绿色像素字体，中央写着 `Hello, Shadertoy!`，左下角显示日期、时间和分辨率。字符边缘是明显的 8x12 像素字形，整体像早期显示器或调试 HUD。

这个 shader 的视觉并不追求复杂构图，重点是“如何不依赖字体纹理，在 GLSL 里直接画一套可用文字”。它适合归入 UI/文本/调试工具章节。对 shader 学习来说，这类基础设施很重要：很多复杂 shader 都需要显示 FPS、参数、调试坐标、buffer 状态、菜单或说明文字，而 Shadertoy 环境里并没有现成文本 API。

原始描述提到它在测试更高分辨率字体：每个 `vec4` 分量使用 24 bit 的整数精度，作者认为这是不丢信息的上限。也就是说，它的核心不是“绿色文字效果”，而是“字形数据如何被压缩进 float 常量并被逐位取出”。

## 代码理解与教学拆解

### 当前代码阅读

源码是单 Image pass，但包含一整套位图字体系统。开头定义 `CHAR_SIZE vec2(8, 12)` 和 `CHAR_SPACING vec2(8, 12)`，表示每个字符是 8x12 像素，共 96 bit。由于一个浮点分量可靠保存 24 bit 整数，作者把一个字符拆成四个 24-bit chunk，存进一个 `vec4`。

源码注释用 `&` 字符举例：先写出 8x12 的 0/1 图案，再每 3 行合成 24 bit，最后得到：

```glsl
vec4(0x0070D8, 0xD870FA, 0xDECCDC, 0x760000)
```

后面大量 `ch_A`、`ch_B`、`ch_0`、`ch_exc` 等常量就是这样的字形表。它们来自一个 8x12 font sheet，被自动转换成 GLSL 常量。

核心取位函数是：

```glsl
extract_bit(n, b)
```

它通过 `floor(n / pow(2.0, b))` 右移，再用 `mod(..., 2.0)` 取最低位。`sprite(vec4 spr, vec2 size, vec2 uv)` 会先把当前局部像素坐标转成 bit index：`bit = (size.x-uv.x-1.0) + uv.y * size.x`，然后分别从 `spr.x/y/z/w` 中提取对应位。因为四个分量分别保存 24 bit，所以取位时使用 `bit - 72`、`bit - 48`、`bit - 24`、`bit - 0` 的偏移。

`char(vec4 ch, vec2 uv)` 是字符打印函数。它读取当前 `TEXT_MODE`，支持三种模式：

- `NORMAL`：直接显示字形。
- `INVERT`：用 `pow(2.0,24.0)-1.0-ch` 反转每个 24-bit chunk。
- `UNDERLINE`：把底部一行的 8 bit 强制设为 1。

打印完一个字符后，`print_pos.x += CHAR_SPACING.x`，相当于传统文本渲染里的光标前进。

`get_digit`、`print_number` 和 `print_integer` 负责数字输出。它们通过除以 10 的幂和 `mod` 取出每一位数字，并用 `get_digit` 查表得到字形。`print_integer` 还支持补零，所以日期、时间和分辨率可以用固定格式显示。

`text(vec2 uv)` 是实际排版层。它先把 `print_pos` 放到画面中心，逐个 `char` 打印 `Hello, Shadertoy!`；再在左下角依次打印 `Date`、`Time` 和 `Resolution`。时间来自 `iDate.w`，分辨率来自 `iResolution.xy`。`mainImage` 中的 `text(duv)` 得到当前像素是否属于文字，然后把文字像素染成绿色，背景保持暗灰，并额外乘了一个像素内部的距离变化，制造轻微 CRT/像素高光感。

### 教学拆解

建议按六步读：

1. 先读 `CHAR_SIZE` 和字形注释。明确一个字符是 8x12，也就是 96 bit。
2. 再读 `ch_A`、`ch_0` 等常量。理解 `vec4` 的四个分量各保存 3 行、24 个像素位。
3. 再读 `extract_bit`。这是整套系统的最低层，把浮点数当整数位容器使用。
4. 再读 `sprite`。它把当前像素坐标转换成 bit index，并从四个 chunk 中取出是否点亮。
5. 再读 `char` 和 `TEXT_MODE`。字符绘制同时承担光标推进，并支持反色和下划线。
6. 最后读 `text`。这里展示了实际排版：居中标题、左下角标签、日期、时间、分辨率和数字格式化。

练习时可以先只打印一个 `ch_A`，确认坐标到 bit 的映射；再新增一个自定义 8x12 图标；最后把 `print_integer` 拿到其他 shader 中显示 FPS、step count 或调试参数。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、读 ShaderToy 工程、拆函数与调试。难度 3，定位：教程样本。

学习说明：

一个无纹理 8x12 位图字体 shader。它把每个 8x12 字符的 96 个像素位拆成四个 24-bit 整数，存入 `vec4` 常量；渲染时通过 `extract_bit` 从对应 chunk 取出字符像素，再用 `char`、`print_integer`、`print_number` 和 `text` 组成字符串、日期、时间和分辨率。整个系统不依赖外部字体贴图，非常适合 Shadertoy 里的调试文本、HUD 和复古像素 UI。

在学习地图里，它应该作为“shader 内文字系统”基础案例。很多复杂项目会先缺一个可靠的文本层；这个 shader 说明即便没有纹理和 CPU 字体 API，也可以在 GLSL 里维护一套可复用字形表。

学习要点：
- 每个 8x12 字符可压缩成四个 24-bit 数字，避免外部字体纹理，这是 shader 内调试 HUD 的基础设施。
- `extract_bit` + `sprite` 是很多无纹理像素图标系统的基础模式，也能扩展到小图标、复古 UI 和参数面板。
- 把 `char` 设计成会推进 `print_pos`，可以用很少代码写顺序文本，接近传统文本绘制 API。
- `TEXT_MODE` 这种全局模式适合快速实现反色、下划线、强调状态，也能作为按钮 hover/选中态的基础。
- 24-bit 精度限制是核心约束：字形打包方案必须尊重 float 能稳定保存的整数范围。

练习方向：
- 第一阶段手工定义单字形。做一个 8x12 的 `A` 字符，把 96 bit 拆成四个 24-bit chunk，逐行打印二进制表，验证 float 常量是否能稳定保存每个 bit。先只处理一个字符。
- 第二阶段实现取位与放大显示。只写 `extract_bit` 和 `sprite`，在屏幕中央放大显示一个字符；检查左右/上下方向、像素中心采样、边界裁切和偏一格问题。
- 第三阶段扩展字形表。加入数字、冒号、空格和少量大写字母，显示一个 glyph atlas 调试页。每个字都要能显示 bit pattern 和最终像素，方便查错。
- 第四阶段实现 `char()` 光标推进。打印 `FPS 060`、`STEP 128`、`MAT 03` 这类固定格式字符串，确认字符宽度、行距、换行和起始位置足够做调试 HUD。
- 第五阶段加入数字打印。实现 `print_integer`、补零、符号、小数点和简单 `print_number`，显示时间、分辨率、step count、material id、鼠标坐标和 buffer 状态。文本层要能直接服务其他 shader 的 debug。
- 第六阶段实现文本状态。扩展一个自定义 8x12 图标或小按钮，并用 `TEXT_MODE` 做反色、下划线、禁用、强调和 hover/选中状态，测试像素 UI 的可读性。
- 第七阶段接入其他案例。把它作为无纹理 debug overlay 接到 raymarch、音频、鼠标输入或多 pass 案例里，显示关键变量而不依赖外部字体资源。
- 第八阶段写限制。固定 ASCII 风格，不支持中文排版、复杂字距、抗锯齿和字体授权泛化；字形来源需要审查，24-bit chunk 依赖 float 精度约束。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 shader 内文字系统和调试 HUD 基础设施，应放在 GUI、debug overlay、复古终端 UI 和 shader 工具库章节。
- 前端展示重点：把字形编码、取位渲染、光标推进、数字格式化、反色/下划线状态拆成五张小卡，而不是只展示绿色文字结果。
- 工具复用价值：它可以服务 FPS、step count、material id、buffer 状态、鼠标坐标和教学注释，是很多复杂 shader 的可调试性基础。
- 技术边界：8x12 ASCII、无中文、无复杂排版、依赖 24-bit float 精度；字形来源许可需要在工具卡上保留待审提示。
- 前端展示建议：做成“无纹理字体工具卡”，提供单字形 bit 表、glyph atlas、字符串 HUD、数字格式化和 UI 状态示例。

## 其他信息

### 可复用技巧

- 每个 8x12 字符可压缩成四个 24-bit 数字，避免外部字体纹理。
- `extract_bit` + `sprite` 是很多无纹理像素图标系统的基础模式。
- 把 `char` 设计成会推进 `print_pos`，可以用很少代码写顺序文本。
- `TEXT_MODE` 这种全局模式适合快速实现反色、下划线、强调状态。
- 日期、时间和分辨率输出展示了 shader 调试 HUD 的基本组件。

### 局限

- 源码未看到明确许可声明，且字形表来源链接需要单独审查授权。
- 字符集是固定的 8x12 ASCII 风格，不适合中文或复杂排版。
- 字形查表使用大量 `if` 和常量，扩展字符集会让源码变长。
- 它依赖 float 对 24-bit 整数的精确保存；跨平台移植时要保留这个约束。

### 二次复查记录

这个条目应放在“shader 工具层/调试 UI”章节，而不是视觉效果章节。它解决的是 Shadertoy 没有文本 API 的基础问题：如何在完全没有字体纹理和 CPU 布局的情况下，把数字、时间、分辨率、提示文字画到屏幕上。很多复杂 shader 的可调试性都依赖这类文本层。

最值得教学的是 96 bit 字形打包。8x12 字符刚好是 96 个像素位，拆成四个 24-bit chunk 后可以安全放进 `vec4` 的 float 分量里；`extract_bit` 再用除法和 `mod` 模拟位读取。这个案例能帮助读者理解 GLSL 中“把 float 当整数容器”的边界：24 bit 是安全范围，再高就会丢精度。

它也适合讲 API 设计。`char()` 不只画字符，还推进 `print_pos`，`TEXT_MODE` 提供反色和下划线，`print_integer` 封装补零格式。手册里应把它拆成三层：字形编码、像素取位、排版光标。这样读者才能把这套系统搬到 FPS、debug HUD、shader 参数面板或复古终端 UI。

### 质量审计记录

审计结论：这是无纹理 8x12 位图字体与 GLSL 调试 HUD 基础设施案例，源码没有明确统一许可证且字形来源需单独确认。它应放在 systems.shader-app-game-ui / shader text rendering 节点，而不是视觉特效章节。

教学拆解应分三层：字形编码层把 8x12 的 96 bit 拆成四个 24-bit chunk 放进 `vec4`；像素取位层用 `extract_bit/sprite` 从 float 分量中恢复字符像素；排版层用 `char` 推进 `print_pos`，再用 `print_integer/print_number` 输出日期、时间和分辨率。`TEXT_MODE` 说明文本 API 还可以承载反色、下划线等状态。

质量边界：只适合 ASCII/像素风，不支持中文和复杂排版；依赖 float 精确保存 24-bit 整数。手册中应把它作为 FPS、debug HUD、参数面板、复古终端 UI 的基础工具，并注明字形授权待审。
