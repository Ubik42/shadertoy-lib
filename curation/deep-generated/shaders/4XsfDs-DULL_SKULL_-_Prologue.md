# DULL SKULL - Prologue

```yaml
id: 4XsfDs
name: DULL SKULL - Prologue
author: Katur
source_url: https://www.shadertoy.com/view/4XsfDs
local_folder: assets/love-top-1000/000178-4XsfDs-DULL_SKULL_-_Prologue
render_sample: artifacts/render-samples/4XsfDs-DULL_SKULL_-_Prologue.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是灰黑白的骷髅头与烟雾/雾化背景，头骨斜向面对镜头，牙齿、眼窝和颧骨都很清楚。相比 `DULL SKULL - Prometheus`，这个版本更像解剖练习和材质草图，主要用 fresnel 和雾表现骨骼轮廓。

## 代码理解

Image + Common。Common 提供 iq 风格 SDF primitive：sphere、ellipsoid、rounded box、capsule、hollow sphere、smooth min/max、polar repetition 和 `GetRayDir`。Image 的 `map` 只聚焦骷髅头：`Transform` 随时间摆动头骨，随后用 ellipsoid 建头部大形，用 smooth subtraction/union 切出底部、额头、太阳穴、上颌、颧骨、鼻孔、下颌、眼窝和牙齿。

牙齿用 `pModPolar(..., 32.0)` 做环向重复，眼球作为单独 material id。`RM` 最多 32 步，`calcNormal` 用四面体采样减少 `map` 调用。最终 shading 非常克制：命中后主要是 `pow(1.0 + dot(rd,n), 2.0)` 的 fresnel，眼睛加亮，远处混白雾并做 gamma。

## 重写简介

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

## 可复用技巧

- 角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。
- 牙齿等环形重复结构适合 polar repetition，不需要逐个建模。
- 先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。
- 四面体法线适合这种 `map` 很重的雕刻 shader。

## 局限

- 这是特定骷髅雕刻，不是通用人体骨骼库。
- 视觉很依赖手调参数和固定相机，移动过大容易暴露简化。
- 只有简单 fresnel/雾，没有完整 AO、阴影或材质层。
