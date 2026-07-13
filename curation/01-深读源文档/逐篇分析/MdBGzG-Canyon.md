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

## 简介

一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。

## 视觉理解

截图是一片有雪的峡谷/高原地形，夕阳从右侧打过来，岩壁有强烈的层次和阴影，远处山脊和天空有雾化。它和 Elevated 一脉相承，但地形形状更像干燥 canyon 加雪线。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`terrain` 用纹理噪声控制大尺度高度：`th` 影响主山体，`rr` 提供岩石/脊线变化，返回负高度。`map` 把地形高度、三维 displacement 和当前 `p.y` 组合成 distance-like 值，同时把 `p.x` 和高度塞进返回值供材质使用。`raycast` 沿相机射线步进 256/512 次，根据 `map` 的距离推进，到地形表面后停止。

法线由高度附近的 map 采样估计；`cpath` 生成沿峡谷移动的相机路径；`calcDpDxy` 是 IQ 的 raymarch filtering 技巧，用相邻 ray 的差分估计表面 footprint，从而让纹理采样/地形细节更稳定。着色里有软阴影、Oren-Nayar 风格 diffuse、天空雾和雪/岩石材质混合。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。

学习要点：
- 它是 heightfield terrain raymarch + footprint filtering 案例，不是闭合 SDF 地形或导入模型。
- `map(p)` 把 `p.y - terrain(p.xz)`、三维 displacement 和材质辅助值组合成 distance-like 值，用近似步进追踪峡谷地表。
- `terrain/terrain2` 用纹理噪声控制主山体、峡谷形态和雪线趋势，`displacement` 再提供岩石高频细节。
- `calcDpDxy()` 用相邻 ray 差分估计命中点 footprint，再配合 `textureGrad` 过滤三平面纹理和岩石细节，是这篇的核心学习点。
- `cpath()` 提供峡谷飞行镜头，软阴影、Oren-Nayar diffuse、雪/岩石混合和远雾负责地貌读图。

练习方向：
- 写一个 heightfield `map(p)=p.y-height(p.xz)`，明确它是 distance-like 而非严格 SDF。高度场追踪可以用近似步进找到地表，但它没有任意方向都安全的距离保证，低角度和高频细节要格外小心。
- 分离低频高度和高频 displacement，分别输出大形、细节和最终地表。低频高度决定峡谷轮廓和山体趋势，高频 displacement 决定岩石裂纹和粗糙表面；两者职责不同。
- 实现 `calcDpDxy` 或简化 footprint 估计，对比普通 `texture` 与 `textureGrad` 的远景闪烁。地形远景最容易因为纹理频率过高而闪烁，footprint filtering 往往比继续堆噪声层更重要。
- 给雪线/岩石材质输出调试色，观察高度、坡度和纹理如何共同决定覆盖。雪、岩石、砂色不是简单按高度切换，坡度和纹理细节会改变覆盖边界，调试色能暴露混合逻辑。
- 写一条 `cpath` 飞行路径，沿峡谷前进并记录无雾/有雾、低细节/高细节的画面对照。路径提供构图和尺度，远雾负责把高频地形压回可读风景；两者不能互相替代。
- 源码权利严格且依赖噪声/纹理通道；教学只保留 footprint filtering、heightfield tracing 和材质分层思路。不要把它当作可直接复用的开放地形模板。
- 增加 heightfield 追踪失败案例。用低角度射线、高频 displacement、过大步长和关闭安全系数四种条件测试漏穿/悬浮，说明 distance-like map 不等于严格 SDF。
- 做 canyon 材质贡献表。分别输出主高度、岩层 displacement、雪线 mask、坡度 mask、三平面纹理和最终颜色，帮助学习者看清峡谷读感来自地貌与材质共同作用。
- 做 footprint 半径热图。把 `calcDpDxy` 估计出的屏幕 footprint 映射成颜色，远景、斜坡和近景分别对照，解释为什么同一纹理在不同距离需要不同过滤尺度。
- 做路径构图实验。固定地形，只改 `cpath` 的高度、转弯半径和视线提前量，观察峡谷宽度、速度感和远雾读图如何改变。
- 前端学习页建议将它和 Sphere FBM Terrain 并列：本条展示 heightfield + filtering，Sphere FBM Terrain 展示 true SDF terrain，二者的可表达拓扑和成本差异要并排讲。

