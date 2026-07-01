# Outrun The Rain

```yaml
id: ltccRl
name: Outrun The Rain
author: irwatts
source_url: https://www.shadertoy.com/view/ltccRl
local_folder: assets/love-top-1000/000220-ltccRl-Outrun_The_Rain
render_sample: artifacts/render-samples/ltccRl-Outrun_The_Rain.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

画面是 synthwave/outrun 风格的雨中疾驰：粉紫地面网格朝远处消失，条纹太阳和雾化天空在地平线上发光，前景像被雨滴划过的挡风玻璃。截图静态时会更像一张霓虹风景，但代码核心其实是“水滴轨迹反馈 + 折射扰动”。

## 代码理解

Buffer A 是低成本粒子和水痕模拟。前 64 个 texel 保存雨滴状态，额外 texel 保存鼠标交互惯性。雨滴位置受风向、视线方向和 `iTimeDelta` 推动，寿命在经过已有 trail 时衰减得更慢，于是水滴会沿旧水路滑动。buffer 的其他像素保存 trail 法线和高度，旧值逐帧模糊、衰减，并把粒子写入成可折射的水膜。

Image pass 渲染 outrun 场景：`floorHeight` 做起伏地面，相机以 `iTime*80.0` 向前飞行，`render` 画太阳、网格、云带和远景颜色。最后从 Buffer A 读取水痕的 mask、高度和法线，用它偏折 ray direction，形成挡风玻璃上的雨滴折射。

## 重写简介

一个雨中 synthwave 驾驶场景。Buffer A 用少量 texel 维护 64 个风吹雨滴和屏幕水痕反馈，Image pass 渲染霓虹网格地面与条纹太阳，再用水痕法线折射画面，得到挡风玻璃上雨线拖曳的效果。

## 可复用技巧

- 粒子状态可以塞进 buffer 第一行，屏幕其他区域保存 trail 场。
- “经过旧水痕时寿命更长”能让雨滴自然并流，不需要复杂流体。
- 折射雨滴不必真正模拟水体，只要把屏幕法线反推到视线方向。

## 局限

- 源码标注 MIT License。
- 完整效果依赖动画和鼠标拖拽；静态截图只能看到其中一帧的风格。
