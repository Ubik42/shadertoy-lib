# Xyptonjtroz

```yaml
id: 4ts3z2
name: Xyptonjtroz
author: nimitz
source_url: https://www.shadertoy.com/view/4ts3z2
local_folder: assets/love-top-1000/000453-4ts3z2-Xyptonjtroz
render_sample: artifacts/render-samples/4ts3z2-Xyptonjtroz.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片青绿色外星荒原：低矮地面带有密集 bump 纹理，远处有球状、柱状和藤蔓状结构，空气里充满厚重尘雾。画面像“早晨在外星地表散步”，主体并不锐利，雾和体积尘是主要表现。

## 代码理解

Image pass 是 raymarch 几何 + 7 层体积雾。`map` 把基础地面高度、随机球体和两组 `vine` 管状结构用 smooth min 组合起来。`march` 做普通距离场推进。

更有特色的是 `fog`：它只采样 7 次 `fogmap`，使用 triangle noise 生成贴地尘雾，并根据当前射线距离和几何命中距离 `mt` 平滑混合，避免雾层穿过实体时出现硬接缝。表面还用 `bnoise` 做程序 bump，用 `curv * fresnel` 生成边缘 glow。Sound pass 由 Dave Hoskins 的噪声合成音组成。

## 重写简介

一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。

## 可复用技巧

- 体积尘不必高采样，按几何命中距离渐入可减少穿帮。
- triangle noise 适合做快速烟尘/雾层。
- 曲率和菲涅尔可以给 SDF 表面补发光边缘。

## 局限

- 颜色和构图很依赖固定相机路径。
- 物体语义抽象，不适合当“明确生物/植物”样本。
- 源码为 CC BY-NC-SA，本地分析可以，后续公开复用要过滤。

