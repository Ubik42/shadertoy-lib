# ♫ Sailing Beyond - Hyper Tunnel

```yaml
id: 4t2cR1
name: "♫ Sailing Beyond - Hyper Tunnel"
author: patu
source_url: https://www.shadertoy.com/view/4t2cR1
local_folder: assets/love-top-1000/000182-4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel
render_sample: artifacts/render-samples/4t2cR1-_Sailing_Beyond_-_Hyper_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个高饱和的彩色体积隧道，中心有青蓝亮核，四周是紫、橙、粉色的云状岩壁和强烈体积雾。左下角显示 `image:musicstream`，说明它原本与音乐流同步；当前截图仍能看到完整视觉结构。

## 代码理解

单 Image pass，输入 musicstream。`noise_3` 和 `fbm` 构成体积噪声，`yC` 用三角函数加噪声定义沿 y 轴的弯曲中心线。`map` 把坐标按 `yC` 偏移后，用两个反向无限圆柱 `fCylinderInf` 形成隧道壳，并叠加噪声半径扰动。

`trace` 使用带 over-relaxation 的 sphere tracing 变体，记录 candidate error 和 candidate t。`mainImage` 让相机沿 y 方向高速前进，同时根据路径函数修正相机和目标点。命中后颜色来自 hit point 的 fBm，音乐输入通过 `texelFetch(iChannel0, ivec2(...))` 控制整体亮度和雾色强度；后段再沿视线反向采样 24 次累积蒸汽/雾。

## 重写简介

一个 demoscene 风格的音乐隧道 shader。它用弯曲路径驱动相机和隧道轴线，用噪声扰动双圆柱形成体积壁面，再通过音乐流调节亮度和雾色，产生高速穿越彩色云隧道的效果。

## 可复用技巧

- 隧道类场景要把 camera path 和 SDF path 用同一个函数绑定，否则容易穿墙。
- 双层圆柱差集可以快速得到内外壁复杂的 tunnel shell。
- Over-relaxation marching 可减少步数，但需要 candidate error 兜底。
- 音频输入最好只调制强度/颜色，几何仍保持时间连续，避免节奏缺失时画面崩掉。

## 局限

- 音乐流缺失时会走 fallback，视觉节奏不等同于原 PC intro。
- 代码关闭优化 pragma，说明兼容性/编译行为可能比较敏感。
- 几何不是严格实体隧道，主要为高速体积观感服务。
