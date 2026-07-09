# Noise blur

```yaml
id: 4dlGDN
name: Noise blur
author: iq
source_url: https://www.shadertoy.com/view/4dlGDN
local_folder: assets/love-top-1000/000263-4dlGDN-Noise_blur
render_sample: artifacts/render-samples/4dlGDN-Noise_blur.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张被流场拉伸的油画或纤维纹理：米色、棕色、灰绿色笔触沿曲线方向被拖开，形成连续旋涡和波纹。它不是普通高斯模糊，而是沿噪声方向积分后的方向性流动模糊。

## 代码理解

`noise` 是简单 value noise。`map(vec2 p, float offset)` 先用正弦扰动坐标，再把噪声值转成角度 `a`，返回单位方向 `vec2(cos(a), sin(a))`。这个方向场随时间与屏幕位置偏移变化。

`mainImage` 对每个像素做 32 次积分：每步根据当前 `uv` 取方向 `dir`，沿方向移动采样点，并累积源纹理颜色。结果等价于沿噪声流线做 line integral / directional blur，因此纹理被拉成顺着流场弯曲的长笔触。

## 重写简介

一个沿噪声方向场做积分模糊的 2D shader。它把 value noise 转成局部方向，在每个像素上沿该方向反复移动并采样纹理，最终把普通纹理拖成像油画纤维或流体笔触一样的曲线模糊。

## 可复用技巧

- 把标量噪声映射到角度即可得到连续方向场。
- line integral blur 能制造流线、毛发、油画和风场痕迹。
- 每步更新采样坐标，而不是只沿固定方向采样，会得到弯曲轨迹。
- 偏移量加入时间和屏幕 x，可形成缓慢漂移的动态纹理。

## 局限

- 源码头部明确禁止 AI 训练和再分发，后续数据集用途必须排除。
- 它依赖输入纹理，换源图会显著改变观感。
- 32 步积分对纯后处理来说仍有一定成本。

## 二次复查记录

Noise blur 是“方向场积分模糊”的基础样本，同样应作为受限机制学习条目处理。它不是 Gaussian blur，也不是普通 motion blur；每个像素都沿一个由噪声生成的方向场前进 32 步，边走边采样输入纹理，所以输出会像沿流线拖开的油画纤维。

`map(vec2 p, offset)` 把标量 value noise 转成角度 `a`，返回 `vec2(cos(a), sin(a))`。在 `mainImage` 中，循环每一步都重新用当前 `uv` 取方向，然后 `uv += 0.008*dir`。这意味着采样轨迹会随着方向场弯曲，而不是沿固定方向取一条直线。

权重 `w = 4*h*(1-h)` 让积分中段贡献最大，两端更弱，避免拖影首尾太硬。采样颜色还根据方向反射与固定向量的关系做冷暖调制，随后用 `dFdx/dFdy` 从灰度变化估一个伪法线，给结果加一点笔触凸起感。它是后处理里“流线 + 材质感”合成的好例子。

工程化复用时应重新实现同类思路：输入图、方向场、步数、步长、权重核、颜色调制都应参数化。当前源码不可直接进入模板或训练集。

## 后续复查重点

- 教学书中标注 restricted，和 Noise Flow Lines、Visualizing Curl Noise 对照。
- 可补“fixed directional blur vs advected line integral blur”的差异。
- 前端标签建议增加 restricted、line-integral-blur、noise-flow-field。

## 质量审计记录

审计结论：这篇是受限许可的方向场积分模糊案例。截图中油画纤维般的曲线拖影来自沿噪声方向反复移动采样点，而不是高斯模糊或固定方向 motion blur；源码明确禁止再分发、项目使用和 AI 训练。

教学重点是“方向场 advect 采样路径”：`map` 把 value noise 映射成角度方向，`mainImage` 32 步循环中每一步都重新求当前 `uv` 的方向并前进，轨迹因此会弯曲。权重 `4h(1-h)` 软化首尾，`dFdx/dFdy` 从灰度估伪法线，给结果添加笔触凸起感。

质量边界：输入纹理决定最终观感，算法本身是后处理/纹理变形。教学书中应归到 line-integral blur / flow-field postprocess，并明确只能讲思想、不能作为模板源码复用。
