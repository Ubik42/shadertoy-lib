# Castaway

```yaml
id: wt3XDj
name: Castaway
author: P_Malin
source_url: https://www.shadertoy.com/view/wt3XDj
local_folder: assets/love-top-1000/000150-wt3XDj-Castaway
thumbnail: assets/love-top-1000/000150-wt3XDj-Castaway/thumbnail.jpg
render_sample: artifacts/render-samples/wt3XDj-Castaway.png
deep_status: reviewed_visual_and_code_castaway_coastal_scene
```

## 简介

Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。

## 视觉理解

本地截图是明亮海滩视角：前景沙滩、浅水、远处海平面和云层天空构成宽银幕画面，太阳反射在海面上形成一条亮带。它不是简单海面 shader，而是带相机状态、地形、岸线泡沫、水下折射和景深后处理的完整海滩场景。

应归入 water-terrain-nature、volumetric-clouds、lighting-materials、postprocessing、multi-pass-feedback 和 interaction-game-ui；musicstream 只作为海浪环境声记录，不作为画面生成主分类。

## 代码理解与教学拆解

### 当前代码阅读

Common 提供相机、hash/noise、天空、地形高度和岩石/沙地采样。Buffer A 是状态 pass，只写 buffer 第一行：保存 CameraState、FlyCamState 和 WanderCamState。默认 WanderCam 会沿岸边游走、坐下/起身、轻微抖动镜头；按空格可切换 FlyCam，并用 WASD、鼠标和 Shift 控制移动。

Buffer C 是主渲染 pass。水面高度由 `Water_GetWaves` 多 octave 波形、`GetShorelineWaves` 岸线波和 terrain 高度共同决定。`Map_Trace` 在高度场中找地面或水面命中，`Map_GetNormal` 用高度差分求法线。天空来自 `TraceSky` 的天空渐变和云层采样，地形来自岩石纹理和程序细节。

命中水面时，代码计算水深相关的 extinction、折射到海床的位置、caustics、inscatter、foam map 和 Fresnel 反射。靠岸处泡沫会提高 roughness、降低透明度并扰动法线；命中沙地时根据水位历史和高度生成湿沙区域。Image pass 读取 Buffer C 的颜色和深度，按相机焦平面做圆形景深采样、暗角、曝光和 gamma。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。

学习要点：
- 这条是完整海岸自然场景案例，重点是相机状态、地形、浅水、岸线泡沫、湿沙、云层和景深的组织。
- Buffer A 用少量固定像素保存 WanderCam/FlyCam 状态，支持自动漫游和键鼠交互两种阅读方式。
- Buffer C 将地形高度、岸线波、水面高度和海床折射放在同一主渲染 pass 中协调。
- 岸线泡沫由水面高度与地形高度差驱动，比纯噪声泡沫更能贴合海岸边界。
- 透明浅水拆成海床漫反射、caustics、extinction、inscatter、Fresnel 和湿沙反射，Image pass 再用深度做 DOF。

练习方向：
- 第一阶段读相机状态。画出 Buffer A 第一行状态像素，分别固定 WanderCam 与 FlyCam，在同一地点输出位置、朝向、焦点和模式，确认自动漫游与键鼠交互如何共享状态。
- 第二阶段拆海岸高度关系。分阶段显示 terrain height、water height、shoreline wave、二者差值和 foam mask，理解岸线泡沫为什么必须同时看水面和地形。
- 第三阶段做透明浅水最小版。把海床漫反射、折射偏移、Fresnel 反射、extinction、inscatter、caustics 和泡沫 roughness 做成开关，逐层恢复浅水读感。
- 第四阶段加入湿沙与潮线。用上一时刻水位、浪线位置或高度差估算湿沙 mask，比较干沙、湿沙、薄水覆盖和泡沫残留下的高光变化。
- 第五阶段恢复天空与后期。单独输出云层天空、主渲染颜色、深度、DOF 前后、暗角、曝光和 gamma，说明 Image pass 为什么需要 Buffer C 的深度。
- 第六阶段固定一个教学视角。关闭相机漫游，只保留稳定海岸构图，再逐项打开水、沙、泡沫、天空和 DOF，避免学习时被镜头运动掩盖材质关系。固定视角版本也更适合前端对比截图。
- 第七阶段做海洋/海岸边界对照。把同一套水面材质放到无地形开阔海面，再放回有沙滩高度差的海岸，观察泡沫、浅水颜色和湿沙为什么必须依赖岸线几何。它不是单纯的海面 shader，而是海岸场景组织案例。
- 第八阶段写工程拆解。把学习重点归到相机状态 buffer、海岸高度组织、浅水材质和景深后期；musicstream 是页面环境声元数据，视觉源码未采样。索引里应把它标为多 pass 海岸场景，不要只塞进水面或天空单类。

