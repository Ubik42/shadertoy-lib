# Bokeh blur

```yaml
id: ldf3RN
name: Bokeh blur
author: Kabuto
source_url: https://www.shadertoy.com/view/ldf3RN
local_folder: assets/love-top-1000/000194-ldf3RN-Bokeh_blur
render_sample: artifacts/render-samples/ldf3RN-Bokeh_blur.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图显示几块立方体漂浮在纯蓝背景上，前景立方体清晰，后方立方体被大范围虚化成柔和色块。它不是普通全屏高斯模糊，而是模拟焦平面：不同深度的物体有不同散焦程度，且边缘和角点仍能保持立方体轮廓。

## 代码理解

作者描述点明方法：每个 cube face 分别模糊，边和角单独处理。代码中的 `bokehsquare`、`bokehtria`、`cap`、`handleCorner`、`project` 说明它把立方体投影成屏幕空间面片、边和角，再对这些几何元素做解析 bokeh，而不是先渲染深度图再后处理。

这种方法适合教学“几何感知的景深”：对多边形整体模糊会产生很多 corner case，所以把 face/edge/corner 拆开更可控。

## 重写简介

一个解析式 bokeh blur 实验。它把立方体的面、边和角投影到屏幕上，按焦平面距离分别生成散焦贡献，让前景保持清晰、背景方块柔和虚化，展示了不依赖传统后处理管线的几何景深算法。

## 可复用技巧

- 景深不一定只能从深度 buffer 做，可以对几何元素直接积分。
- 面、边、角拆开处理能减少多边形 bokeh 的边界问题。
- 鼠标控制焦平面适合验证散焦算法是否连续。
- 简单立方体场景是测试景深和 bokeh 的好基准。

## 局限

- 当前案例几何简单，推广到复杂网格会增加大量元素处理。
- 背景是纯色，不能完全验证真实场景里的遮挡和透明混合问题。
- 文档截图只记录一个焦距状态，交互焦平面变化还需要动图验证。