### 学习拆解与前端展示补充

- 这篇应作为 heightfield terrain raymarch + footprint filtering 的核心案例。前端要明确它是 distance-like 高度场追踪，不是闭合 SDF，也不是导入地形模型。
- 地形层建议分视图：主高度、岩层 displacement、雪线 mask、坡度 mask、三平面纹理、最终颜色。这样用户能看到峡谷读感来自地貌和材质共同作用。
- `calcDpDxy` 必须单独教学：显示相邻 ray 差分、screen footprint 半径热图、普通 texture 与 `textureGrad` 的远景闪烁对比。地形过滤质量是这篇最值得学的工程点。
- 追踪失败案例也要展示：低角度射线、高频 displacement、过大步长、关闭安全系数导致漏穿或悬浮。heightfield map 的近似距离边界需要被看见。
- 前端展示建议：做成“Canyon 高度场过滤实验台”，包含高度/displacement/材质分层、marching 数值热图、footprint filtering、cpath 路径构图、低/高细节对照、IQ 受限授权与禁止复用/训练提示。

## 其他信息

### 可复用技巧

- terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。
- `calcDpDxy` 这类 footprint 估计对地形纹理抗闪烁很关键。
- 低频地形高度和高频 displacement 分离，可以兼顾大形和岩壁细节。
- 相机路径函数 `cpath` 让 terrain shader 具备 demo flythrough 能力。

### 局限

- 源码头部有 IQ 的严格限制，包括不能训练 AI 模型；本报告只作为本地理解笔记。
- 依赖外部噪声/纹理通道，不能视为完全自包含地形。
- `LOWDETAIL` 默认开启，截图不是最高质量路径。

### 二次复查记录

这篇适合放在“heightfield terrain raymarch + filtering”的章节。它不是闭合 SDF，而是把地形高度场转成 distance-like map：`map(p)` 返回 `p.y - terrain(p.xz)` 加上三维 displacement 的距离近似。对于大尺度地貌，严格 SDF 不一定必要，稳定的高度查询、步进和纹理过滤更重要。

`terrain(q)` 使用多张纹理噪声控制大形：`th` 决定主山体/雪线趋势，`rr` 提供岩石脊线和 canyon 细节；`map()` 再把高度、局部三维噪声和材质辅助值组合起来。`raycast()` 沿相机 ray 最多 256/512 步推进，用 map 的近似距离寻找地表。`cpath()` 提供沿峡谷飞行的相机路径，让 demo 能持续展示地貌。

`calcDpDxy()` 是这篇非常值得学的部分。它通过相邻 ray 的差分估计命中点在屏幕上的 footprint，从而给三平面纹理、岩石细节和高频采样提供过滤尺度。没有这个处理，地形远处和斜视角会容易闪烁。着色再用 Oren-Nayar 风格 diffuse、软阴影、天空雾、雪/岩石混合塑造干燥峡谷和雪线。

手册中应把它和 `Tiny Planet Clouds` 区分：`Canyon` 是平面/路径式高度地形，重点在纹理过滤和岩层 shading；`Tiny Planet Clouds` 是球面地形和体积云壳。复用时要注意许可限制和外部纹理依赖。

### 质量审计记录

这篇应放在“heightfield terrain raymarch + footprint filtering”。它不是闭合 SDF 山体，也不是导入地形模型；`map(p)` 把高度场、三维 displacement 和当前位置高度组合成 distance-like 值，用近似步进追踪大尺度峡谷地形。

`terrain(q)` 和 `terrain2(q)` 通过纹理噪声控制主山体、峡谷形态和雪线趋势，`displacement()` 提供岩石高频细节。`raycast()` 沿相机 ray 最多 256/512 步推进，`cpath()` 提供峡谷穿行镜头。命中后，法线、软阴影、Oren-Nayar 风格 diffuse、雪/岩石材质混合和远雾一起塑造地貌。

最值得单独讲的是 `calcDpDxy()`。它用相邻 ray 差分估计命中点在屏幕上的 footprint，再配合 `textureGrad` 给三平面纹理和岩石细节提供过滤尺度。对于地形 shader，过滤质量往往比堆更多噪声层更关键。

源码头部为 IQ 严格教育用途声明，明确禁止托管、分发、商用、非商用项目使用和 AI 训练。知识库只应保留本地学习分析和链接式引用，不应把代码作为可复用样本。
