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
```

## 简介

Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。

## 视觉理解

本地截图在 12 秒和单独 30 秒 settle 后仍是黑屏，只显示 viewer pass badge，因此当前不能可靠展示预期天空效果。源码和原始描述表明它应实现 Hillaire 2020 “A Scalable and Production Ready Sky and Atmosphere Rendering Technique” 的 sky-view LUT 版本，包含 transmittance LUT、多重散射近似 LUT、sky-view LUT 和最终 sun/bloom/tonemap 输出。

本条按源码复核为主，标记为本地预览受限。静态能力规则只能说明 buffer 类型可被识别，实际本地运行仍可能在 LUT 尺寸、buffer 通道初始化、pass 顺序或 `iChannelResolution` 处理上出问题。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 单独建立 sky LUT 调试任务，逐个查看 Buffer A/B/C 的中间贴图是否非空。
- 和 `Atmospheric scattering explained` 对比教学积分版与生产 LUT 版的架构差异。
- 在 viewer 增加 buffer 输出选择器，方便排查这类多 LUT shader。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度。难度 5，定位：参考样本。

学习说明：

Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。

学习要点：
- 生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。
- altitude/azimuth 的非线性映射能给地平线更多 LUT 分辨率。
- Rayleigh、Mie、ozone 分开建模，能让物理参数和视觉调参更清楚。
- sky-view LUT 与最终 sun bloom/tonemap 分离，便于替换后处理或接入地表渲染。

练习方向：
- 第一阶段先单独显示 Buffer A。把 transmittance LUT 映射到屏幕，沿高度、太阳天顶角检查 `getSunTransmittance()` 是否非空，并输出 Rayleigh/Mie/ozone 各自的消光贡献。
- 第二阶段调试 Buffer B。显示 multiple-scattering LUT，检查 8x8 半球采样、`psi = lum / (1 - f_ms)` 近似、采样方向和能量范围；先确认多重散射不是全黑或 NaN。
- 第三阶段调试 Buffer C。显示 sky-view LUT，重点检查 altitude/azimuth 非线性映射、地平线附近分辨率、太阳方向、Buffer A/B 查表和地平线断层。
- 第四阶段逐步恢复 Image pass。先只做 `getValFromSkyLUT()` 查询，再叠加 `sunWithBloom()`、太阳 transmittance、Reinhard/Jodie tonemap 和 gamma；每一步保存对照图。
- 第五阶段做物理参数实验。分别调整 Rayleigh、Mie、ozone、地球半径、大气高度、太阳角度和 observer height，观察蓝天、夕阳、地平线雾和高空暗化如何变化。
- 第六阶段排查本地黑屏。按 A/B/C/Image 顺序检查 LUT 尺寸、`iChannelResolution`、pass 初始化、采样坐标、历史帧、大气内部视角假设和 tonemap 输入范围。
- 第七阶段整理生产天空架构图。Transmittance LUT、multiple scattering LUT、sky-view LUT、final composition 四层分别标出输入、输出和复用位置；这比单帧样张更重要。
- 最后把它归入大气散射/LUT 化天空架构：Bloom 和 tone map 是输出环节，核心是 Hillaire 2020 风格的天空 LUT 管线。

### 学习拆解与前端展示补充

- 推荐学习定位：这是生产级大气天空 LUT 架构样本，学习入口应是 Transmittance/MS/Sky-view 三张 LUT，而不是最终截图。
- 前端首屏应显示 Buffer A Transmittance LUT、Buffer B Multiple Scattering LUT、Buffer C Sky-view LUT 和 Image 输出四格图。
- 调试清单建议：LUT 尺寸、`iChannelResolution`、Rayleigh/Mie/ozone、太阳角、observer height、tonemap 输入范围都应有检查项。
- 预览边界：当前本地最终图黑屏，页面应明确以源码结构和 LUT 中间图为主；补图时先看 A/B/C 是否非空。
- 前端展示建议：做成“Production Sky LUT Debug 页”，用 LUT inspector 解释 Hillaire 2020 风格天空如何从三层预计算进入最终画面。

## 其他信息

### 可复用技巧

- 生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。
- altitude/azimuth 的非线性映射能给地平线更多 LUT 分辨率。
- Rayleigh、Mie、ozone 分开建模，能让物理参数和视觉调参更清楚。
- sky-view LUT 与最终 sun bloom/tonemap 分离，便于替换后处理或接入地表渲染。

### 局限

- 当前本地预览黑屏，截图不能代表 shader 预期效果；补图时应先排查多 buffer LUT 初始化、尺寸映射和 `iChannelResolution`。
- 本地源码没有明显许可声明，且实现参考 Hillaire 2020 和 Unreal SkyAtmosphere 代码，复用前需要确认许可链路。
- 不包含 aerial perspective froxels，不适合作为完整引擎大气系统直接搬用。
- 只假设相机在大气内部，行星外视角需要额外处理。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是 production sky LUT 分解案例，黑屏要拆到 A/B/C 三个 LUT 理解，不能只看最终 Image。
- Pass / 状态结构：Common 定义 `tLUTRes=256x64`、`msLUTRes=32x32`、`skyLUTRes=200x200`、Rayleigh/Mie/ozone 系数和 LUT 查询函数。Buffer A 生成 Transmittance LUT，`getSunTransmittance` 40 步积分 extinction；Buffer B 生成 multiple-scattering LUT，半球方向 8x8 采样并使用 `psi = lum/(1-f_ms)` 近似多重散射；Buffer C 生成 sky-view LUT，`raymarchScattering` 查 A/B 积分天空视图。Image 查询 sky LUT、叠 sun bloom、transmittance、Jodie Reinhard tonemap 和 gamma。
- 资源判断：没有模型或媒体资源；核心依赖多 buffer LUT 尺寸、pass 顺序和 `iChannelResolution`。静态能力 认为 buffer 支持，但本条仍需要中间 LUT 可视化验证。
- 调试建议：最终黑屏应先定位哪个 LUT 为空或尺寸映射错误；直接调 Image pass 没意义。补图时分别导出 Buffer A/B/C 热力图和 Image。
- 教学拆分：可拆成“production sky LUT decomposition”“multi-scattering LUT approximation”“sky-view LUT debug checklist”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“自然与环境 / 天空与大气 / 大气散射”，不是“图像后处理 / Bloom_Glow”。Bloom、tone map 和 gamma 只是最终输出环节；这个 shader 的主体是 Hillaire 2020 风格的大气 LUT 架构：Transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终查表合成。

技术标签保留“体积渲染”“多 Pass 管线”“色调映射”“Bloom_Glow”“本地预览受限”。移除“优化/Code Golf”和普通地形水体主题：源码结构是生产天空近似，并非短代码压缩，也不是地形或水体案例。`raymarchScattering` 是大气积分，不应按普通 SDF 形体教学来讲。

教学定位：这条是“大气渲染架构”案例。读者应从 LUT 分解读起：Buffer A 解释太阳透射，Buffer B 解释多重散射近似，Buffer C 解释 sky-view 参数化，Image 只负责查询与后期。它也适合作为本地 viewer 的多 buffer LUT 调试样本，质量审计时要先看 A/B/C 中间结果。
