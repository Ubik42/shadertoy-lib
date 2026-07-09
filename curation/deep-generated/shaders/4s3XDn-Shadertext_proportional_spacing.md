# Shadertext proportional spacing

```yaml
id: 4s3XDn
name: Shadertext proportional spacing
author: Andre
source_url: https://www.shadertoy.com/view/4s3XDn
local_folder: assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing
thumbnail: assets/love-top-1000/000122-4s3XDn-Shadertext_proportional_spacing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_proportional_shadertext_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是白底灰黑文字排版，包含多行示例文本、小写字母、大写字母、数字和符号。局部有蓝、绿、红色强调，`free` 一词为斜体，`Shadertoy` 有加粗效果。它不是位图字体，而是用距离函数直接画出的无纹理矢量/SDF 字体。

这个 shader 和前面 8x12 bit-packed font 的区别很大：8x12 字体强调位数据压缩和像素风；这个条目强调每个字母用几何距离函数描述，且字符宽度不同，支持 proportional spacing。它更像在 fragment shader 中写一个极简文本排版和矢量字形系统。

它适合放在“shader 内文字与 UI”章节。很多 shader 需要 debug 文本，但固定宽度像素字不够美观；这个案例说明可以用 SDF 字形、不同 advance width、颜色标记和斜体偏移做更高级的文本。

## 代码理解

源码开头用宏定义六行文本：

```glsl
#define line1 H_ e_ l_ l_ o_ _ BOLD S_ h_ ...
#define line2 BLUE p_ r_ o_ p_ o_ r_ ...
```

每个 `a_`、`B_`、`_dot` 都是宏，展开后调用对应字符距离函数并推进当前光标。`BOLD`、`ITAL`、`RED`、`GREEN`、`BLUE` 是内联 markup，会修改当前样式状态。

底层字形由大量函数组成，如 `aa`、`bb`、`AA`、`_11`、`question` 等。每个函数接收局部坐标 `uv`，返回到该字形笔画的距离。笔画主要由几类 primitive 组合：

- `line(uv,a,b)`：直线段。
- `_o`、`_u`、`_i`、`_j`：复用的曲线/竖线/弯钩组件。
- `length(vec2(...))` 与 `min`：组合多个笔画。
- `atan` 条件：裁剪部分圆弧，形成 S、C、问号等开放曲线。

比例间距由 `ch(l,w)` 和 `hit` 实现：

```glsl
bool hit(vec2 uv, inout float cp, float w, float px) {
    return abs((cp += w) - uv.x) < w + .2;
}
#define ch(l,w) if(hit(uv,cp,w,px)) { x=min(x,l(clc(uv,cp,w,ital))); us=cur; }
```

`cp` 是当前光标位置，`w` 是字符 advance width。比如 `i_`、`l_` 宽度 0.33，`m_` 宽度 0.9，普通字母多为 0.7。`hit` 还能跳过离当前像素太远的字符函数，减少无意义计算。`clc` 把当前像素坐标转换到字符局部空间，并加入 `uv.y*ital` 形成斜体倾斜。

`mainImage` 根据鼠标状态实现缩放/平移预览：按住鼠标时 `ms=1`，会改变 scale 和 `mouseOffs`。然后把屏幕坐标转成文本坐标，按行号 `lnr` 选择展开 `line1` 到 `line6`。最终 `x` 是当前像素到最近字形笔画的距离，`us` 保存命中的样式颜色和粗细。

文字渲染使用：

```glsl
smoothstep(weight-px, weight+px, x)
```

其中 `weight` 受 `us.w` 控制，`BOLD` 会改变粗细；`us.rgb` 控制颜色。按住鼠标时还会显示距离场条纹，用于调试字形距离。

## 重写简介

一个无纹理比例间距 SDF 字体 shader。它把每个字符写成返回笔画距离的函数，用宏把字符函数串成多行文本，并通过每个字符独立的 advance width 实现 proportional spacing；内联宏可切换粗体、斜体和 RGB 强调。渲染时当前像素只测试附近字符，把最近距离送入 `smoothstep` 得到抗锯齿笔画，鼠标按住时可查看距离场调试效果。

在学习地图里，它是“shader 内文本系统”的进阶案例：相比 bit-packed bitmap font，它更适合学习矢量字形、距离场笔画、排版光标和样式状态。

## 教学拆解

建议按六步读：

1. 先读 `line1` 到 `line6`。宏文本如何像排版语言一样展开。
2. 再读几个基础字形函数，如 `_o`、`_i`、`line`。理解笔画距离怎么组合。
3. 再读 `ch(l,w)` 和 `hit`。比例间距和跳过远字符都在这里。
4. 再读 `clc` 和 `ITAL`。斜体本质是 y 相关的 x 偏移。
5. 再读 `BOLD` 和颜色宏。样式状态通过 `cur/us` 传递到最终渲染。
6. 最后读 `smoothstep(weight-px, weight+px, x)`。距离场转文字边缘的关键在这里。

练习时可以新增一个标点或图标函数；再给某个字符单独调宽度；最后把这套文本系统移到其它 shader 的 debug overlay 中，只保留需要的字符集。

## 可复用技巧

- 每个字符可以是一个距离函数，避免字体贴图和位图数据。
- 字符 advance width 独立控制，就能做 proportional spacing。
- 文本宏可以承载简单 markup，如颜色、粗体、斜体。
- `hit` 先判断像素是否靠近当前字符，可减少长文本的计算成本。
- 鼠标触发距离场调试视图，是检查字形 SDF 的实用方法。

## 局限

- 源码展示文字中写了 feel free to use it，但没有看到正式许可证声明，复用仍需谨慎。
- 字符函数很多，扩展到完整字体或中文不可行，适合作为小型 ASCII/debug 字体。
- 宏式排版可读性强但工程化有限，动态字符串需要完全不同的数据路径。

## 二次复查记录

这条应放在“shader 内矢量文本系统”的进阶章节。它不是位图字体，而是每个字符一个距离函数：直线、圆弧、局部组件通过 `min`/`max` 组合成笔画距离。`line1..line6` 宏像一套小型排版语言，字符宏负责绘制并推进光标，颜色和粗斜体宏负责修改样式状态。

比例间距的关键在 `ch(l,w)` 和 `hit()`。`w` 是每个字符的 advance width，`i/l` 可以很窄，`m/w` 可以更宽；`hit` 还会先判断当前像素是否靠近当前字符区域，只对可能影响该像素的字符调用字形函数。这个结构让长文本在 fragment shader 中仍然可读，也避免固定宽度像素字的机械感。

样式系统也值得教学。`ITAL` 通过 `clc()` 中的 `uv.y*ital` 做斜体偏移，`BOLD` 通过最终 `weight` 改笔画粗细，`RED/GREEN/BLUE` 改当前颜色状态。它适合作为调试 overlay、演示标题和小型 ASCII 文本案例；中文或动态字符串应走完全不同的数据/字体路径。

## 质量审计记录

- 分类确认：应放入 shader 应用/UI/文字系统的进阶参考，而不是普通字体示例。它的核心是 SDF 字形函数、比例间距和内联样式状态。
- 技术可信度：现有分析准确拆出了字符距离函数、`ch(l,w)`、`hit` 优化、斜体偏移、粗体权重和颜色状态。需要保留许可证不明确的复用提醒。
- 学习价值：适合作为“shader 内矢量文本”的高阶案例。它能解释为什么比例间距、样式状态和字形调试对工具型 shader 很重要。
- 对照关系：可与 `Pangram` 的线段字体、`Gameboy` 的固定 logo、bit-packed bitmap font 对比；本例代表无纹理文本里更接近排版系统的一端。
