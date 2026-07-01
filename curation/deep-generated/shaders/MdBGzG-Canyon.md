# Canyon

```yaml
id: MdBGzG
name: Canyon
author: iq
source_url: https://www.shadertoy.com/view/MdBGzG
local_folder: assets/love-top-1000/000308-MdBGzG-Canyon
render_sample: artifacts/render-samples/MdBGzG-Canyon.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一片有雪的峡谷/高原地形，夕阳从右侧打过来，岩壁有强烈的层次和阴影，远处山脊和天空有雾化。它和 Elevated 一脉相承，但地形形状更像干燥 canyon 加雪线。

## 代码理解

单 Image pass。`terrain` 用纹理噪声控制大尺度高度：`th` 影响主山体，`rr` 提供岩石/脊线变化，返回负高度。`map` 把地形高度、三维 displacement 和当前 `p.y` 组合成 distance-like 值，同时把 `p.x` 和高度塞进返回值供材质使用。`raycast` 沿相机射线步进 256/512 次，根据 `map` 的距离推进，到地形表面后停止。

法线由高度附近的 map 采样估计；`cpath` 生成沿峡谷移动的相机路径；`calcDpDxy` 是 IQ 的 raymarch filtering 技巧，用相邻 ray 的差分估计表面 footprint，从而让纹理采样/地形细节更稳定。着色里有软阴影、Oren-Nayar 风格 diffuse、天空雾和雪/岩石材质混合。

## 重写简介

一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。

## 可复用技巧

- terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。
- `calcDpDxy` 这类 footprint 估计对地形纹理抗闪烁很关键。
- 低频地形高度和高频 displacement 分离，可以兼顾大形和岩壁细节。
- 相机路径函数 `cpath` 让 terrain shader 具备 demo flythrough 能力。

## 局限

- 源码头部有 IQ 的严格限制，包括不能训练 AI 模型；本报告只作为本地理解笔记。
- 依赖外部噪声/纹理通道，不能视为完全自包含地形。
- `LOWDETAIL` 默认开启，截图不是最高质量路径。

