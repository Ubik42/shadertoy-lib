# Pangram

```yaml
id: XdXGRB
name: Pangram
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XdXGRB
local_folder: assets/love-top-1000/000122-XdXGRB-Pangram
thumbnail: assets/love-top-1000/000122-XdXGRB-Pangram/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_segment_font_pangram_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是黑绿 CRT 风格的发光文字：“a quick brown / fox jumps over / the lazy dog...” 三行显示在屏幕中央。字母是分段线条字体，带青绿色 glow、水平扫描线、暗角和轻微波动。动态上文字像被打字机逐步点亮，还有一个移动 caret/时间门控控制笔画出现。

这是一个纯程序文本 shader，没有字体图集。每个字母由若干 3x7 网格点之间的线段构成，源码用宏定义 `A(p)`、`B(p)` 等逐个画字母，再通过 caret 位置排版出 pangram。它很适合学习“怎样在没有纹理的情况下画可读英文字符”。

这个 shader 适合放在“程序线段字体与排版”章节。和 `runes` 相比，它不是伪文字，而是明确编码了 A-Z 字母；和字体图集方案相比，它更可控，但源码也更长、更手工。

它没有外部媒体依赖。

## 代码理解

字母基于 3 列 x 7 行的点阵网格。源码先把一批网格点命名为 `A_`、`B_`、`C_`、`G_`、`H_` 等：

```glsl
#define A_ vec2(0.,0.)
#define B_ vec2(1.,0.)
#define C_ vec2(2.,0.)
...
#define U_ vec2(2.0,6.)
```

`grid(vec2 letterspace)` 把这些网格点映射到字母局部空间。字母笔画由 `t(from,to,p)` 画线段，实际距离计算在 `minimum_distance` 和 `textColor` 中。

`minimum_distance(vec2 v, vec2 w, vec2 p)` 是标准点到线段距离。它先把点投影到线段所在直线，再 clamp 到线段范围内，最后返回距离。`textColor` 用距离生成两层墨迹：

```glsl
inkNess += smoothstep(0., 1., 1.- 14.*(nearLine - STROKEWIDTH));
inkNess += smoothstep(0., 2.5, 1.- (nearLine + 5.*STROKEWIDTH));
```

第一层是较实的笔画，第二层是更宽的 glow。这样线段字体天然带发光边。

每个字母是宏。例如 `A(p)` 由五条线段组成，画完后 `caret.x += 1.0`，让后续字母向右移动：

```glsl
#define A(p) t(G_,I_,p) + t(I_,O_,p) + t(O_,M_,p) + t(M_,J_,p) + t(J_,L_,p); caret.x += 1.0;
```

这种写法很手工，但好处是每个字母的结构清晰。`_( )` 用于空格，`newline()` 把 caret 重置到行首并向下移动。

`r()` 根据当前 `coord`、分辨率和 caret 位置计算当前字母的局部坐标：

```glsl
vec2 pos = coord.xy/iResolution.xy;
pos.y -= caret.y;
pos.x -= font_spacing*caret.x;
return pos;
```

主函数每一帧都从 `caret_origin` 开始，按顺序调用字母宏：

```glsl
d += A(r()); _();
d += Q(r()); d += U(r()); d += I(r()); ...
newline();
...
```

因此这不是字符串解析器，而是手工排版的函数调用序列。

打字动画来自全局 `count` 和 `gtime`。每调用一次 `t`，`count++`；如果当前笔画编号大于 `gtime*20.0`，就返回 0：

```glsl
count++;
if (count > gtime*20.0) return 0.0;
```

这意味着时间越往后，越多笔画被允许显示。`time=mod(iTime,11.0)` 让整段文字循环出现。

最终 `d` 被横向 sin 调制，再加到背景绿色上。暗角由 `xy.x*xy.y*(1-xy.x)*(1-xy.y)` 形成，背景里还有随 y 和时间变化的条纹，制造 CRT 扫描线和屏幕不均匀感。

## 重写简介

一个无纹理的程序线段字体 shader。它用 3x7 网格点定义字母骨架，用点到线段距离生成笔画和 glow，通过宏为 A-Z 编码字母，通过 caret 位置手工排版 pangram，并用笔画计数加时间门控实现打字式出现。最后叠加绿色背景、扫描线和暗角，形成 CRT 文本显示效果。

在学习地图里，它是“想在 shader 里直接写可读文字时”的基础案例。它展示了程序字体最核心的三件事：字母骨架、局部坐标排版、距离场笔画。

## 教学拆解

建议按六步读：

1. 先读 3x7 网格点定义。所有字母都由这些点连线。
2. 再读 `minimum_distance`。点到线段距离是笔画 SDF 的基础。
3. 再读 `textColor`。实线和 glow 来自两层 smoothstep。
4. 再读字母宏。每个宏画若干线段并推进 caret。
5. 再读 `r()`、`_()`、`newline()`。它们构成最小排版系统。
6. 最后读 `count/gtime` 和 CRT 调色。它们负责打字动画和屏幕风格。

练习时可以先新增一个符号或数字宏，理解字母编码成本；再关闭 glow 层，观察可读性变化；最后把 `gtime` 门控改为按字符而不是按笔画显示，做更像打字机的效果。

## 可复用技巧

- 程序文字可以用网格点加线段距离实现，不依赖字体贴图。
- 字母宏虽然手工，但非常直观，适合小文本和 demo 标题。
- caret 变量可以构成最小排版系统：字母、空格、换行。
- 用笔画计数做时间门控，可以实现逐笔出现动画。
- 线段字体配合 glow、扫描线和暗角，很容易形成 CRT 风格。

## 局限

- 没有通用字符串解析，文本需要在源码里手工调用字母宏。
- 字体只覆盖当前定义的拉丁字母和少量符号，扩展成本高。
- 宏里修改 `caret`，可读性和调试性都不如数据驱动字库。
- 字形是分段线条，难以表现曲线字体或多语言字符集。

## 二次复查记录

这个条目应和 `96-bit 8x12 Font`、`runes` 放在同一个“shader 内文字系统”章节，但它的定位不同：`96-bit` 是位图字体，`runes` 是伪文字生成，`Pangram` 是可读拉丁字母的线段骨架字体。它能很好地说明程序文字有多种路线，不一定都依赖贴图。

最值得讲的是“排版最小系统”。`caret`、空格、换行和字母宏共同构成一个极简文本布局器；每个字母宏画线段后推进 caret，所以源码调用顺序就是最终文本。这个结构不通用，但非常适合 demo 标题、CRT 终端和少量 HUD 文本。

打字动画来自笔画计数而不是字符计数。每调用一次 `t()` 就累加 `count`，超过 `gtime*20` 的笔画不显示，因此文字是逐笔画出现的。教学手册里可以把它作为“程序字体和时间门控结合”的案例，后续练习可以改成按字符、按单词或按行出现。

## 质量审计记录

- 分类确认：应放在 shader 应用/程序文字系统章节，主线是“可读拉丁字母的线段骨架字体”，不是普通 CRT 后处理。
- 技术可信度：已有分析对 3x7 网格、点到线段距离、字母宏、caret 排版、笔画计数动画和 CRT 包装的拆解充分。后续写书时应强调它不是字符串系统，而是源码调用序列排版。
- 学习价值：适合作为“无字体贴图写少量文本”的核心教程。它能让学习者理解程序文字最小闭环：字形骨架、局部坐标、排版游标和时间门控。
- 对照关系：可与 `Gameboy` 的固定 logo、`96-bit Font` 的位图字库、`runes` 的伪文字生成并排，建立 shader 文字系统的层级谱系。
