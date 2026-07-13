# Numbers

```yaml
id: 4sf3RN
name: Numbers
author: P_Malin
source_url: https://www.shadertoy.com/view/4sf3RN
local_folder: assets/love-top-1000/000114-4sf3RN-Numbers
thumbnail: assets/love-top-1000/000114-4sf3RN-Numbers/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_procedural_number_debug_deep
```

## 简介

一个无贴图数字打印和调试图表 shader。它用矩形 XOR 或 4x5 位图程序生成数字字符，通过 `PrintValue` 把 float 拆成符号、整数位、小数点和小数位，再把数值直接绘制到片元画面上。示例场景用正弦曲线、鼠标点、时间、日期和曲线值展示了 shader 内调试文本的实际用途。

在学习地图里，它是“shader 没有 console 时怎么办”的基础案例。它不追求字体美观，而追求零资源依赖、可直接复制、能显示关键数值。

## 视觉理解

缩略图是一个调试图表：黑底上画了一条红色正弦曲线、灰色中线、蓝色/绿色鼠标点，并在画面底部和曲线附近打印时间、日期、鼠标坐标和曲线数值。原始草稿把它误归为水体，这是明显错误；它的真实主题是 shader 内数值打印和调试可视化。

这个案例没有字体纹理，所有数字都由程序形状构成。它适合放在“无贴图数字显示与 shader 调试”章节，尤其适合作为入门工具：当 shader 里没有 console、没有 UI 框架、没有 DOM 文本时，直接在画面上打印数值就是非常实用的调试手段。

它和 `Easy Text in Shaders` 的差别很明确：后者用字体图集和宏 DSL 打印一般文本；这个 shader 只解决数字、小数点、负号和少量图表标注，但完全不依赖纹理。

源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。

## 代码理解与教学拆解

### 当前代码阅读

数字字符有两套实现。默认实现使用矩形组合，备用的 `BITMAP_VERSION` 使用 4x5 位图编码。默认 `SampleDigit` 先把字符格子分成 4 列 5 行，再为每个数字设置最多三个矩形：

```glsl
if(fDigit < 0.5) {
    vRect0 = vec4(x0, y0, x3, y5);
    vRect1 = vec4(x1, y1, x2, y4);
}
```

`0` 的写法很典型：先画一个大实心矩形，再画内部小矩形，最后用 `mod(fResult, 2.0)` 做 XOR，得到中空数字。`8`、`6`、`9` 等也通过几个矩形相加再取奇偶来挖洞。小数点和负号则是非常小的矩形块。

备用 `BITMAP_VERSION` 则把每个 4x5 字符打包进一个 float。代码根据 `vPixel = floor(vUV * vec2(4.0, 5.0))` 得到像素索引，再用 `floor(fDigitBinary / pow(2.0, fIndex))` 取出某一位。这种版本更像传统像素字体，形状更硬，但逻辑更直接。

`PrintValue` 是数值到字符的转换器。它先计算绝对值和当前像素所在字符格：

```glsl
float fStringCharIndex = floor(vStringCharCoords.x);
float fLog10Value = log2(fAbsValue) / log2(10.0);
float fBiggestDigitIndex = max(floor(fLog10Value), 0.0);
```

然后根据当前字符位置决定要显示空白、负号、小数点还是某一位数字。整数位和小数位都通过 `pow(10.0, fDigitIndex)`、`floor`、`mod` 算出来。注释里提到逐位独立处理会有精度误差，后来用 `floor(0.0001+fDigitValue)` 做了一个偏移修正。

主函数先画背景图表：水平中线、红色正弦曲线、鼠标点和曲线上的对应点。曲线距离使用了带导数的距离公式：

```glsl
float fDistanceToCurve = abs(fSinY - fragCoord.y) / sqrt(1.0+fSinYdX*fSinYdX);
```

这样比只比较 y 差更接近曲线真实屏幕距离，线宽在斜率较大的地方不会变得太粗。

