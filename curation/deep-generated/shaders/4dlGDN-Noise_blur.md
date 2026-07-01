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

