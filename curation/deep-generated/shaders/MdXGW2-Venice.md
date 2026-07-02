# Venice

```yaml
id: MdXGW2
name: Venice
author: reinder
source_url: https://www.shadertoy.com/view/MdXGW2
local_folder: assets/love-top-1000/000169-MdXGW2-Venice
render_sample: artifacts/render-samples/MdXGW2-Venice.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是夜晚运河视角的程序化城市：两侧建筑有暖色窗灯和廊道，水面反射蓝色天空和灯光，远处有桥和月光。画面偏真实感，但场景完全由 SDF 和少量纹理材质构成。

## 代码理解

单 Image pass，四个纹理输入分别用于 noise、墙面/地面材质、云/月噪声和 gallery 材质。`path(time)` 让相机沿运河前进，`getXoffset(z)` 让街道左右摆动。`getBuildingInfo` 依据 `pos.z/BUILDINGSPACING` 取得当前建筑 index 和 z 中心，并用左右符号区分河岸；`getBuildingParams` 通过 hash 给每栋楼高度、内缩、是否有廊道/阳台。

几何由 SDF/CSG 组成：`baseBuilding` 是带窗洞和窗格的盒体，`baseGallery` 做拱廊和三角屋檐，`baseBridge` 做桥。`mapTerrain` 把地面、桥、路灯球/柱、建筑和 gallery 合并，并用 material id 标记不同表面。水面先用 `intersectPlane` 命中 y=0 平面，再用 `waterHeightMap` 的 fbm 波纹扰动法线，把视线 reflect 后再 raymarch 城市场景。`intersect` 对 `mapTerrain` sphere tracing 140 步，命中后用 triplanar `texcube` 采样材质、AO、路灯点光和随机房间灯光着色。天空通过 `getSkyColor` 生成深蓝背景、月亮和云。

## 重写简介

一个夜间运河城市 SDF 场景。它以 z 轴重复建筑块、桥和路灯，用 hash 参数化每栋楼，再用平面反射水面把城市灯光和天空混到运河里。

## 可复用技巧

- 用 `building index -> hash params` 能快速生成重复但不完全相同的城市街景。
- 几何 material id 随距离一起返回，方便命中后分材质着色。
- 水面可先解析求平面交点，再扰动法线反射到主场景，避免把水作为复杂 SDF。
- 房间灯用楼层/窗格坐标 hash 决定亮灭，成本低且城市感强。

## 局限

- 反射只追一次，水体没有折射或真实深度。
- 建筑块沿运河重复，远处会有模式感。
- 纹理资源参与材质和云/月效果，缺资源时真实感会明显下降。
