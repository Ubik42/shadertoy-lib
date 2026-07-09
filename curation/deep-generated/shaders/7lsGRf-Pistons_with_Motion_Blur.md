# Pistons with Motion Blur

```yaml
id: 7lsGRf
name: Pistons with Motion Blur
author: bad_dreams_
source_url: https://www.shadertoy.com/view/7lsGRf
local_folder: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur
thumbnail: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_audio_motion_blur
draft_source: curation/generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md
```

## 视觉判断

画面是金属活塞/曲柄机构的程序化 3D 展示，多个机械部件沿 z 方向重复排列。由于 shader 在一个 frame 的快门时间内采样多次，活塞运动形成真实三维运动模糊，而不是简单屏幕后处理拖影。背景使用 cubemap，金属表面有反射、AO 和 tone mapping。

原始描述提示可点击拖拽旋转场景，暂停后还能从不同角度观察 3D motion blur。原始标签包括：sound, motionblur, piston。

## 代码理解

这是 Common + Image + Sound 的 shader。Image pass 负责机械 SDF 和时间采样运动模糊，Sound pass 负责同步机械冲击/噪声。

关键路径：

- Common pass 提供 `getCamAngle()`、旋转 `erot()`、smooth CSG、box/cylinder/round cone/segment 距离函数、cubemap tone mapping 等基础工具。
- `partDistance(point, initialAngle, worldTime)` 构造单个 piston/cam assembly：凸轮、外壳、支柱、关节、连杆、活塞头和切割孔洞都用 SDF/CSG 写出。
- `sceneDistance(point, worldTime)` 沿 z 方向重复 piston 部件，并把它限制在一个容器盒里。
- `intersect()` 先用 `boxIntersect()` 做包围盒裁剪，再 sphere trace 机械距离场；`sceneNormal()` 用 tetrahedral 采样求法线。
- `sceneColor(uv, worldTime)` 根据鼠标旋转相机，做最多 `maximumBounces = 2` 次反射/命中着色，背景取 cubemap，材质用 occlusion、法线和反射组合。
- `temporalSample(coord, worldTime)` 是运动模糊核心：`temporalSamples = 16`，每个像素在 `iTimeDelta` 快门区间内多次调用 `sceneColor()`，并结合 MSAA offsets 和 bluenoise jitter。
- Sound pass 的 `mainSound()` 也调用 `getCamAngle()`，用 `sin(camAngle)`、hash 噪声和随时间增加的 ramp 生成左右声道一致的机械冲击噪声。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap `/media/a/793a...png`<br>1:texture `/media/a/cb49...png` | 0:4dfGRr |
| Sound | sound | `sound.glsl` | - | - |
| Common | common | `common.glsl` | - | - |

## 重写简介

一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 `temporalSample()` 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。

## 可复用技巧

- 真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。
- 机械结构适合用 SDF smooth union / subtraction / intersection 组合，能快速得到圆角、关节和杆件。
- 视觉动画与声音可以共用一个时间函数，如这里的 `getCamAngle()`，保证节奏一致。
- 把 MSAA offsets 合并进 temporal sampling，可以在已有多时间采样成本上顺带抗锯齿。

## 局限

- 16 次 temporal samples 成本较高，低端设备或高分辨率下压力明显。
- Sound pass 只生成简单冲击/噪声，不是完整机械声学模拟。
- 本地视觉预览如果不启用 sound pass，只能验证图像和运动模糊，不能验证声音输出。

## 后续复查重点

- 本地预览检查拖拽旋转、暂停观察和 motion blur 稳定性。
- 把 `temporalSample()` 做成“快门时间运动模糊”专题示例。
- 在前端查看器里给 sound pass 条目增加音频可播放/不可播放状态提示。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md`
- Local folder: `assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur`
- Thumbnail: `assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur/thumbnail.jpg`

## 二次复查记录

这篇的教学价值在于它没有把运动模糊当成屏幕后期，而是把快门时间内的几何状态真实重算。`partDistance` 用 SDF/CSG 搭出一个活塞单元：凸轮、外壳、立柱、关节、连杆、杆座、活塞头和切割孔洞都围绕 `getCamAngle(initialAngle, worldTime)` 改变；`sceneDistance` 再沿 z 重复这个单元，并用邻近盒体和容器限制空间。机械运动首先是距离场本身随时间变化。

`sceneColor` 负责单个时间点的渲染：相机可由鼠标旋转，射线先过包围盒，命中后取 tetrahedral 法线和 AO，最多做 2 次反射，背景来自 cubemap。它不是完整 PBR，但金属感来自反射 bounce、环境图和遮蔽共同作用。对机械 SDF 学习者来说，值得关注 smooth union/intersection/subtraction 如何让关节、杆件和圆角连接更自然。

`temporalSample` 是核心小课题：它取 `iTimeDelta` 作为 shutterTime，将同一像素在快门区间内采 16 次，每次使用 blue noise + golden ratio jitter 改变采样时间，并顺带使用 16 个 MSAA offset。最终颜色是 16 次完整 `sceneColor` 的平均。它展示了真实时间采样运动模糊的成本和收益：画面可信，但相当于把主渲染乘以 16，适合少量高价值机械/高速对象，不适合随便套到所有复杂场景。

## 质量审计记录

- 分类确认：保持在 `geometry.sdf-primitives-composition` 下可用，但教学书里应突出“机械 SDF + 快门时间运动模糊 + Sound pass”。它不是单纯活塞建模案例。
- 技术可信度：现有分析准确识别 `partDistance` 机械构造、`sceneColor` 反射着色、`temporalSample` 多时间采样和 Sound pass。需要明确运动模糊来自重复渲染不同时间点，而不是后处理 smear。
- 学习价值：适合作为高级运动模糊章节样例。读者可以理解真实 temporal blur 的成本模型：主渲染复杂度几乎按采样数倍增，但高速机械运动的可信度也明显提升。
- 对照关系：可和屏幕空间拖影、TAA 抖动、普通 SDF 机械模型对照。它补充的是“同一像素在快门区间重算几何状态”这条更物理的实现路径。
