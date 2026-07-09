# Canyon

```yaml
id: MdBGzG
name: Canyon
author: iq
source_url: https://www.shadertoy.com/view/MdBGzG
local_folder: assets/love-top-1000/000308-MdBGzG-Canyon
render_sample: artifacts/render-samples/MdBGzG-Canyon.png
deep_status: reviewed_visual_and_code_restricted_heightfield_canyon_filtering_quality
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

## 二次复查记录

这篇适合放在“heightfield terrain raymarch + filtering”的章节。它不是闭合 SDF，而是把地形高度场转成 distance-like map：`map(p)` 返回 `p.y - terrain(p.xz)` 加上三维 displacement 的距离近似。对于大尺度地貌，严格 SDF 不一定必要，稳定的高度查询、步进和纹理过滤更重要。

`terrain(q)` 使用多张纹理噪声控制大形：`th` 决定主山体/雪线趋势，`rr` 提供岩石脊线和 canyon 细节；`map()` 再把高度、局部三维噪声和材质辅助值组合起来。`raycast()` 沿相机 ray 最多 256/512 步推进，用 map 的近似距离寻找地表。`cpath()` 提供沿峡谷飞行的相机路径，让 demo 能持续展示地貌。

`calcDpDxy()` 是这篇非常值得学的部分。它通过相邻 ray 的差分估计命中点在屏幕上的 footprint，从而给三平面纹理、岩石细节和高频采样提供过滤尺度。没有这个处理，地形远处和斜视角会容易闪烁。着色再用 Oren-Nayar 风格 diffuse、软阴影、天空雾、雪/岩石混合塑造干燥峡谷和雪线。

手册中应把它和 `Tiny Planet Clouds` 区分：`Canyon` 是平面/路径式高度地形，重点在纹理过滤和岩层 shading；`Tiny Planet Clouds` 是球面地形和体积云壳。复用时要注意许可限制和外部纹理依赖。

## 质量审计记录

这篇应放在“heightfield terrain raymarch + footprint filtering”。它不是闭合 SDF 山体，也不是导入地形模型；`map(p)` 把高度场、三维 displacement 和当前位置高度组合成 distance-like 值，用近似步进追踪大尺度峡谷地形。

`terrain(q)` 和 `terrain2(q)` 通过纹理噪声控制主山体、峡谷形态和雪线趋势，`displacement()` 提供岩石高频细节。`raycast()` 沿相机 ray 最多 256/512 步推进，`cpath()` 提供峡谷穿行镜头。命中后，法线、软阴影、Oren-Nayar 风格 diffuse、雪/岩石材质混合和远雾一起塑造地貌。

最值得单独讲的是 `calcDpDxy()`。它用相邻 ray 差分估计命中点在屏幕上的 footprint，再配合 `textureGrad` 给三平面纹理和岩石细节提供过滤尺度。对于地形 shader，过滤质量往往比堆更多噪声层更关键。

源码头部为 IQ 严格教育用途声明，明确禁止托管、分发、商用、非商用项目使用和 AI 训练。知识库只应保留本地学习分析和链接式引用，不应把代码作为可复用样本。
