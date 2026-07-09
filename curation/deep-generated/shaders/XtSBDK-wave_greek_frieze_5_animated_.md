# wave greek frieze 5 (animated)

```yaml
id: XtSBDK
name: wave greek frieze 5 (animated)
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/XtSBDK
local_folder: assets/love-top-1000/000142-XtSBDK-wave_greek_frieze_5_animated_
thumbnail: assets/love-top-1000/000142-XtSBDK-wave_greek_frieze_5_animated_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_polar_frieze_spiral_shortcode_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是黑白螺旋饰带：画面中央是一个粗黑白大螺旋，螺旋带上又镶着一串小涡旋，越靠边缘越密集，整体像希腊纹样、陶器纹带或版画式装饰图案。它不是水体海浪，标题里的 `wave` 指的是波形/纹样，而不是自然海面。

画面的独特之处在于“全局大螺旋”和“局部小旋涡”共用一套坐标重映射。大结构来自极坐标和螺旋长度近似，小结构来自把螺旋带切成 cell 后在每个 cell 内旋转局部坐标。代码很短，但坐标设计很密集，适合作为“短代码图案构造”案例。

它应归入程序图案/坐标变换章节，而不是材质、纹理采样或自然现象章节。没有外部纹理输入，所有黑白形状都来自 `fract`、`ceil`、`atan`、`length`、`dot` 和 `smoothstep`。

## 代码理解

源码是单 Image pass，主体只有几十行，后面保留了多个 golfed 版本。当前展开版最容易读。`l(a) = 2.6*a*a` 是螺旋 arc-length 的近似，用来把极坐标角度和半径转换成沿螺旋方向的参数。

主函数先做屏幕归一化：

```glsl
U = 5.*(U + U - R) / R.y;
```

然后转成极坐标：

```glsl
U = vec2(atan(U.y,U.x)/6.283 + .5, length(U));
```

`U.x` 是归一化角度，`U.y` 是半径。接着 `U.y -= U.x` 把半径和角度耦合，形成螺旋带坐标。这个操作可以理解为：原本同心圆的径向层，被角度偏移后变成绕中心旋转的螺旋层。

`U.x = l(ceil(U.y)+U.x) - iTime` 用当前螺旋层编号和角度估计沿螺旋的长度，并随时间平移。随后：

```glsl
O = vec4(1. - pow(abs(2.*fract(U.y)-1.), 10.));
```

生成大螺旋带之间的黑白间隔。`fract(U.y)` 提供重复条带，`pow(...,10.)` 让条带边缘更硬。

`V = ceil(U); U = fract(U)-.5;` 把螺旋坐标切成 cell：`V` 是 cell id，`U` 是 cell 内局部坐标。小涡旋来自这一段：

```glsl
U.y = dot(U, cos(vec2(-33,0) + .3*(iTime+V.x)*max(0., .5-length(U))));
O *= smoothstep(-1., 1., U/fwidth(U)).y;
```

它没有显式构造旋转矩阵，而是用 `dot(U, cos(...))` 只计算旋转后需要的一维分量。旋转量随时间、cell id 和到 cell 中心距离变化，中心转得更明显，边缘转得少，于是每个 cell 内形成类似小漩涡的弯曲黑白边界。`fwidth` 负责抗锯齿。

## 重写简介

一个极坐标螺旋饰带 shader。它先把屏幕坐标转成角度和半径，再用 `U.y -= U.x` 把径向重复扭成大螺旋；随后沿螺旋方向切 cell，在每个 cell 内用随距离衰减的旋转投影生成小涡旋，最后用 `smoothstep` 和 `fwidth` 输出黑白抗锯齿纹样。代码短，但很好地展示了坐标重映射如何把简单重复变成复杂装饰图案。

在学习地图里，它适合作为“坐标空间比形状函数更重要”的例子：真正的图案复杂度不来自很多 primitive，而来自一步步改变坐标的含义。

## 教学拆解

建议按五步读：

1. 先读屏幕到极坐标的转换。确认 `atan` 和 `length` 分别提供角度和半径。
2. 再读 `U.y -= U.x`。这是把圆环重复变成螺旋重复的关键。
3. 再读 `l(ceil(U.y)+U.x)`。它近似沿螺旋方向的长度，并让动画沿纹带流动。
4. 再读 `fract(U)-.5`。大螺旋被切成局部 cell，小涡旋就在这些 cell 内生成。
5. 最后读 `dot(U, cos(...))`。这是压缩写法的旋转投影，比显式矩阵更短。

练习时可以先删除小涡旋部分，只看大螺旋；再把 `U.y -= U.x` 改回无偏移，观察螺旋退化成圆环；最后调 `max(0., .5-length(U))`，观察小涡旋强度如何改变。

## 可复用技巧

- 极坐标里的半径减角度可以快速生成螺旋重复。
- `ceil` / `fract` 可以把任意连续参数空间切成 cell，再在 cell 内做局部图案。
- `dot(U, cos(angle + vec2(...)))` 可作为短代码旋转投影技巧。
- `fwidth` 对黑白硬边图案很重要，尤其是全屏高频纹样。

## 局限

- 源码未看到明确许可声明，复用时需要做授权过滤。
- 这是短代码图案，不包含完整图案编辑参数或可控设计系统。
- 视觉只有黑白值，没有材质、光照或深度信息。

## 二次复查记录

这条是“坐标空间设计”课程里的短代码佳例。它没有复杂 primitive，几乎所有复杂度来自坐标含义的连续改变：屏幕坐标先转极坐标，`U.y -= U.x` 把同心环重复扭成大螺旋，`l(ceil(U.y)+U.x)-iTime` 近似沿螺旋的弧长并驱动动画，`ceil/fract` 再把螺旋带切成 cell。

局部小涡旋来自一个压缩写法：`U.y = dot(U, cos(...))`。它相当于只计算旋转后需要的一维投影，旋转量又随 cell id、时间和到 cell 中心的距离衰减，所以每个 cell 内部形成小型漩涡边界。最后 `smoothstep(-1.,1.,U/fwidth(U)).y` 负责高频黑白边缘的抗锯齿。

教学上可以把它和 Voronoi、Poincare、Moebius 等坐标类 shader 放在一起，但它更适合入门“先改坐标再画简单形状”的思路。局限是它是短代码黑白装饰图案，没有材质、深度或设计系统；如果要作为前端可控纹样，应重写为有清晰参数的版本，比如螺旋密度、cell 数、局部旋转强度和线宽。

## 质量审计记录

审计结论：这是极坐标螺旋饰带和局部 cell 旋涡的短代码坐标变换案例，源码没有明确许可证。它应归入 foundation.shaping-2d / 坐标空间重映射章节，而不是水面、材质或自然波浪。

教学拆解应强调坐标含义的连续变化：屏幕坐标转为 `atan/length` 极坐标，`U.y -= U.x` 把圆环重复扭成大螺旋，`l(ceil(U.y)+U.x)-iTime` 近似沿螺旋方向流动，`ceil/fract` 把螺旋带切成局部 cell，最后用 `dot(U, cos(...))` 的压缩旋转投影制造每个 cell 内的小涡旋。`fwidth` 是让高频黑白边缘保持可读的必要抗锯齿步骤。

质量边界：它是高度压缩的图案小品，参数语义不适合作为设计工具直接暴露。手册中应先给展开版坐标流程图，再把它作为“复杂图案来自坐标，不来自堆 primitive”的练习。
