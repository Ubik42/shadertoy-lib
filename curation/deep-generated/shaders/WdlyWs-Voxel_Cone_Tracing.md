# Voxel Cone Tracing

```yaml
id: WdlyWs
name: Voxel Cone Tracing
author: Mathis
source_url: https://www.shadertoy.com/view/WdlyWs
local_folder: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing
thumbnail: assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_cone_tracing
draft_source: curation/generated/shaders/WdlyWs-Voxel_Cone_Tracing.md
```

## 视觉判断

画面是一个小型体素化室内场景：棋盘式发光墙、墙体和地面球体在房间角落里产生柔和的间接照明、阴影和镜面反射。缩略图能看到典型 voxel cone tracing 的效果：亮色墙面把绿色光泄到附近表面，球体和地面保留高光。

原始标签包括：global, illumination, light, voxel, cone, tracing。它适合作为“在 Shadertoy 里用 cubemap 伪装 3D voxel volume”的工程参考。

## 代码理解

这是 Common + Buffer A + Cube A + Image 的多 pass shader。Common 定义 SDF 场景、材质编号和相机辅助函数；场景里有地面、墙、棋盘发光面、旋转发光盒、重复球体和 glossy plane。`TraceRay()` 仍然用 SDF raymarch 找第一交点。

Buffer A 不是画面缓存，而是状态缓存：前几个像素存鼠标、视角向量、玩家位置和太阳方向。它读取 keyboard 纹理，`WASD` 移动，Shift 加速，`,` / `.` 调整太阳角度，鼠标拖动改视角。

Cube A 把 SDF 场景写成 64x40x64 体素和一组 mipmap。`mainCubemap()` 只在 cubemap 的正 z 面中打包数据：低区域是 LOD0，高区域是逐级 mip。Image pass 通过 `SampleMip0..5()` / `VoxelFetch()` 读取这个体素 mipmap，并用 `Cone()`、`Cone60()` 沿若干方向做 cone tracing，近似反射、漫反射间接光和天空补光。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap Cube A/previz cubemap<br>0:buffer Buffer A<br>2:texture noise/blue-noise texture | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |
| Cube A | cubemap | `cubemap.glsl` | 3:cubemap self-feedback/previz cubemap<br>0:buffer Buffer A | 0:4dX3Rr |

## 重写简介

一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。

## 可复用技巧

- 用 cubemap 的 2D face 打包 3D 体素切片，可以绕开普通 2D buffer 不方便表达体数据的问题。
- 先 SDF raymarch 命中表面，再按材质分支选择 emissive、glossy reflection 或 diffuse cone tracing。
- 把相机/太阳状态写进 Buffer A 前几个像素，能让复杂 pass 共享交互状态。
- 多级 `VoxelFetch()` 让远距离 cone 采样天然变粗，减少锯齿和采样成本。

## 局限

- 本地预览能力标记为 `visual-only`，因为该 shader 依赖 cubemap feedback、键盘交互和部分 previz cubemap 资源；实际质量需要专门抽检。
- 体素分辨率固定为 64x40x64，细节和漏光都受这个离散化限制。
- 代码和 pass 组织偏实验性，扩展场景时要同步维护 SDF、voxel packing、mip layout 和 cone sampling。

## 后续复查重点

- 做一次本地实时预览验证，确认 cubemap self-feedback 和 mip 区域是否按 Shadertoy 语义更新。
- 把 cubemap face 的 voxel/mipmap 布局画成示意图，便于 AI 检索时解释。
- 与 GI、voxelization、cone tracing、SDF scene storage 条目建立交叉引用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdlyWs-Voxel_Cone_Tracing.md`
- Local folder: `assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing`
- Thumbnail: `assets/love-top-1000/000127-WdlyWs-Voxel_Cone_Tracing/thumbnail.jpg`
