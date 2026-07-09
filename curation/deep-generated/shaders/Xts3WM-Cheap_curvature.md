# Cheap curvature

```yaml
id: Xts3WM
name: Cheap curvature
author: nimitz
source_url: https://www.shadertoy.com/view/Xts3WM
local_folder: assets/love-top-1000/000122-Xts3WM-Cheap_curvature
thumbnail: assets/love-top-1000/000122-Xts3WM-Cheap_curvature/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cheap_sdf_curvature
draft_source: curation/generated/shaders/Xts3WM-Cheap_curvature.md
```

## 视觉判断

缩略图是一个漂浮在柔和环境中的有机 SDF 物体。物体整体像被噪声扰动的球，表面有深浅起伏、暗色凹陷、金黄色凸起和细密等值线。它不是靠大量几何细节取胜，而是把“局部曲率/拉普拉斯近似”可视化成颜色和线条，让观众能直接看到表面哪里凸、哪里凹、哪里变化剧烈。

从学习角度看，它应归入“SDF 微分量与调试可视化”。它的重点不是建模函数本身，建模只是一个正弦扰动球；真正值得学的是如何在已经计算法线的基础上，用很少的额外 SDF 采样得到一个可用于着色、轮廓线和形态分析的曲率指标。

## 代码理解

这是单 Image pass，结构非常集中：`map` 定义扰动球，`march` 做 sphere tracing，`norcurv`/`curv`/`curv2` 估计曲率，`mainImage` 把曲率转成颜色和等值线。

- `map` 从 `length(p)-1.0` 的单位球开始，用 `p.x += sin(p.y*4.0 + time + sin(p.z))*0.15` 做低频扭动，再用三层嵌套 `sin` 加高频表面起伏。
- `march` 是标准 SDF marching：从相机 `ro` 沿 `rd` 累积距离，最多 80 步，命中阈值 `0.001`，最大距离 `FAR=10.0`。
- `norcurv` 使用四个四面体方向采样加中心点采样。四个偏移点既能组合出 normal，也能通过 `t1+t2+t3+t4-4*map(p)` 估计一个拉普拉斯型曲率量。
- `curv` 是单独的 5 tap 曲率函数，允许传入 epsilon 宽度；它和 `norcurv` 的曲率思路相同。
- `curv2` 是更准确的 7 tap 版本：沿 x/y/z 正负方向各采样一次，再减去 6 倍中心值。源码最后实际用 `crv = curv2(pos, 0.01)` 覆盖 `norcurv` 返回的曲率。
- 作者注释明确说明这里更准确地说是 SDF 的 Laplacian approximation，且是 mean curvature 相关的量，不是 Gaussian curvature。
- 着色中 `clamp(crv*80.0,0.0,1.0)` 控制颜色相位，曲率越高颜色越偏亮金/蓝；`sin(crv*200.0)` 再叠加等值线，让曲率变化以线条形式显现。
- 物体基础光照包含环境 cubemap、漫反射、背光、高光和 Fresnel。cubemap 反射让表面看起来有材质，而曲率色负责解释形态。

## 重写简介

一个用少量 SDF 采样估计表面曲率并把它用于着色的技术教学 shader。它先 raymarch 一个正弦扰动球，再用 5 tap/7 tap 的拉普拉斯近似得到曲率量，最后把曲率映射为颜色和等值线。适合学习 SDF 法线采样、曲率近似、调试可视化和基于几何微分量的材质控制。

## 教学拆解

建议按四步学习：

1. 先忽略曲率，只读 `map` 和 `march`。确认这是一个普通 SDF 扰动球，不要把复杂视觉误认为复杂几何。
2. 再读 `norcurv`。四面体采样方向可以同时组合 normal 和中心差分；如果本来就要为光照计算 normal，曲率几乎可以顺手得到。
3. 再比较 `curv` 和 `curv2`。5 tap 更便宜但方向覆盖少，7 tap 更像标准三维拉普拉斯，精度更好但多两次采样。
4. 最后看曲率怎么进入视觉。颜色映射、等值线、Fresnel 和 cubemap 反射混在一起，最终效果既能表现物体材质，也能暴露几何变化。

这个 shader 很适合作为 SDF 调试工具的起点。把 `col = ...` 改成灰度显示 `crv`，可以直接观察正负曲率；改变 epsilon `0.01` 能看到采样尺度如何影响细节；把 `curv2` 换回 `norcurv` 的 5 tap 曲率，则能比较成本和噪声。

## 可复用技巧

- SDF 曲率可以从邻域采样估计，不一定需要解析二阶导数。
- 如果已经在做四面体法线采样，可以顺便复用这些采样点构造低成本曲率指标。
- 5 tap/7 tap 的差别本质是成本与方向精度的取舍，教学时应并排比较。
- 曲率适合驱动边缘磨损、凹槽积尘、等值线、细节 mask、材质颜色或 stylized contour。
- epsilon 是视觉尺度参数：太小会对噪声敏感，太大会抹平细节。

## 局限

- 这里的“curvature”是 SDF 拉普拉斯/平均曲率近似，不是完整的高斯曲率分析。
- 对非理想 SDF、强噪声位移或距离场梯度不稳定区域，曲率值会变得很脏。
- 多次额外采样会增加成本；复杂场景中需要选择性启用或降低分辨率。
- 曲率颜色是教学可视化，不是自然材质；直接复用到写实作品需要重新设计映射。
- 外部 cubemap 对最终材质观感有帮助，但核心曲率算法本身不依赖该资源。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：优先级 94；这是 SDF 微分信息中非常清晰的曲率/拉普拉斯近似教学案例，适合放入“从距离场到表面属性”的章节。
- 视觉复查：扰动球表面有金蓝色曲率着色和细线，凸起和凹陷通过颜色与等值线被强调；背景为 cubemap 环境光。
- Pass / 状态结构：单 Image pass，输入 cubemap ch0；没有 buffer feedback、模型资源或音频输入。
- 源码关键点：`norcurv` 用四面体采样同时返回 normal 和 5 tap 曲率，`curv2` 用 x/y/z 六邻域加中心点做 7 tap 拉普拉斯近似，`mainImage` 最终使用 `curv2(pos,0.01)` 做颜色和 isoline。
- 资源判断：没有模型资源；物体是程序 SDF 扰动球。cubemap 只用于环境反射和背景。
- 后续可扩展笔记：拆成“SDF Laplacian approximation”“tetrahedral normal sampling reuse”“curvature-driven material masks”“epsilon scale in differential SDF sampling”四个教学条目。

## 质量审计记录

- 分类确认：应放在材质/法线阴影 AO 或 SDF 微分量教程章节，重点是曲率近似如何成为材质与调试信号。
- 技术可信度：已有分析正确区分了四面体 normal 复用、5 tap/7 tap 拉普拉斯近似、epsilon 尺度和可视化映射。需保留“不是完整高斯曲率”的说明。
- 学习价值：适合讲“距离场不只用于求交，也能产生表面属性”。学习者可以把曲率用于磨损、积尘、等值线、凸凹强调和调试视图。
- 对照关系：可与 AO、soft shadow、法线估计、曲面反射案例串联，构成 SDF 邻域采样技术组。
