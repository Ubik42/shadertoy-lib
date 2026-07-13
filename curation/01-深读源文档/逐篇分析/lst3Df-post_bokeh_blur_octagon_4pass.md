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
```

## 简介

一个四 buffer 的八边形 bokeh blur 后处理。它把复杂 aperture 分解为两组可分离线性 blur：水平/垂直一组，对角/反对角一组；每组先阈值强化亮部，再做 16 sample 线性采样；最终 Image pass 对两组二维 blur 结果取 `min`，得到接近八边形的光斑轮廓。

在学习地图里，它是“多 pass 后处理如何构造非圆形滤波核”的案例。它比单 pass 采样更工程化，也更能说明 buffer pass 在后处理中的作用。

## 视觉理解

缩略图左侧是黑底上的白色八边形 bokeh 测试图案，右侧是被大半径散景模糊处理的彩色纹理。亮部被扩展成柔软的大光斑，但光斑轮廓不是圆形，而是接近八边形。左下的小测试图案用于暴露滤波伪影。

这个 shader 的主题是多 pass bokeh blur。它不是简单高斯模糊，而是用四个方向的线性 blur 组合出八边形 aperture。Buffer A/B 负责水平+垂直方向，Buffer C/D 负责两条对角方向，Image pass 再把两组结果合成。

它适合放在“多 pass 后处理与可分离滤波”章节。学习价值在于理解复杂滤波核可以拆成几次一维采样，再通过组合操作近似镜头光圈形状。

它依赖三张输入纹理作为源图，并使用四个 buffer pass。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

建议按六步读：

1. 先读 Buffer A。理解一维线性 blur 的 p0/p1/stepvec。
2. 再读 Buffer B。它把第一阶段结果沿正交方向再 blur，形成二维核。
3. 再读 Buffer C/D。它们复制同样结构，但方向旋转到对角线。
4. 再读 Image pass 的 `min(s1,s3)`。八边形来自两组核的交集。
5. 再读 threshold 和平方。bokeh 更强调亮部，不是普通平均模糊。
6. 最后读 hash jitter 和鼠标 blur size。它们分别处理 banding 和交互调参。

练习时可以把 Image pass 的 `min` 改成 `max`，观察 star 形状；再把 `NUM_SAMPLES` 降到 4 或 8，看采样不足如何暴露；最后关闭 threshold，比较普通 blur 和 bokeh blur 的差异。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。

学习说明：

一个四 buffer 的八边形 bokeh blur 后处理。它把复杂 aperture 分解为两组可分离线性 blur：水平/垂直一组，对角/反对角一组；每组先阈值强化亮部，再做 16 sample 线性采样；最终 Image pass 对两组二维 blur 结果取 `min`，得到接近八边形的光斑轮廓。

在学习地图里，它是“多 pass 后处理如何构造非圆形滤波核”的案例。它比单 pass 采样更工程化，也更能说明 buffer pass 在后处理中的作用。

学习要点：
- 非圆形 bokeh 可以通过多方向可分离 blur 近似。
- 先提取/强化亮部，再 blur，更接近镜头散景观感。
- 两组方向 blur 取 min 可以得到 aperture 交集，取 max 会得到星形扩张。
- 随机化采样起点能减少低采样数 blur 的 banding。

练习方向：
- 第一阶段先做单 pass 的一维线性 blur。Buffer A 从 `p0` 到 `p1` 按固定方向取 16 个样本，先关闭阈值和亮部强化，只看采样轨迹、模糊长度和边缘 banding；随后加入 hash jitter，比较低采样数下随机抖动如何把条带伪影变成更细的噪声。
- 第二阶段把一维 blur 串成二维核。Buffer B 读取 Buffer A，并沿正交方向再次模糊，形成水平/垂直二维核；单独输出这组结果，确认它更像方形或菱形扩散，而不是最终八边形。这里要记录多 pass 可分离滤波为什么比单 pass 大核便宜。
- 第三阶段复制 A/B 结构到 C/D，但把方向换成对角/反对角。此时屏幕上应同时拥有两组二维模糊核：轴向核和对角核。建议做一个调试 Image，把两组核分别放在左右半屏，帮助理解“光圈形状由方向组合决定”。
- 第四阶段在最终 Image pass 中比较 `min(s1,s3)`、`max(s1,s3)`、平均相加和直接叠加。`min` 会取两组核的交集，接近八边形 aperture；`max` 更像星形外扩；相加则容易变成普通 glow。这个对比是本案例最重要的学习产物。
- 第五阶段分开测试 `THRESHOLD`、亮部平方强化和 sRGB 近似。关闭阈值后全画面都会变糊，关闭亮部强化后散景缺少镜头感，错误的色彩空间处理会让高光能量显得不自然。把这些差异写进笔记，区分 bokeh blur 和普通平均模糊。
- 最后做参数表：`NUM_SAMPLES` 影响条带和成本，blur size/鼠标半径影响光斑尺度，方向向量决定 aperture 轮廓，多 buffer 数量决定可组合核的复杂度。复用时把它归入多 pass 后处理教程，而不是普通 bloom。

### 学习拆解与前端展示补充

- 这篇最适合用来讲“多 pass 后处理如何拼出镜头光圈形状”。它不是一次性二维卷积，而是用 A/C 做两个方向的一维模糊，再用 B/D 接续垂直和反对角方向，最后在 Image pass 里合成出八边形 bokeh。
- 教学上应先画清楚 pass 血缘：Buffer A 处理水平线，Buffer B 继续纵向；Buffer C 处理对角线，Buffer D 继续反对角；最终 `min(s1,s3)` 取两个模糊核的交集形成八边形，`max` 则会变成更偏星芒的形状。
- 亮部阈值和平方增强是 bokeh 读感的关键。没有阈值时只是普通模糊，有阈值时高亮区域会被抽出来扩散成光斑。前端应让用户在 source、threshold mask、四个 buffer、最终 min/max 输出之间快速切换。
- 参数教学应围绕成本和形状展开：blur size 决定光斑半径，`NUM_SAMPLES` 决定采样成本和噪声，方向向量决定孔径几何，jitter/hash 决定采样条纹是否明显。用表格展示 pass 数、每 pass 样本数和总采样量会比单纯看代码更直观。
- 前端展示建议：做成“多 pass bokeh pipeline”视图，上方是 A/B/C/D/Image 的方向箭头图，下方是 pass atlas 和最终画面；右侧提供 blur size、sample count、threshold、min/max/average/add 合成模式与方向向量控制。

## 其他信息

### 可复用技巧

- 非圆形 bokeh 可以通过多方向可分离 blur 近似。
- 先提取/强化亮部，再 blur，更接近镜头散景观感。
- 两组方向 blur 取 `min` 可以得到 aperture 交集，取 `max` 会得到星形扩张。
- 随机化采样起点能减少低采样数 blur 的 banding。
- 多 pass 后处理应明确每个 buffer 的方向和输入输出，方便调试。

### 局限

- 需要四个 buffer pass，工程成本和显存带宽都高于普通 blur。
- sRGB/linear 转换只是平方和开方近似，不是严格色彩管理。
- 阈值和平方是经验调色，换源图后需要重调。
- 源码未看到明确许可声明；论文实现思路和输入素材复用都应单独检查授权。

### 二次复查记录

### 学习定位

这个条目是多 pass 后处理章节里的核心案例，适合用来讲“复杂 2D 滤波核如何拆成多个一维 pass”。它的学习重点不是 bokeh 的摄影物理，而是工程化的 pass 分解：A/C 做第一方向亮部提取和线性 blur，B/D 再沿正交方向扩展，Image pass 决定最终光圈形状。

### 源码确认

源码里 A、C 的结构几乎相同，差异是 `blurdir` 从 `(1,0)` 变成 `(1,1)`；B、D 也分别使用 `(0,1)` 和 `(1,-1)` 读取上一阶段 buffer。Image pass 同时读取四个输入，但真正用于最终八边形的是 `min(s1, s3)`。这确认了文档中的“两个二维核取交集形成八边形 aperture”判断。

### 和相邻案例的区别

它和普通 bloom/blur 的差异是光斑形状由方向组合控制，而不是由一个圆形或高斯权重决定。它和 `Simpler dither godrays` 同属屏幕空间采样，但 god rays 沿光源方向做径向累积，本条目沿固定方向做可分离卷积，两者的采样轨迹和视觉目标完全不同。

### 学习建议

教学时可以把五个 pass 画成一张管线图：源图到 A/B 得到轴向 blur，源图到 C/D 得到对角 blur，Image 用 `min` 合成。实践练习优先改 `min/max`、`NUM_SAMPLES`、`THRESHOLD` 和 `blurdir`，比直接调颜色更能理解光圈形状的来源。

### 质量审计记录

- 分类确认：应归入后处理/多 pass 可分离滤波教程。它不是普通 blur，而是用两组方向 blur 的交集近似八边形光圈。
- 技术可信度：现有分析准确覆盖 A/B/C/D pass 分工、亮部阈值、线性采样、jitter、`min(s1,s3)` 合成和 `max` 星形变体。需要说明 sRGB 处理只是近似。
- 学习价值：适合讲 buffer pass 在后处理中的工程价值。读者能理解复杂核形状可以通过多次一维采样拼出来。
- 对照关系：可与 bloom、高斯模糊、god rays、景深 DOF 案例对照；本例代表非圆形 bokeh kernel 的多 pass 构造。
