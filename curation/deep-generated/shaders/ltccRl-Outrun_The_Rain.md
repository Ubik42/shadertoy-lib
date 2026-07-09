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

## 二次复查记录

这篇适合放在“屏幕空间液体痕迹与折射”专题，而不是放进真实流体模拟章节。它的雨滴并没有解水体方程，也没有体积液体；真正高明的地方是把挡风玻璃当作一张屏幕空间的动态高度/法线场，用很少的粒子状态制造“雨线被风吹、沿旧水路并流、折射后方景物”的感觉。

Buffer A 同时扮演两种存储：底部少量 texel 是持久粒子状态区，保存雨滴位置、速度/年龄以及鼠标惯性；屏幕主体区域是水痕场，保存 trail normal、height 和 mask/age。雨滴更新时会考虑风向、相机方向和 `iTimeDelta`，并在经过已有 trail 时让寿命增长更慢。这个小规则很重要：它让新雨滴倾向于沿旧水路走，形成并流和拖尾，不需要做复杂的薄膜水动力。

屏幕区域的反馈更像“可折射贴图”的生成器。旧水痕逐帧模糊和衰减，粒子经过的位置写入高度和法线扰动，于是 Buffer A 最终变成一张动态 windshield normal map。Image pass 先渲染 outrun 场景：地面网格、条纹太阳、雾化天空和高速前进的相机。随后读取雨痕 normal/height，把视线方向偏折后再取场景颜色，玻璃上的水就表现为对背后霓虹世界的局部折射。

它的教学亮点是“把效果拆成前景介质和背景世界”：背景场景可以替换成任意道路、城市或海面；前景雨痕只需要输出一个屏幕空间折射场。和完整流体相比，它牺牲了物理正确性，但在实时视觉效果中非常实用。复用时应关注状态布局和分辨率：粒子数量、trail 衰减速度、法线强度会直接决定雨是细线、油膜还是水珠。

## 质量审计记录

审计结论：这篇应归入 screen-space rain trails / windshield refraction / MIT reusable effect。它不是水体模拟，而是用 64 个持久粒子和一张屏幕空间高度/法线场模拟挡风玻璃雨痕。

教学手册中建议按双层世界讲：Buffer A 底部一行保存 `NUM_PARTICLES=64` 的雨滴状态、交互惯性和鼠标拖动；主体区域保存 trail normal、height、mask/age。雨滴受风向、相机方向、`iTimeDelta` 和 jitter 推动，`particle.z += (1.0-pbuf.b)*iTimeDelta` 让经过旧水痕时衰老变慢，从而自然并流。Image pass 先用 `render` 画 outrun 网格、条纹太阳和雾，再根据 Buffer A 的 normal/height 折偏 `rayDir`。

质量边界：源码明确 MIT License，是这一批里少数可作为改写参考的效果。当前样张雨痕不明显，前端应允许播放一段时间或提供调参帧，才能看出水痕反馈与折射。
