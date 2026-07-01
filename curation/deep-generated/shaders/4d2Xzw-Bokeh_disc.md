# Bokeh disc

```yaml
id: 4d2Xzw
name: Bokeh disc
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4d2Xzw
local_folder: assets/love-top-1000/000260-4d2Xzw-Bokeh_disc
render_sample: artifacts/render-samples/4d2Xzw-Bokeh_disc.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张被强烈散景采样后的纹理：棕红、粉白和暗色区域混成柔软斑块，局部有圆形模糊核和高光颗粒。它本身是 bokeh 滤镜演示，所以画面主体来自输入纹理。

## 代码理解

核心函数 `Bokeh` 使用黄金角采样。`GOLDEN_ANGLE` 构成旋转矩阵，每次循环让采样方向旋转固定角度，同时 `r += 1./r` 让样本逐渐向外扩展，形成均匀圆盘采样。它不在循环中调用三角函数，性能比每步重新算 sin/cos 更好。

每个样本取输入纹理后先增强对比，再用 `pow(col, vec3(4))` 得到偏向高亮的权重；累积时使用 `acc += col * bokeh`、`div += bokeh`，让亮点在散景里更突出。`mainImage` 用时间或鼠标控制 radius。

## 重写简介

一个圆盘 bokeh 后处理 shader。它用黄金角螺旋在圆盘内分布 150 个采样点，并按高亮颜色加权累积，使输入纹理产生类似镜头散景的柔化和亮斑扩散。

## 可复用技巧

- 黄金角旋转能用很少状态生成均匀圆盘采样。
- 高亮加权累积会让 bokeh 更像真实镜头中的亮斑扩散。
- 在循环外预计算旋转矩阵，可避免每步三角函数。
- 鼠标控制 radius 是调试景深/模糊强度的简单方式。

## 局限

- 源码标注 CC BY-NC-SA 3.0，公开复用需遵守许可。
- 它只处理颜色散景，没有真实深度图或焦平面逻辑。
- 150 次采样成本较高，实际产品可能需要降采样或分离模糊。

