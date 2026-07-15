# Easy Text in Shaders

```yaml
id: dsGXDt
name: Easy Text in Shaders
author: kishimisu
source_url: https://www.shadertoy.com/view/dsGXDt
local_folder: assets/love-top-1000/000113-dsGXDt-Easy_Text_in_Shaders
thumbnail: assets/love-top-1000/000113-dsGXDt-Easy_Text_in_Shaders/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_macro_text_framework_deep
```

## 简介

一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 `_A _b _0 _EXC` 等宏，再用 `makeStr` 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image pass 展示了静态文本、动态数字、特殊字符和彩色/缩放文本的用法。

在学习地图里，它是“如何在 GLSL 没有字符串的环境里构造可维护文字系统”的案例。它的价值不在画面炫丽，而在工程表达：把难读的字符编号转换成可读的 shader 端 DSL。

## 视觉理解

缩略图是一个文字工具展示页：黑底上分多行显示彩色等宽字体，包括静态英文、静态数字、动态数字、小数、动态字符、特殊符号，以及缩小后的长句。它不是视觉特效场景，而是 shader 内部调试和 UI 文本绘制工具。

这个 shader 的重点不是字体纹理本身，而是“如何让 GLSL 里写字符串不那么痛苦”。Shadertoy 不能像普通程序那样直接把字符串传给片元着色器，所以很多文字 shader 会退化成一堆难维护的数字数组。这个案例用宏把字符写法包装成接近文本的 DSL，例如 `_H _e _l _l _o __ _w _o _r _l _d`，让字符串定义更可读。

它适合放在“shader 工具化与调试文本”章节。对学习者来说，它说明 shader 不只用来做最终画面，也可以搭建辅助显示系统：打印参数、时间、状态、模型推理结果、调试数值，都会需要类似的文字能力。

源码由 Image + Common 两个 pass 组成。Common 定义文本框架，Image 展示用法。它依赖一张 ASCII 字体纹理，采样 `iChannel0`。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::着色器端字形寻址覆盖与排版
函数 f采样字符(字体图集, 字符局部坐标, ASCII编号):
    图块坐标 = (编号 mod 16, 15-floor(编号/16))
    atlasUV = (局部坐标 + 图块坐标) / 16
    字符框遮罩 = f判断局部坐标位于0到1方格()
    [1] 返回 f采样字体红通道一次(atlasUV) * 字符框遮罩

函数 f宏生成的字符串(输入坐标, 可选动态参数):
    覆盖 = 0; 光标.x += 字距
    对 每个字符token:
        光标.x -= 字距
        [2] 覆盖 += f采样字符(字体图集, 光标, token对应ASCII)
    对 每个空格token: 光标.x -= 字距
    返回 覆盖

函数 f打印小数(光标, 数值, 小数位数):
    如果 数值 < 0: 打印负号并取绝对值
    [3] 循环除以10直到小于10，得到整数位数
    循环 整数位数 次: 由高到低打印数字
    打印小数点
    循环 小数位数 次: 逐位打印小数
    返回 覆盖并更新光标

函数 f展示文本(像素坐标):
    uv = 像素坐标 / 分辨率.y * 9，并移到顶部
    [4] 依次调用七个宏字符串函数，传入时间数字、时间小数和动态字母
    每行调整uv.y并按红绿蓝或彩虹色累加mask
    最后一行把uv再放大2倍以显示更小文字
    输出 不透明颜色
