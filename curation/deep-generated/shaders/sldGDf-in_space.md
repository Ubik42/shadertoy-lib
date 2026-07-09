# in space

```yaml
id: sldGDf
name: in space
author: morimea
source_url: https://www.shadertoy.com/view/sldGDf
local_folder: assets/love-top-1000/000119-sldGDf-in_space
thumbnail: assets/love-top-1000/000119-sldGDf-in_space/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_polar_space_lines_planet_horizon_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一个高度图形化的太空地平线场景：画面下方有非常亮的粉红白色行星边缘，向上延展出大量弧形轨道线和细长发光线，背景是黑色深空。它不像写实天文渲染，更像科幻 UI、空间轨迹图和行星曙光的混合。

这个 shader 的重点是“极坐标线场 + 行星地平线 + 颜色校正”。空间线条并不是粒子轨迹，而是在屏幕平面里转成极坐标后，根据角度/半径分区和噪声生成的发光线；行星边缘也不是实际 sphere raymarch，而是根据视线方向与一个远平面/地平线关系构造的 glow。

它适合放在“太空图形构图与极坐标图案”章节。它非常适合学习如何用 2D 程序图案做出 3D 空间错觉：弧线、地平线、视角相机、ACES 调色共同让画面像在行星轨道附近。

源码注明整体可 CC0/use as you wish，并使用了 MIT License 代码片段；无外部资源输入。

## 代码理解

公共函数部分提供旋转矩阵、hash/noise/fbm、极坐标转换和颜色函数。`fcos` 是一个带导数抑制的 cosine：

```glsl
vec3 w = fwidth(x);
return cos(x) * smoothstep(3.14*2.0, 0.0, w);
```

当参数变化太快时，`fwidth` 变大，cosine 被压低，减少高频色带 aliasing。这对后面的线场和调色很重要。

`get_noise` 在屏幕 uv 上生成三通道噪声调制。它先把坐标偏移，再转成极坐标：

```glsl
vec2 puv = ToPolar(tp);
puv.y += atx;
puv.x *= 0.5;
vec2 tuv = puv * divx;
float idx = mod(floor(tuv.y), divx) + 200.;
```

`idx` 相当于径向/角向分区编号。后面用 fbm 生成不同层的噪声，让每条轨道带有不同亮度和粗细。

`get_lines_color` 是线场核心。它同样使用极坐标，把画面组织成围绕某个偏移中心的弧线。细线来自：

```glsl
float v = sin(2*pi*divx*0.5*d + 0.5*pi);
float fv = fwidth(v);
d = 1. - smoothstep(-1., 1., .3*abs(v)/fv);
```

这相当于用 sine 画周期线，再用 `fwidth` 做屏幕空间抗锯齿。后续 `ld`、`ld2` 通过 `fract` 和 `smoothstep` 制造沿弧线断续变化的亮段。噪声 `n` 决定哪些线段更亮、哪些更暗。

颜色通过 `getColor` 的多频 cosine palette 生成，再和蓝色高光 `col2` 混合。由于 `getColor` 里叠了多组频率 1、3.1、5.1、17.1 等，线条会有非常丰富的彩色相位。

`planet` 函数负责行星边缘。它没有求真实球体交点，而是用视线方向和远距离点计算一个地平线标量 `dtp`，再构造多层 glow：

```glsl
col += pow(hori, 200.) * cyan * 3.;
col += pow(hori, 25.)  * blue * .5;
col += pow(hori, 7.)   * palette;
```

高指数层形成锐利白亮边缘，低指数层形成宽彩色辉光。`cineshader_alpha` 则根据地平线形状输出 alpha。

主函数组合线场和行星：

```glsl
vec3 noisev = get_noise(uv,timer);
vec4 lcol = get_lines_color(uv, noisev, timer);
vec4 planetc = planet(ro, rd, timer, cineshader_alpha);
vec3 col = lcol.rgb*planetc.a*0.75 + ... + planetc.rgb;
```

最后使用 ACES fitted 调色和额外平方混合，让高光更亮、更像电影感太空图形。

## 重写简介

一个极坐标线场与行星地平线合成的太空图形 shader。它在屏幕空间把坐标转成极坐标，用分区编号、fbm、fwidth 抗锯齿和多频 palette 生成弧形轨道线；再用视线方向构造行星地平线 glow，最后通过 ACES 风格调色把线场和行星光晕合成成科幻空间画面。

在学习地图里，它是“二维图案如何伪装成太空场景”的案例。它的空间感主要来自极坐标弧线、地平线高光和调色，而不是真实三维物理。

## 教学拆解

建议按六步读：

1. 先读 `ToPolar` 和 `divx`。空间线条其实来自极坐标分区。
2. 再读 `fcos`。导数抑制是高频线条抗锯齿的关键。
3. 再读 `get_noise`。它给不同轨道/区域提供亮度调制。
4. 再读 `get_lines_color`。这里生成弧线、断续亮段和彩色线场。
5. 再读 `planet`。行星边缘是多层 `pow(hori, n)` glow。
6. 最后读 ACES 调色。这个场景的高级感很大一部分来自最终色彩压缩。

练习时可以先只输出 `lcol`，再只输出 `planetc`，最后逐步合成；也可以把 `divx` 从 35 改成 10 或 70，观察轨道线密度变化。

## 可复用技巧

- 极坐标是构造轨道、雷达、星环和科幻 UI 线条的核心工具。
- 对高频 sine 线条使用 `fwidth` 可以显著减少闪烁。
- 多层 `pow(hori,n)` 能构造锐边 + 宽光晕的地平线效果。
- 多频 cosine palette 适合做丰富但统一的科幻色彩。
- ACES/tone map 放在末端能把过曝高光压得更像电影画面。

## 局限

- 场景主要是屏幕空间构图，不是真实轨道、星球体积或大气散射。
- 代码较长且参数经验化，定向美术调整需要拆出模块。
- 注释提到 AMD/Linux fwidth 相关 bug，跨平台预览要关注导数路径。
- 虽然整体声明宽松，复用时仍应保留所用 MIT 片段来源说明。

## 二次复查记录

### 学习定位

这个条目应放在“2D 构图伪装 3D 空间”的章节。它不是天体物理渲染，而是用极坐标、导数抗锯齿、高光地平线和 ACES 调色把屏幕图案组织成科幻太空画面。

### 源码确认

源码声明 CC0/use as you wish，并注明使用 MIT 片段。`ToPolar` 是线场核心，`divx=35` 控制轨道分区密度。`fcos` 用 `fwidth` 在高频处压低 cosine，减少 aliasing。`get_noise` 和 `get_lines_color` 都把坐标转极坐标后用 `idx` 分区，生成断续弧线；`planet` 用多层 `pow(hori, 200/25/7)` 形成尖锐地平线和宽光晕；最后用 `ACESFitted` 与平方混合增强电影感。

### 和相邻案例的区别

它和真实 raymarched 星球/大气案例的区别是没有球体交点和体积积分，空间感主要来自图案投影。它和一般科幻 UI 的区别是线场与行星地平线融合得很紧，画面不只是 HUD，而像从轨道上看见的能量线。

### 学习建议

练习时先单独输出 `get_lines_color`，再单独输出 `planet`，最后恢复合成。调参顺序建议从 `divx`、`pow(hori,n)` 和 ACES 开始，因为这三处最直接影响“线条密度、地平线锐度、最终高级感”。

## 质量审计记录

- 分类确认：应归入空间/科幻图形构图与 2D 极坐标 pattern。它不是真实行星大气，也不是轨道物理，而是屏幕图案伪装空间场景。
- 技术可信度：现有分析准确覆盖 ToPolar、分区线场、fwidth 抗锯齿、fbm 调制、地平线多层 glow、ACES 调色和 CC0/MIT 片段来源。需保留跨平台 fwidth 注意点。
- 学习价值：适合讲“二维图案如何建立三维空间错觉”。读者能复用极坐标线场、地平线 glow 和调色到科幻 UI/空间背景。
- 对照关系：可与真实星球大气、银河、黑洞、HUD 线条和雷达图案对照；本例代表构图/调色驱动的太空视觉。
