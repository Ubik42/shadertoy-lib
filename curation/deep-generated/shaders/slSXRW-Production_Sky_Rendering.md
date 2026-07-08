# Production Sky Rendering

```yaml
id: slSXRW
name: Production Sky Rendering
author: AndrewHelmer
source_url: https://www.shadertoy.com/view/slSXRW
local_folder: assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering
thumbnail: assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering/thumbnail.jpg
render_sample: artifacts/render-samples/slSXRW-Production_Sky_Rendering.png
deep_status: reviewed_code_local_preview_issue_production_sky
draft_source: curation/generated/shaders/slSXRW-Production_Sky_Rendering.md
```

## 视觉判断

本地截图在 12 秒和单独 30 秒 settle 后仍是黑屏，只显示 viewer pass badge，因此当前不能可靠展示预期天空效果。源码和原始描述表明它应实现 Hillaire 2020 “A Scalable and Production Ready Sky and Atmosphere Rendering Technique” 的 sky-view LUT 版本，包含 transmittance LUT、多重散射近似 LUT、sky-view LUT 和最终 sun/bloom/tonemap 输出。

本条按源码复核为主，标记为 local preview issue。静态 capability 规则认为 buffer 输入可支持，但实际本地运行可能在 LUT 尺寸、buffer 通道初始化、pass 顺序或 iChannelResolution 处理上仍有问题。

## 代码理解

这是 Common + Buffer A + Buffer B + Buffer C + Image 的生产级天空近似结构。

关键路径：

- Common 定义地球/大气半径、view position、`tLUTRes`、`msLUTRes`、`skyLUTRes`、Rayleigh/Mie/ozone 系数、太阳高度动画和查表函数。
- `getScatteringValues()` 根据海拔高度计算 Rayleigh scattering、Mie scattering 和 extinction，臭氧吸收在 25km 附近加权。
- Buffer A 生成 Transmittance LUT：`getSunTransmittance()` 从任意高度/太阳天顶角向太阳方向积分 extinction。
- Buffer B 生成 multiple-scattering LUT：`getMulScattValues()` 对半球方向做 8x8 采样，并用论文 Eq. 10 风格的 `psi = lum / (1 - f_ms)` 得到多重散射近似。
- Buffer C 生成 sky-view LUT：`raymarchScattering()` 从 viewPos 沿 altitude/azimuth 映射的 ray 积分散射，并查 Buffer A/B。
- Image pass 用 `getValFromSkyLUT()` 根据当前相机 ray 查询 sky LUT，再叠加 `sunWithBloom()`、transmittance、Jodie Reinhard tonemap 和 gamma。
- 源码明确说明它不实现 aerial perspective froxels，也只处理大气内部视角。

这个样本适合学习“生产级天空的 LUT 拆分思路”，价值在架构而不是当前本地截图。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4sXGR8 |

## 重写简介

Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。

## 可复用技巧

- 生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。
- altitude/azimuth 的非线性映射能给地平线更多 LUT 分辨率。
- Rayleigh、Mie、ozone 分开建模，能让物理参数和视觉调参更清楚。
- sky-view LUT 与最终 sun bloom/tonemap 分离，便于替换后处理或接入地表渲染。

## 局限

- 当前本地预览黑屏，截图不能代表 shader 预期效果；需要排查多 buffer LUT 初始化、尺寸映射和 `iChannelResolution`。
- 本地源码没有明显许可声明，且实现参考 Hillaire 2020 和 Unreal SkyAtmosphere 代码，复用前需要确认许可链路。
- 不包含 aerial perspective froxels，不适合作为完整引擎大气系统直接搬用。
- 只假设相机在大气内部，行星外视角需要额外处理。

## 后续复查重点

- 单独建立 sky LUT 调试任务，逐个查看 Buffer A/B/C 的中间贴图是否非空。
- 和 `Atmospheric scattering explained` 对比教学积分版与生产 LUT 版的架构差异。
- 在 viewer 增加 buffer 输出选择器，方便排查这类多 LUT shader。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/slSXRW-Production_Sky_Rendering.md`
- Local folder: `assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering`
- Thumbnail: `assets/love-top-1000/000147-slSXRW-Production_Sky_Rendering/thumbnail.jpg`

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 production-sky 特殊 preview issue、multi-pass LUT 管线和 volumetric/atmosphere 主题；需要把黑屏拆到 A/B/C 三个 LUT。
- Pass / 状态结构：Common 定义 `tLUTRes=256x64`、`msLUTRes=32x32`、`skyLUTRes=200x200`、Rayleigh/Mie/ozone 系数和 LUT 查询函数。Buffer A 生成 Transmittance LUT，`getSunTransmittance` 40 步积分 extinction；Buffer B 生成 multiple-scattering LUT，半球方向 8x8 采样并使用 `psi = lum/(1-f_ms)` 近似多重散射；Buffer C 生成 sky-view LUT，`raymarchScattering` 查 A/B 积分天空视图。Image 查询 sky LUT、叠 sun bloom、transmittance、Jodie Reinhard tonemap 和 gamma。
- 资源判断：没有模型或媒体资源；核心依赖多 buffer LUT 尺寸、pass 顺序和 `iChannelResolution`。静态 capability 认为 buffer 支持，但本条仍需要中间 LUT 可视化验证。
- 当前预览问题：最终黑屏应先定位哪个 LUT 为空或尺寸映射错误；直接调 Image pass 没意义。
- 后续排查动作：分别导出 Buffer A/B/C 热力图和 Image；知识库拆“production sky LUT decomposition”“multi-scattering LUT approximation”“sky-view LUT debug checklist”三个条目。

## 质量审计记录

审计日期：2026-07-08

主分类应归入“自然与环境 / 天空与大气 / 大气散射”，不是“图像后处理 / Bloom_Glow”。Bloom、tone map 和 gamma 只是最终输出环节；这个 shader 的主体是 Hillaire 2020 风格的大气 LUT 架构：Transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终查表合成。

技术标签保留“体积渲染”“多 Pass 管线”“色调映射”“Bloom_Glow”“预览异常待排查”。移除“优化/Code Golf”和普通地形水体主题：源码结构是生产天空近似，并非短代码压缩，也不是地形或水体案例。`raymarchScattering` 是大气积分，不应按普通 SDF 形体教学来讲。

教学定位：这条是“大气渲染架构”案例。读者应从 LUT 分解读起：Buffer A 解释太阳透射，Buffer B 解释多重散射近似，Buffer C 解释 sky-view 参数化，Image 只负责查询与后期。它也适合作为本地 viewer 的多 buffer LUT 调试样本，质量审计时要先看 A/B/C 中间结果。