```

### 逻辑梳理

1. Common + Image 共享源码；Image 通道 0 是 16x16 ASCII atlas，没有 Buffer、反馈或其他资源。
2. `makeStr/makeStr1i/makeStr1f/makeStr2f` 把 token 序列展开成普通 float 函数，`_print` 初始化累积值，`_end` 返回。
3. 每个 `_A/_b/_0` 最终展开为光标左移与一次 `_char` 调用；`__` 只左移形成空格，动态 token 通过 ASCII 基址加参数生成编号。
4. `_char` 把 ASCII 映射到 atlas 图块，并以局部方格 mask 裁切；采样表达式先执行再乘 mask，因此每个字符调用在语义上都有一次纹理读取。
5. `_decimal` 按数值大小动态计算整数位数，再逐位打印整数、小数点和指定小数位；当前演示固定打印 `iTime` 的 3 位小数。
6. Image 每个片元都调用全部七行字符串函数，位置、字号与颜色完全由调用前的 `uv` 变换控制。

### 关键算法

**1. 字符图集是唯一渲染资源。** 本例复用[着色器端字形寻址、覆盖与排版](../公共逻辑/着色器端字形寻址覆盖与排版.md)的 atlas 路线。`_char` 每次调用一次 `texture(iChannel0,...)`，红通道作为 glyph mask；16 列由 `id%16` 得到，行用 `15-floor(id/16)` 翻转。repeat+mipmap sampler 允许缩放，但字符框裁切仍是硬 `step`。

**2. 宏 token 构成编译期字符串 DSL。** 每个非空格 token 都生成一次 `_char` 调用和一次全局式光标更新，调用顺序就是排版顺序。运行时没有字符数组或字符串循环，成本与源码中的字符 token 数线性增长。

**3. 小数格式化包含两个动态循环。** 第一循环在 `x<10` 时停止，次数约为十进制位数减一；第二循环执行 `N` 次打印整数；第三循环严格执行调用参数 `decimals` 次。当前 `_dec(i,3)` 还额外打印小数点，使用 `pow/floor` 且不做可靠舍入，源码注释也明确它只适合调试。

**4. 同一 mask API 支持动态内容与任意颜色。** Image 固定调用七个字符串函数各一次；动态数字用 `int(iTime)%10`，动态大写字母用 `mod(iTime,26)` 和 `mod(iTime*2,26)`。函数只返回标量覆盖，因此颜色、行距与二次 `uv*=2` 缩放都留在调用侧。

### 难点效果怎样形成

- 可读源码来自预处理器把 `_H _e _l _l _o` 映射到 ASCII，而不是 GLSL 获得了真正字符串类型。
- 多色文本不需要改字体函数：每行 mask 乘不同 RGB，特殊字符行再用 `cos(uv.x+offset)` 生成横向彩虹。
- 小字号来自最后一行调用前继续放大坐标；atlas 的 mipmap 过滤承担缩小时的细节整合。
- 删除 `_decimal` 行只移除时间小数展示，其他静态/动态字符不受影响；把 atlas 通道移除则所有非空格 token 都返回无有效字形，整页文字消失。

## 其他信息

### 可复用技巧

- 预处理 token 可把 ASCII 编号包装成可维护的短文本 DSL。
- 文本函数只返回 mask，颜色、位置和缩放由调用方组合。
- 动态数字和字母可用 ASCII 基址偏移嵌入静态 token 序列。

### 局限

- 每个字符 token 都触发 atlas 采样，长文成本与源码体积线性增长。
- `_decimal` 动态循环、`pow` 和截断会带来高成本及舍入错误。

### 当前代码阅读

Common pass 里最核心的是一套预处理宏。`makeStr(func_name)` 会展开成一个函数声明：

```glsl
#define makeStr(func_name) float func_name(vec2 u) { _print
#define _end ); return d; }
```

写在源码里的：

```glsl
makeStr(printStr1) _E _a _s _y __ _w _a _y ... _end
```

会被宏系统展开成一个返回灰度 mask 的函数 `printStr1(uv)`。每个 `_A`、`_b`、`_0` 之类的宏最终都会调用 `_char`，并把当前 `u.x` 向左推进一个 `CHAR_SPACING`。`__` 代表空格，只移动光标不采样字符。

字符采样函数很短：

```glsl
float _char(sampler2D s, vec2 u, int id) {
    vec2 p = vec2(id%16, 15. - floor(float(id)/16.));
    p = (u + p) / 16.;
    u = step(abs(u-.5), vec2(.5));
    return texture(s, p).r * u.x * u.y;
}
```

它把 ASCII id 映射到 16x16 字体图集中的格子。`id%16` 是列，`15 - floor(id/16)` 是行；`(u+p)/16` 把局部字符坐标变成整张字体图集的 UV；`step(abs(u-.5), vec2(.5))` 用来裁掉字符格子外的像素。最终返回字体纹理红色通道的值。

框架还提供了参数化字符串版本。`makeStr1i` 能生成带一个 int 参数的文字函数，`makeStr1f` 能生成带 float 参数的函数，`makeStr2f` 能带两个 float 参数。动态数字通过 `_dig(i)` 把参数转成 `48+int(i)`，动态大写字母通过 `_ch(i)` 把参数转成 `65+int(i)`。

浮点打印 `_decimal` 是最重的部分。它先处理负号，再通过循环估算小数点前的位数，然后逐位计算 `pow(10., ...)`、`floor` 和余数，最后再打印小数点后的若干位。作者也在注释里说明它偏调试用途，性能和舍入都不是最优。

Image pass 的主函数只负责展示：先把 `fragCoord / iResolution.y` 转成以屏幕高度归一化的坐标，再乘 `font_size` 控制字高；每打印一行就调整 `uv.y`，并用不同颜色乘上对应文本函数的 mask。最后一行把 `uv *= 2.`，展示同一套文本函数可以通过调用前缩放坐标来改变字体大小。

### 教学拆解

建议按六步读：

1. 先读 `_char`。理解 ASCII id 如何映射到 16x16 字体纹理。
2. 再读 `_A` 到 `_z` 的字符宏。它们只是把可读名字映射到 ASCII 编号。
3. 再读 `_print`、`_`、`__`、`_end`。这是光标推进和字符串结束的核心机制。
4. 再读 `makeStr1i`、`makeStr1f`。看懂参数如何进入动态字符和动态数字。
5. 再读 `_decimal`。它说明在 shader 里打印 float 为什么昂贵且容易有舍入问题。
6. 最后读 Image pass。所有排版都发生在调用前对 `uv` 的缩放和平移上。

练习时可以先新增一行自己的 `makeStr`；再改 `CHAR_SPACING` 看等宽字距如何变化；最后写一个 `makeStr1f` 打印鼠标坐标，理解这套系统对调试 shader 参数的价值。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 `_A _b _0 _EXC` 等宏，再用 `makeStr` 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image pass 展示了静态文本、动态数字、特殊字符和彩色/缩放文本的用法。

在学习地图里，它是“如何在 GLSL 没有字符串的环境里构造可维护文字系统”的案例。它的价值不在画面炫丽，而在工程表达：把难读的字符编号转换成可读的 shader 端 DSL。

学习要点：
- 核心价值是宏式字符串 DSL：`_H _e _l _l _o` 这种 token 把不可读的 ASCII 数组变成可维护的短文本源码。
- `_char` 把 ASCII id 映射到 16x16 字体纹理，并返回字符 mask；颜色、位置、缩放都留给调用方组合。
- `makeStr`、`_print`、`_`、`__`、`_end` 共同实现光标推进和字符串函数生成，是理解整个框架的入口。
- `makeStr1i/1f/2f` 与 `_dig/_ch/_decimal` 让动态数字和字符进入文本，但 float 小数打印成本高、舍入有限。
- 它适合调试参数、状态标签和少量 UI 文案；长文、复杂排版和高性能文本应转向 sprite sheet 或外部文本方案。

练习方向：
- 第一阶段新增一行自己的 `makeStr`，只打印静态英文和数字。先不做动态参数，重点看宏如何展开成可调用的 mask 函数，字符采样是否落在 16x16 字体图集的正确格子内，字符格外区域是否被裁掉。
- 第二阶段调排版基础参数。修改 `CHAR_SPACING`、调用前的 `uv` 缩放、行起点和颜色混合方式，观察等宽字距、字号、左对齐/居中近似、行间距和像素清晰度如何变化。这个练习能说明 shader 内文本通常要自己管理光标和坐标变换。
- 第三阶段加入动态数值。写一个 `makeStr1i` 打印帧号、步数、当前模式或材质 ID，再写一个 `makeStr1f` 打印鼠标 x 坐标、时间或调试参数。把动态值和静态标签组合到同一行，练习 shader 调试 HUD 的最小工具链。
- 第四阶段单独测试 `_decimal`。尝试不同小数位数、负号、大数、接近 0 的数和舍入边界，记录小数打印的成本、精度和视觉稳定性。结论应写清：它适合少量调试文本，不适合大量数字表格。
- 第五阶段做对照实验。用同一句短文本分别用 Easy Text 宏、Sprite Sheet Text、SDF Texture Font 或外部 UI 文本显示，列出源码可读性、长文本效率、动态数字、纹理依赖、排版能力和可维护性的取舍。
- 最后把它归档为本地 viewer 的短文本/调试文字工具。适用场景是参数标签、模式提示、shader 教学标注和少量 UI 文案；长文、复杂排版、多语言和高性能 UI 应转向外部文本或预编码 sprite sheet 方案。

### 学习拆解与前端展示补充

- 增加 macro-expansion walkthrough。把 `makeStr(printStr)`、`_print`、`_A/_b/_0`、`__`、`_end` 展开成伪代码，显示光标推进、mask 累积和函数返回值。
- 做 font-atlas inspector。展示 16x16 ASCII 图集、字符 id、行列映射、局部 UV、格外裁剪 mask 和最终红通道采样。
- 建 dynamic-number debugger。分别演示 `_dig`、`_ch`、`_decimal`、负号、小数位数、大数和舍入边界，标出 `pow/floor` 循环成本。
- 做 text-system comparison table。对照 Easy Text 宏、Sprite Sheet Text、SDF Texture Font、外部 HTML/Canvas 文本在短标签、长文、动态数值、多语言和排版上的取舍。
- 前端展示建议：提供 macro-token source preview、expanded pseudo-code panel、ASCII atlas grid、dynamic int/float live inputs、font size/spacing sliders、debug-HUD examples、texture dependency badge 和“短文本调试 DSL 非长文排版系统”提示。

### 既有其他信息

### 可复用技巧

- 用宏把字符 id 包装成可读 token，可以显著提升 shader 文本的可维护性。
- 字符函数返回 mask，颜色、位置、缩放都留给调用方处理，复用性更好。
- 通过调用前变换 `uv` 做排版，比在字体函数内部塞位置参数更简单。
- 动态字符可以通过 ASCII 编号偏移实现，不需要真正的字符串类型。
- 小数打印适合调试，但应控制位数和调用次数，避免性能开销失控。

### 局限

- 依赖 ASCII 字体纹理，前端预览和本地渲染必须正确绑定 `iChannel0`。
- 宏 DSL 可读性比数字数组强，但仍然不是普通字符串，编辑长文会比较笨重。
- `_decimal` 使用循环、`pow` 和逐位计算，适合少量调试文本，不适合大量实时表格。
- 源码注释提示已有性能更好的新版本；当前条目应作为宏式设计样本，而不是最终性能方案。

### 二次复查记录

### 学习定位

这个 shader 应该放在“shader 调试文本 / 宏式字符串 DSL”这一类。它的重点不是大段文本压缩效率，而是让 GLSL 源码里的字符串声明更接近人能读的形式：`_H _e _l _l _o` 这种 token 虽然笨，但比数字数组更适合调试 UI 和短文本标签。

### 源码确认

Common pass 里 `makeStr(func_name)` 展开为一个返回 float mask 的函数，`_print` 初始化光标和累积值，`_` 宏每打印一个字符就把 `u.x` 向左推进 `CHAR_SPACING`，`__` 只推进光标表示空格，`_end` 返回累积 mask。`_char` 把 ASCII id 映射到 16x16 字体图集，采 `FONT_TEXTURE` 的红通道，并用 `step(abs(u-.5), vec2(.5))` 裁掉字符格外区域。

动态内容由 `makeStr1i`、`makeStr1f`、`makeStr2f` 提供。`_dig(i)` 是 `48+int(i)`，`_ch(i)` 是 `65+int(i)`，`_dec` 则调用 `_decimal` 逐位打印小数。Image pass 展示了静态文本、动态数字、小数、动态字符、特殊符号和彩色缩放文本，所有位置和大小都通过调用前修改 `uv` 完成。

### 和相邻案例的区别

它和 `"Sprite Sheet" Text Rendering` 的区别很清楚：Easy Text 牺牲大量文本效率，换来源码可读和短文本维护；Sprite Sheet 把长文本编码成整数表，适合固定段落但不适合手改。它也不同于 `Decodering`，后者是随机字体图集视觉墙，不是文本工具。

### 学习建议

读它时先只新增一个自己的 `makeStr`，理解宏如何展开，再看动态数字。实际工程里适合用它打印 shader 调试数值、状态标签和少量 UI 文案；如果要显示长篇内容，应转向离线编码或外部文本渲染方案。

### 质量审计记录

- 分类确认：保持在 `systems.shader-app-game-ui` 下合理，教学书里应细分为“宏式文本 DSL / shader 调试文字工具”。它不是视觉特效，也不是长文本压缩系统。
- 技术可信度：现有分析准确说明了 Common 宏、`_char` 图集采样、`makeStr`、动态 int/float 参数、小数打印和 Image pass 展示。需要继续提醒 `_decimal` 成本和舍入问题。
- 学习价值：非常适合作为本地 shader viewer 工具化章节。读者能学会在没有字符串类型的 GLSL 中组织可维护的短文本、参数标签和调试输出。
- 对照关系：可和 Sprite Sheet Text、SDF Texture Font、Numbers 对照。它的核心取舍是源码可读和短文本维护，长文本效率与复杂排版并不是它的强项。