## 其他信息

### 可复用技巧

- 状态 buffer 只写少量像素即可保存相机、自动漫游和交互控制。
- 岸线泡沫可以由水面高度和地形高度差驱动，比单纯噪声更稳定。
- 水下颜色可以拆成海床漫反射、caustics、extinction 和 inscatter。
- 湿沙反射可由上一时刻水位高度估算，做出浪退后的高光。
- 主渲染 pass 输出深度，最终 pass 就能做景深和镜头后处理。

### 局限

- SoundCloud 海浪声输入没有本地可解码镜像，但源码未采样该通道；当前预览的画面不依赖海浪声。
- 默认截图只覆盖 WanderCam，不覆盖 FlyCam 的键盘/鼠标交互。
- 水面是高度场加折射近似，不处理真正浪花粒子或飞溅。
- 源码整体许可证未在本地文件中明确标注，Common 中包含 CC0/MIT 来源片段，复用时需要保留来源链接并核对限制。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/wt3XDj-Castaway.png`
- 本地源码：`assets/love-top-1000/000150-wt3XDj-Castaway/common.glsl`、`buffer_a.glsl`、`buffer_c.glsl`、`image.glsl`
- 输入资源：`buffer` x5、`texture` x2、`keyboard` x1、`musicstream` x1；musicstream 当前只作为页面环境声元数据记录。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、键鼠/FlyCam 交互、多 pass 自然场景、体积云/海水/地形综合技术价值；需要确认海浪声是否参与画面。
- Pass / 状态结构：Common 放相机、keyboard、云、环境光、地形高度和采样工具。Buffer A 保存 `CameraState`、`FlyCamState`、`WanderCamState`，空格切换 FlyCam，WASD/Shift/鼠标更新移动，默认 WanderCam 会沿岸线自动游走。Buffer C 读取相机和岩石纹理，`Water_GetWaves`、`GetShorelineWaves`、terrain height 共同决定水面/岸线，随后计算天空云、地形、浅水折射、caustics、foam、Fresnel、wet sand 和深度。Image 读取 Buffer C 颜色/深度与 Buffer A 相机状态，做 DOF、暗角、曝光和 gamma。
- 资源判断：没有模型资源。Image ch2 声明了外部海浪 musicstream，但源码中没有实际采样该通道；海浪声缺失主要影响原页面听感，不影响本地画面。真实视觉资源是岩石/噪声 texture、状态 buffer 和程序水体地形。
- 预览边界：默认截图覆盖 WanderCam 的一个时间点，未覆盖 FlyCam 输入、不同潮线位置和 DOF 焦平面变化。
- 调试建议：导出 WanderCam/FlyCam 两组相机状态，补岸线泡沫、浅水折射、天空云和 DOF 的分阶段截图；知识库拆“海岸高度场组织”“岸线泡沫与湿沙”“状态 buffer 驱动相机模式”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为完整海岸自然场景、浅水透明材质和相机状态 buffer 的重点案例。缩略图确认它的主轴是宽银幕海滩、低角度阳光、云层和岸线浪，而不是音频驱动效果。
- 技术定位：Buffer A 管理 WanderCam / FlyCam 状态；Buffer C 组合地形高度、岸线波、浅水折射、foam、caustics、Fresnel、湿沙和云天空；Image 用 Buffer C 的颜色/深度做 DOF、曝光、暗角和 gamma。
- 运行依赖判断：Image ch2 的 musicstream 没有被采样，真实视觉依赖是岩石/噪声纹理、键鼠输入、状态 buffer 和程序水体/地形；没有模型资源。
- 学习拆解建议：先固定 WanderCam 与 FlyCam 两种状态，再分阶段输出水面高度、地形高度差、foam mask、折射海床、caustics 与 DOF 前后对比，用它解释“海岸线”比“无限海面”多出的技术组织成本。
