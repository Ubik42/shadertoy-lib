# post: bokeh blur, octagon 4pass

```yaml
id: lst3Df
name: post: bokeh blur, octagon 4pass
author: hornet
source_url: https://www.shadertoy.com/view/lst3Df
local_folder: assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass
thumbnail: assets/love-top-1000/000119-lst3Df-post_bokeh_blur_octagon_4pass/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_multipass_octagon_bokeh_blur_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图左侧是黑底上的白色八边形 bokeh 测试图案，右侧是被大半径散景模糊处理的彩色纹理。亮部被扩展成柔软的大光斑，但光斑轮廓不是圆形，而是接近八边形。左下的小测试图案用于暴露滤波伪影。

这个 shader 的主题是多 pass bokeh blur。它不是简单高斯模糊，而是用四个方向的线性 blur 组合出八边形 aperture。Buffer A/B 负责水平+垂直方向，Buffer C/D 负责两条对角方向，Image pass 再把两组结果合成。

它适合放在“多 pass 后处理与可分离滤波”章节。学习价值在于理解复杂滤波核可以拆成几次一维采样，再通过组合操作近似镜头光圈形状。

它依赖三张输入纹理作为源图，并使用四个 buffer pass。

## 代码理解

Buffer A 和 Buffer C 是第一阶段。A 的 `blurdir = vec2(1,0)`，C 的 `blurdir = vec2(1,1)`。二者都从原始纹理或左侧测试图案取样。采样线段由 `p0` 到 `p1` 定义：

```glsl
vec2 p0 = uv - 0.5 * blurdist * blurvec;
vec2 p1 = uv + 0.5 * blurdist * blurvec;
vec2 stepvec = (p1-p0) / float(NUM_SAMPLES);
```

`NUM_SAMPLES` 为 16。起点还加了 `hash12n` 随机偏移，减少固定采样造成的 banding：

```glsl
vec2 p = p0 + (hash12n(uv+fract(iTime))-0.5) * stepvec;
```

右侧图像采样时先做阈值和平方：

```glsl
vec3 smp = (sampletex(p) - THRESHOLD) / (1.0-THRESHOLD);
sumcol += smp*smp;
```

这会突出亮部，让 bokeh 更像镜头散景的高亮扩散，而不是普通均匀 blur。`MULT` 再放大亮度。源码用 `c*c` 和 `sqrt(c)` 近似 sRGB/linear 转换。

Buffer B 和 Buffer D 是第二阶段。B 从 Buffer A 读取并沿 `vec2(0,1)` 做垂直 blur；D 从 Buffer C 读取并沿 `vec2(1,-1)` 做反对角 blur。这样得到两组二维核：水平+垂直形成轴向菱/方形结构，对角+反对角形成另一组斜向结构。

Image pass 同时读取四个 buffer，但最终使用：

```glsl
fragColor = vec4(lin2srgb(min(s1, s3)), 1.0);
```

`s1` 是 A->B 的结果，`s3` 是 C->D 的结果。取 `min` 会得到两组方向模糊的交集，形成八边形 aperture；注释里也写了如果取 `max` 会得到 star-like 形状。这个 min/max 组合是理解八边形 bokeh 的关键。

鼠标左键可以改变 blur size；没有鼠标时，`sinblur` 让模糊半径随 x 和时间变化，方便观察不同半径下的伪影。

## 重写简介

一个四 buffer 的八边形 bokeh blur 后处理。它把复杂 aperture 分解为两组可分离线性 blur：水平/垂直一组，对角/反对角一组；每组先阈值强化亮部，再做 16 sample 线性采样；最终 Image pass 对两组二维 blur 结果取 `min`，得到接近八边形的光斑轮廓。

在学习地图里，它是“多 pass 后处理如何构造非圆形滤波核”的案例。它比单 pass 采样更工程化，也更能说明 buffer pass 在后处理中的作用。

## 教学拆解

建议按六步读：

1. 先读 Buffer A。理解一维线性 blur 的 p0/p1/stepvec。
2. 再读 Buffer B。它把第一阶段结果沿正交方向再 blur，形成二维核。
3. 再读 Buffer C/D。它们复制同样结构，但方向旋转到对角线。
4. 再读 Image pass 的 `min(s1,s3)`。八边形来自两组核的交集。
5. 再读 threshold 和平方。bokeh 更强调亮部，不是普通平均模糊。
6. 最后读 hash jitter 和鼠标 blur size。它们分别处理 banding 和交互调参。

练习时可以把 Image pass 的 `min` 改成 `max`，观察 star 形状；再把 `NUM_SAMPLES` 降到 4 或 8，看采样不足如何暴露；最后关闭 threshold，比较普通 blur 和 bokeh blur 的差异。

## 可复用技巧

- 非圆形 bokeh 可以通过多方向可分离 blur 近似。
- 先提取/强化亮部，再 blur，更接近镜头散景观感。
- 两组方向 blur 取 `min` 可以得到 aperture 交集，取 `max` 会得到星形扩张。
- 随机化采样起点能减少低采样数 blur 的 banding。
- 多 pass 后处理应明确每个 buffer 的方向和输入输出，方便调试。

## 局限

- 需要四个 buffer pass，工程成本和显存带宽都高于普通 blur。
- sRGB/linear 转换只是平方和开方近似，不是严格色彩管理。
- 阈值和平方是经验调色，换源图后需要重调。
- 源码未看到明确许可声明；论文实现思路和输入素材复用都应单独检查授权。

## 二次复查记录

### 学习定位

这个条目是多 pass 后处理章节里的核心案例，适合用来讲“复杂 2D 滤波核如何拆成多个一维 pass”。它的学习重点不是 bokeh 的摄影物理，而是工程化的 pass 分解：A/C 做第一方向亮部提取和线性 blur，B/D 再沿正交方向扩展，Image pass 决定最终光圈形状。

### 源码确认

源码里 A、C 的结构几乎相同，差异是 `blurdir` 从 `(1,0)` 变成 `(1,1)`；B、D 也分别使用 `(0,1)` 和 `(1,-1)` 读取上一阶段 buffer。Image pass 同时读取四个输入，但真正用于最终八边形的是 `min(s1, s3)`。这确认了文档中的“两个二维核取交集形成八边形 aperture”判断。

### 和相邻案例的区别

它和普通 bloom/blur 的差异是光斑形状由方向组合控制，而不是由一个圆形或高斯权重决定。它和 `Simpler dither godrays` 同属屏幕空间采样，但 god rays 沿光源方向做径向累积，本条目沿固定方向做可分离卷积，两者的采样轨迹和视觉目标完全不同。

### 学习建议

教学时可以把五个 pass 画成一张管线图：源图到 A/B 得到轴向 blur，源图到 C/D 得到对角 blur，Image 用 `min` 合成。实践练习优先改 `min/max`、`NUM_SAMPLES`、`THRESHOLD` 和 `blurdir`，比直接调颜色更能理解光圈形状的来源。

## 质量审计记录

- 分类确认：应归入后处理/多 pass 可分离滤波教程。它不是普通 blur，而是用两组方向 blur 的交集近似八边形光圈。
- 技术可信度：现有分析准确覆盖 A/B/C/D pass 分工、亮部阈值、线性采样、jitter、`min(s1,s3)` 合成和 `max` 星形变体。需要说明 sRGB 处理只是近似。
- 学习价值：适合讲 buffer pass 在后处理中的工程价值。读者能理解复杂核形状可以通过多次一维采样拼出来。
- 对照关系：可与 bloom、高斯模糊、god rays、景深 DOF 案例对照；本例代表非圆形 bokeh kernel 的多 pass 构造。
