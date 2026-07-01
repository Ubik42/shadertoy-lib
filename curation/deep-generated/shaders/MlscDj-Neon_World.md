# Neon World

```yaml
id: MlscDj
name: Neon World
author: zguerrero
source_url: https://www.shadertoy.com/view/MlscDj
local_folder: assets/love-top-1000/000230-MlscDj-Neon_World
render_sample: artifacts/render-samples/MlscDj-Neon_World.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高速穿越蓝白霓虹通道的画面。两侧有柱体和重复墙面，中央透视线被大量发光线条拉长，画面有反射、色差和运动模糊式的拖影，像科幻能量隧道。

## 代码理解

Buffer A 是主 raymarch。`distfunc` 通过 `opRep` 重复空间，并把 cylinder、sphere、box、plane 和 `tunnel` 组合成连续通道。`rayMarch` 找到最近表面，`rayMarchReflection` 沿反射方向再追一次距离场。`AOandFakeAreaLights` 用法线方向的多次采样近似 AO 和面积光，`norcurv` 还会估计曲率，让边缘发亮。

材质和灯光由 `color`、`lighting` 和 `finalColor` 组织，命中 id 决定是墙体还是霓虹灯。Buffer B/Image 做后期合成，叠加模糊与色彩增强。整体不是贴图隧道，而是重复距离场和反射 raymarch 组合出的霓虹空间。

## 重写简介

一个重复 SDF 构建的霓虹通道 shader。它用圆柱、盒子、平面和 tunnel 距离场组成高速透视空间，再通过反射 raymarch、伪面积光、AO、曲率和后期模糊生成蓝白能量隧道效果。

## 可复用技巧

- `opRep` 重复空间适合制作无限通道、柱廊和科幻走廊。
- 命中 id 可以把灯带和墙体材质在同一个距离场里区分开。
- 反射二次 raymarch 即使采样很少，也能显著增强金属/玻璃通道的深度。
- 曲率项能让圆柱和边缘在霓虹场景里更有轮廓。

## 局限

- 源码中未看到明确许可声明。
- 视觉高度依赖后期模糊和高亮，静态几何本身相对简单。
- 分类时应标为 neon tunnel / repeated SDF corridor / reflective raymarch。
