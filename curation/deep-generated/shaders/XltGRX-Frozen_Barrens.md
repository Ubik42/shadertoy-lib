# Frozen Barrens

```yaml
id: XltGRX
name: Frozen Barrens
author: knarkowicz
source_url: https://www.shadertoy.com/view/XltGRX
local_folder: assets/love-top-1000/000230-XltGRX-Frozen_Barrens
render_sample: artifacts/render-samples/XltGRX-Frozen_Barrens.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是寒冷外星荒原：前景有巨大的蓝色冰板/晶体，地面覆雪并带有风蚀纹理，天空里有一颗巨大的黄褐色天体和雾状星尘。画面像 No Man's Sky 式的科幻冰原探索场景。

## 代码理解

Buffer A 是主场景。`Terrain` 生成起伏雪地高度，`Scene` 把地形距离与重复布置的冰柱/冰板几何合并。`CastRay` 做地形和冰结构的距离场求交，命中后根据位置、法线、反射方向和 PBR helper 计算雪、冰、环境反射与折射。`Sky` 绘制大天体、星空、太阳和远景颜色，`VolumetricFog` 沿视线叠加低空雾，让冰原远处融入天光。

后期由 Bloom downsample、水平/垂直 blur 和 Image pass 的 ACES/vignette 完成。源码还提供 `FREE_CAMERA`，默认镜头是作者预设路径，取消注释后可用鼠标自由看场景。

## 重写简介

一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。

## 可复用技巧

- 冰雪场景可以把地形高度场和重复 SDF 晶体组合起来，快速建立尺度感。
- 冰材质需要同时考虑反射、折射和法线扰动，单纯蓝色 diffuse 不够。
- 低空体积雾能隐藏地形远端的简化，并增强寒冷氛围。
- Bloom 与 ACES tone mapping 让高亮冰缘和太阳更自然。

## 局限

- 源码中未看到明确许可声明。
- 本地截图只验证默认相机，未测试 `FREE_CAMERA`。
- 分类时应同时标注 icy terrain、alien planet、SDF crystals、multi-pass bloom。