后半段才是文字用途展示。它在固定像素位置打印 `iTime`、`iDate` 的年月日和时分秒；当鼠标有输入时，在鼠标附近打印归一化 x/y 坐标；还在红色曲线上打印鼠标 x 对应的 `sin` 值。所有文字绘制都是通过 `PrintValue(fragCoord, pixelCoord, fontSize, value, digits, decimals)` 得到 mask，再用 `mix` 把颜色混入画面。

### 教学拆解

建议按六步读：

1. 先读 `InRect`。数字的基本笔画其实只是矩形命中测试。
2. 再读默认版 `SampleDigit`。理解如何用大矩形减小矩形得到中空数字。
3. 再读 `BITMAP_VERSION`。比较矩形字体和位图字体两种编码思路。
4. 再读 `PrintValue`。这是把浮点数拆成字符的核心，重点看 `fDigitIndex`。
5. 再读曲线距离。它顺手展示了用导数修正屏幕线宽的方法。
6. 最后读主函数里的多次 `PrintValue` 调用。看懂位置、字高、最大位数、小数位数如何组合。

练习时可以先把 `vFontSize` 改小，看数字笔画如何缩放；再把 `fDecimalPlaces` 改成 0、1、3；最后把打印值换成自己的 shader 参数，例如 raymarch 步数、鼠标坐标、噪声频率或帧率。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

一个无贴图数字打印和调试图表 shader。它用矩形 XOR 或 4x5 位图程序生成数字字符，通过 `PrintValue` 把 float 拆成符号、整数位、小数点和小数位，再把数值直接绘制到片元画面上。示例场景用正弦曲线、鼠标点、时间、日期和曲线值展示了 shader 内调试文本的实际用途。

在学习地图里，它是“shader 没有 console 时怎么办”的基础案例。它不追求字体美观，而追求零资源依赖、可直接复制、能显示关键数值。

学习要点：
- 这条是无贴图数字 HUD 和调试可视化案例，核心是 `PrintValue` 而不是正弦曲线本身。
- 默认数字由矩形组合与 XOR 挖洞构成，备用 `BITMAP_VERSION` 则把 4x5 像素字形编码进 float。
- `PrintValue` 将 float 拆成符号、整数位、小数点和小数位，并用最大位数/小数位控制占位。
- 屏幕空间像素坐标定位适合调试 HUD，可稳定显示时间、鼠标、参数、步数、噪声值等数字。
- 曲线绘制使用带导数的距离公式保持线宽稳定，展示了数值打印和函数图表如何配合调试。

练习方向：
- 第一阶段实现 `InRect` 和 0/1/8 三个矩形 XOR 数字，观察“大矩形减小矩形”如何得到中空 0、多个矩形叠加再取奇偶如何得到 8。先理解它是零贴图程序数字，不是字体 atlas。
- 第二阶段实现 4x5 bitmap 数字编码版本，把每个数字打包进一个 float 或整数位集合，再用像素索引取位。并排比较矩形版和位图版在可读性、缩放、抗锯齿、代码长度和扩展新符号时的成本。
- 第三阶段写 `PrintValue` 简化版，支持负号、小数点、最大整数位和 2 位小数，逐位输出当前字符格对应的 digit index。专门测试 0、负数、很大值和接近进位的小数。
- 第四阶段记录浮点拆位和舍入偏移可能带来的误差。这个数字系统适合调试显示，不适合财务数值、精密排版或完整文本系统。
- 第五阶段把 raymarch 步数、鼠标坐标、时间、噪声频率、当前调试开关或帧率估计打印到屏幕固定像素位置，练习用数字 HUD 调试 shader。
- 第六阶段在不同分辨率和缩放下保持位置和字号可读，测试像素坐标定位、归一化定位和右对齐三种布局。调试 HUD 需要稳定占位。
- 第七阶段画一条正弦、缓动曲线或自定义函数曲线，用带导数的距离公式保持线宽稳定，并在鼠标 x 处打印函数值，把数字 HUD、函数图表和交互调试串起来。
- 第八阶段和 SDF Texture Font、Easy Text、Sprite Sheet Text 对照：它的优势是零资源依赖和数值直出，限制是只适合数字、符号和粗糙图表标注。
- 增加 digit-construction inspector。显示矩形 XOR 版数字、内部挖洞、4x5 bitmap 备选、负号、小数点和单字符 mask。
- 做 `PrintValue` 拆位面板。展示符号、整数位、小数点、小数位、`fDigitIndex`、最大位数、小数位数、舍入偏移和浮点误差风险。
- 建调试 HUD 应用页。把 iTime、iDate、鼠标坐标、函数值、raymarch 步数、FPS/帧计数和任意参数接入数字打印。
- 做函数图表联动。显示正弦曲线、导数修正线宽、鼠标采样点、曲线值标签和不同坐标布局下的可读性。
- 前端展示建议：提供 digit-shape builder、float-to-digits debugger、HUD value binding panel、curve-annotation view、font-method comparison、CC BY-NC-SA badge 和“无贴图数字调试工具非通用文本排版系统”提示。

