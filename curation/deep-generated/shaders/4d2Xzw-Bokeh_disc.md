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

## 二次复查记录

Bokeh disc 是“黄金角圆盘采样后处理”的标准小样本。它不是基于深度的完整景深，也没有焦距、光圈形状、CoC 或前后景遮挡；它做的是在图像空间围绕当前像素采样一个圆盘，并用高亮加权让亮点更像散焦光斑。因此教学时应放在 post-processing blur/bokeh 章节，而不是物理相机章节。

`Bokeh` 函数的核心是黄金角旋转。`vangle` 从很小的半径向量开始，每轮乘以固定旋转矩阵 `rot`，半径近似按 `r += 1.0/r` 增长，形成覆盖圆盘的螺旋采样点。黄金角的好处是不用预存采样核，也不容易出现明显径向条纹；150 次采样虽然贵，但非常直观地展示了“均匀圆盘采样”的思路。

颜色合成也值得讲清楚。采样颜色先平方增强对比，再用 `pow(col, vec3(4))` 生成 `bokeh` 权重，最终 `acc += col*bokeh`、`div += bokeh`。这会让高亮像真实镜头散焦一样更占优势，但它也改变了原图曝光关系。主函数只是在三个输入纹理之间轮换，并用时间或鼠标控制 `rad`，所以效果边界非常明确：这是可交互 blur 半径演示，不是场景景深解决方案。

复用上，它适合做 UI/视频背景、梦幻散焦、亮点扩散和低复杂度景深预览；若要真实景深，需要深度图、焦平面、基于 CoC 的可变半径、前景遮挡处理以及更严格的能量归一化。源码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，商业复用和改写分发都要额外注意。

## 后续复查重点

- 教学书中和 depth-of-field、gather blur、scatter bokeh 分层比较。
- 可补“黄金角采样点如何铺满圆盘”的示意。
- 前端标签建议补 golden-angle-bokeh、postprocess-blur、noncommercial-license。

## 质量审计记录

审计结论：这篇应归入后处理散景/圆盘采样，而不是完整景深或物理相机模型。它没有深度图、焦平面、CoC、前景遮挡和光圈形状模拟，只是围绕当前像素做黄金角圆盘 gather blur。

教学重点是采样核生成与高亮加权：`GOLDEN_ANGLE` 的固定旋转矩阵让采样方向逐步旋转，`r += 1.0/r` 让点向外铺开，150 次循环形成均匀圆盘；采样颜色经过对比增强后用 `pow(col, vec3(4))` 做权重，让亮部在模糊中占优势。这个设计很适合让学习者理解 bokeh 的“亮点扩散”视觉，但也要说明它会改变曝光关系。

质量边界：源码 CC BY-NC-SA 3.0，且依赖三张输入 texture。教学书中可把它作为 depth-of-field 之前的 gather blur 基础案例，后续再接深度可变半径、scatter bokeh 和真实焦平面处理。
