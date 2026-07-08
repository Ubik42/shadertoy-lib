# Volumetric 3D fluid

```yaml
id: wlG3RW
name: Volumetric 3D fluid
author: tmst
source_url: https://www.shadertoy.com/view/wlG3RW
local_folder: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid
thumbnail: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_3d_fluid_cubemap
draft_source: curation/generated/shaders/wlG3RW-Volumetric_3D_fluid.md
```

## 视觉判断

缩略图显示一个半透明体素盒中的橙紫色烟火/流体体积，底部有亮白热源或注入区域，外侧能隐约看到室内环境背景。视觉主体是 128^3 体素流体的密度/速度/涡量体渲染，不是行星、星云或建筑场景。

原始标签包括：fire, fluid, volumetric, vorticity。

原始描述线索：- Single pass fluid simulation on 128x128x128 voxels (references: see top of "Cube A") - Hit space to clear the density, mouse drag to change viewing position - Not perfect, but I guess it's interesting as is!

当前没有本地 render sample，视觉判断以缩略图、metadata 和源码为准。后续应补一组默认体渲染截图和 Space 清空后的对比图。

## 代码理解

这是 cubemap feedback 做 3D 体素流体的案例。Common 的 `vcubeFromLMN` / `lmnFromVCube` 把 128x128x128 体素域和多个数据 page 映射到 cubemap face 上；Cube A 是模拟 pass，Image 是体渲染 pass。

Cube A 里 `doPage1` 保存速度和密度，执行密度平滑、对流、粘性、压力修正、vorticity confinement 和 `addSource` 注入；`doPage2` 用中心差分计算 curl。Space 键清空密度，鼠标用于调整观察角度。

Image pass 用 `boxClip` 找体素盒入口/出口，`march` 在盒内逐步采样速度、密度和 curl，用 `colormapInferno` 把速度/涡量映射成橙紫色体积，并做前向 alpha 累积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 1:keyboard /presets/tex00.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |

## 重写简介

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

## 可复用技巧

- 3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。
- 把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。
- vorticity confinement 对烟火/火焰体积的视觉活性很关键。
- 体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

## 局限

- 当前缺本地 render sample，必须补默认状态、清空状态和不同观察角度截图。
- cubemap page 映射和帧反馈耦合很强，移植到普通 renderer 时需要重写数据布局。
- 这是视觉流体实验，不是高精度 Navier-Stokes 工程解算器。
- thumbnail: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是用 cubemap 存 128x128x128 体素的 3D 流体模拟与体渲染。Cube A 是模拟 pass，Image pass 是体素 raymarch 渲染。
- 关键实现：Common 里 `vcubeFromLMN` / `lmnFromVCube` 把 128 个切片映射到 1024x1024 cubemap face，并把数据组织成多个 page。Cube A 的 page 1 存速度和密度，page 2 存 curl；`doPage1` 做密度平滑、对流、粘性、压力修正、vorticity confinement 和源注入，`doPage2` 用中心差分计算 curl。
- 渲染与交互：Image pass 用 `boxClip` 找体素盒入口，`march` 最多 800 步逐 voxel 前进，按速度/密度或 curl 选择 inferno colormap 并做前向 alpha 累积。Space 键清空密度，鼠标拖动改变观察角度。
- 学习价值：适合作为“把 3D 体素场塞进 cubemap feedback”的工程案例。后续研究 3D fluid、vorticity confinement、体素页映射、体渲染步进和交互相机时优先索引。

## 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是体素盒中的橙紫色烟火/流体体积，不是行星或星云；旧机器草稿里的 space/planet 归类不应继续参与摘要。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或“体积火焰/流体”，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。
- 源码证据：`vcubeFromLMN` / `lmnFromVCube` 映射 128^3 体素数据；`doPage1` 更新速度、密度、粘性、压力和 vorticity confinement；`doPage2` 计算 curl；Image 用 `boxClip` 和 `march` 做体素盒 raymarch，并用 `colormapInferno` 可视化速度/涡量。
- 运行能力：依赖 cubemap feedback、keyboard 和交互相机；当前缺本地 render sample，应补体素盒默认帧、Space 清空帧和旋转视角样张。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wlG3RW-Volumetric_3D_fluid.md`
- Local folder: `assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid`
- Thumbnail: `assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg`