## 其他信息

### 可复用技巧

- 无贴图数字可以用矩形组合实现，适合调试和小型 HUD。
- XOR 矩形能用很少形状得到中空数字，比逐笔画开关更紧凑。
- 打印 float 时应显式控制最大整数位和小数位，避免文本占位不可控。
- 屏幕空间调试文本最好用像素坐标定位，避免分辨率变化影响读数。
- 曲线可视化搭配数值打印，是调试函数、噪声、缓动曲线的好方法。

### 局限

- 只支持数字、小数点、负号和空白，不适合一般文字排版。
- 默认矩形字体没有抗锯齿，缩放到非整数像素尺寸时会显得粗糙。
- 浮点逐位打印存在精度和舍入问题，源码也明确提醒“values are not always accurate”。
- 许可为 CC BY-NC-SA 3.0 Unported，商用或再发布需要按许可处理。

### 二次复查记录

这条应放在“shader 调试 HUD：无贴图数字打印”的章节。它的核心不是正弦曲线，而是 `PrintValue()` 把 float 拆成符号、整数位、小数点和小数位，再用 `SampleDigit()` 画到屏幕像素坐标上。对 shader 学习者来说，这是没有 console 时最实用的一类工具。

默认 `SampleDigit()` 用矩形组合和 XOR 思路构造数字，例如先画大矩形再挖小矩形形成 0、6、8、9。备用 `BITMAP_VERSION` 则把 4x5 位图编码进 float，用位索引取像素。两种方法很适合并排教学：矩形版更矢量、更少锯齿控制，bitmap 版更像传统像素字体、逻辑直接。

示例图表还演示了数值和函数可视化的配合。红色曲线用带导数的距离 `abs(fSinY-y)/sqrt(1+dydx^2)` 保持线宽稳定，鼠标点和对应曲线值用 `PrintValue` 标注。改写时可以把它接到 raymarch 步数、法线分量、FPS、噪声参数或调试开关上，作为本地 shader viewer 的轻量数值层。

### 质量审计记录

- 分类确认：保持在 `systems.shader-app-game-ui` 下合理，教学书里应细分为“无贴图数字 HUD / shader 调试可视化”。它不是水体、图案或字体 atlas 示例。
- 技术可信度：现有分析正确纠正了旧分类，并解释了矩形 XOR 数字、位图备选、`PrintValue` 浮点拆位和导数线宽。需要强调数值打印存在浮点精度和舍入误差，适合作调试而非排版系统。
- 学习价值：非常适合放在工具章节。读者学会它后，就能把时间、鼠标、步数、参数、噪声值、FPS 等直接画到 shader 里，降低调试门槛。
- 对照关系：可和 SDF Texture Font、Easy Text、Sprite Sheet Text 对照。它的优势是零资源依赖和数值直出，限制是只支持数字、符号和粗糙图表标注。
