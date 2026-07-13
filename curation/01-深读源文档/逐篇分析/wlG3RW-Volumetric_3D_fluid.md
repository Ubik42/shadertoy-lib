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
manual_focus: cubemap_voxel_fluid_volume_rendering
```

## 简介

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

## 视觉理解

缩略图显示一个半透明体素盒中的橙紫色烟火/流体体积，底部有亮白热源或注入区域，外侧能隐约看到室内环境背景。视觉主体是 128^3 体素流体的密度/速度/涡量体渲染，不是行星、星云或建筑场景。

原始标签包括：fire, fluid, volumetric, vorticity。

原始描述线索：- Single pass fluid simulation on 128x128x128 voxels (references: see top of "Cube A") - Hit space to clear the density, mouse drag to change viewing position - Not perfect, but I guess it's interesting as is!

当前没有本地样张，视觉判断以缩略图、metadata 和源码为准。后续应补一组默认体渲染截图和 Space 清空后的对比图。

## 代码理解与教学拆解

### 当前代码阅读

这是 cubemap feedback 做 3D 体素流体的案例。Common 的 `vcubeFromLMN` / `lmnFromVCube` 把 128x128x128 体素域和多个数据 page 映射到 cubemap face 上；Cube A 是模拟 pass，Image 是体渲染 pass。

Cube A 里 `doPage1` 保存速度和密度，执行密度平滑、对流、粘性、压力修正、vorticity confinement 和 `addSource` 注入；`doPage2` 用中心差分计算 curl。Space 键清空密度，鼠标用于调整观察角度。

Image pass 用 `boxClip` 找体素盒入口/出口，`march` 在盒内逐步采样速度、密度和 curl，用 `colormapInferno` 把速度/涡量映射成橙紫色体积，并做前向 alpha 累积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap /media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 1:keyboard /presets/tex00.jpg<br>0:cubemap /media/a//media/previz/cubemap00.png | 0:4dX3Rr |

### 教学拆解建议

- 先讲存储：`vcubeFromLMN(page,lmn)` 把 `128^3` 体素切成 8x8 slice atlas，再分布到 cubemap face；`lmnFromVCube()` 是反向映射。理解这一步后，Cube A 才不是“神秘 cubemap”，而是一个 3D 数组。
- 再讲模拟页：page 1 的 `vec4` 存速度 `xyz` 和密度 `w`，page 2 存 curl。`doPage1()` 更新密度、速度、粘性、压力修正、vorticity confinement 和源注入；`doPage2()` 用中心差分从速度场计算 curl。
- 再讲交互：Space 直接清空密度，两个 `addSource()` 在体素盒中持续注入密度和速度，鼠标只改变 Image pass 的观察角度。
- 最后讲渲染：Image pass 用 `boxClip()` 找盒子入口出口，`march()` 逐 voxel 前进，读取 density/speed/curl，用 `colormapInferno()` 和前向 alpha 合成把模拟状态变成橙紫体积。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

学习要点：
- 3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。
- 把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。
- vorticity confinement 对烟火/火焰体积的视觉活性很关键。
- 体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

练习方向：
- 第一阶段复刻体素到 cubemap 映射。实现 `vcubeFromLMN/lmnFromVCube`，用调试颜色显示 page、slice、voxel 坐标、cubemap face 和 atlas 位置，确认 `128^3` 体素不是神秘纹理而是可寻址 3D 数组。
- 第二阶段只做 cubemap feedback 读写回环。Cube A 分开保存速度/密度 page 和 curl page，不做模拟，只写入坐标/测试图案并下一帧读回。先排除 page 错位、slice 反转和反馈顺序错误。
- 第三阶段逐项加入模拟。按源注入、密度平滑、对流、粘性、压力修正的顺序增加 `doPage1` 逻辑，每加一项都切到速度、密度和压力调试视图观察稳定性。
- 第四阶段计算 curl 与涡量补偿。实现 `doPage2` 中心差分 curl，再把 vorticity confinement 加回速度场，比较有无涡量补偿时烟火体积的卷曲、扩散和能量保持。
- 第五阶段构建体渲染。Image pass 用 `boxClip` 找体素盒入口出口，逐 voxel march，分别渲染 density、speed、curl 三种体积视图，再接 inferno 色表和前向 alpha 累积。
- 第六阶段记录交互与边界。测试 Space 清空、源注入位置、鼠标旋转和不同步长；文档中把它定位为“3D 体素状态塞进 cubemap feedback”的工程案例，不按星云或普通火焰贴图理解。
- 增加 cubemap voxel atlas inspector。显示 page、face、slice、lmn、uv 和回读值，帮助读者确认 `128^3` 体素如何塞进 cubemap feedback。
- 做模拟项剥离。source 注入、advection、viscosity、pressure correction、vorticity confinement、curl page 六版分别输出 density、velocity 和 curl。
- 建体渲染调试面板。boxClip 入口出口、march 步数、density、speed、curl、inferno colormap、alpha 累积逐项显示。
- 做交互状态对照。默认注入、Space 清空、鼠标旋转、不同步长和不同 colormap 的截图队列，补足当前缺本地样张的问题。
- 前端展示建议：提供 voxel-atlas viewer、simulation-term toggles、volume-raymarch inspector、clear/rotate replay、cubemap capability badge 和“视觉流体非工程 CFD”提示。

## 其他信息

### 可复用技巧

- 3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。
- 把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。
- vorticity confinement 对烟火/火焰体积的视觉活性很关键。
- 体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

### 局限

- 当前缺本地样张，必须补默认状态、清空状态和不同观察角度截图。
- cubemap page 映射和帧反馈耦合很强，移植到普通 renderer 时需要重写数据布局。
- 这是视觉流体实验，不是高精度 Navier-Stokes 工程解算器。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是用 cubemap 存 128x128x128 体素的 3D 流体模拟与体渲染。Cube A 是模拟 pass，Image pass 是体素 raymarch 渲染。
- 关键实现：Common 里 `vcubeFromLMN` / `lmnFromVCube` 把 128 个切片映射到 1024x1024 cubemap face，并把数据组织成多个 page。Cube A 的 page 1 存速度和密度，page 2 存 curl；`doPage1` 做密度平滑、对流、粘性、压力修正、vorticity confinement 和源注入，`doPage2` 用中心差分计算 curl。
- 渲染与交互：Image pass 用 `boxClip` 找体素盒入口，`march` 最多 800 步逐 voxel 前进，按速度/密度或 curl 选择 inferno colormap 并做前向 alpha 累积。Space 键清空密度，鼠标拖动改变观察角度。
- 学习价值：适合作为“把 3D 体素场塞进 cubemap feedback”的工程案例。后续研究 3D fluid、vorticity confinement、体素页映射、体渲染步进和交互相机时优先索引。

### 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是体素盒中的橙紫色烟火/流体体积，不是行星或星云；早期自动摘要里的 space/planet 归类不应继续参与摘要。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或“体积火焰/流体”，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。
- 源码证据：`vcubeFromLMN` / `lmnFromVCube` 映射 128^3 体素数据；`doPage1` 更新速度、密度、粘性、压力和 vorticity confinement；`doPage2` 计算 curl；Image 用 `boxClip` 和 `march` 做体素盒 raymarch，并用 `colormapInferno` 可视化速度/涡量。
- 运行能力：依赖 cubemap feedback、keyboard 和交互相机；当前缺本地样张，应补体素盒默认帧、Space 清空帧和旋转视角样张。
- 教学定位：放在“3D 体素状态如何塞进 2D/cubemap 资源”小节。它的重点是数据布局和反馈更新，不是星云、行星或普通屏幕空间火焰。
