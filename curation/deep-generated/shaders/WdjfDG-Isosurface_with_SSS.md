# Isosurface with SSS

```yaml
id: WdjfDG
name: Isosurface with SSS
author: tmst
source_url: https://www.shadertoy.com/view/WdjfDG
local_folder: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS
thumbnail: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_isosurface_sss_cubemap
draft_source: curation/generated/shaders/WdjfDG-Isosurface_with_SSS.md
```

## 视觉判断

画面是半透明的青绿色 Mandelbulb/体积等值面，像被内部光照穿透的烟雾雕塑。表面不是硬质实体，而是带 subsurface scattering 的 level surface：背光处会透出内部吸收后的颜色，边缘有轻微景深/模糊感。

原始描述明确说明：第一 pass 计算光穿透到每个 voxel，第二 pass 命中 level surface 并发射那部分光。输入键包括 A/S/D/F，用于 SSS debug、禁用 SSS、法线 debug、深度 debug。

## 代码理解

这是 Common + Cube A + Buffer A + Buffer B + Image 的复杂体数据 shader。Common 里先定义 128^3 voxel 的打包方式：三个 page，每个 page 占 cubemap 的两个 face，每个 face 用 8x8 个 128x128 切片。`vcubeFromLMN()` / `lmnFromVCube()` 负责 world/voxel/cubemap 之间转换。

密度由 `fDensity()` 生成：当前启用的是 Mandelbulb distance estimation，`distanceEstimation()` 迭代 8 次，最后用 `smoothstep(0.1, -0.1, dRaw)` 转成体密度。Cube A 写两类数据：page 1 存密度，page 2 用 `march()` 从 voxel 朝光源积分，得到光穿透量 `lightAmount`。

Buffer A 读取 keyboard：A 只看 SSS，S 禁用 SSS，D 显示法线，F 显示深度/blur mask。正常情况下它调用 `mainRender()`：相机自动绕物体运动或由鼠标控制，`hitSurface()` 在体盒中步进寻找 `density > D_SURF` 的等值面，再用二分细化命中点。命中后用 `getNormalInterp()` 求密度梯度法线，用 `getLightInterp()` 从 cubemap page 2 三线性采样光穿透量，最后混合 SSS 颜色、Schlick 反射和 Blinn specular。

Buffer B 对 Buffer A 做竖向 blur；Image pass 再横向 blur，并根据 Buffer A alpha 中的 blur amount 混合清晰图和模糊图，形成简单景深/柔化。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:cubemap sky cubemap<br>0:cubemap Cube A<br>2:buffer Buffer A<br>3:buffer Buffer B | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Cube A | cubemap | `cubemap.glsl` | 0:cubemap self-feedback/previz cubemap | 0:4dX3Rr |
| Buffer A | buffer | `buffer_a.glsl` | 2:cubemap sky cubemap<br>1:keyboard `/presets/tex00.jpg`<br>0:cubemap Cube A | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer Buffer A | 0:XsXGR8 |

## 重写简介

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

## 可复用技巧

- cubemap face 可被当作 3D voxel page 存储，适合在 Shadertoy 中实现体数据缓存。
- 先把密度和 light penetration 分 page 存储，再由最终渲染 pass 查询，可分摊复杂体积分。
- `density > threshold` 的 level surface 命中后用二分细化，能得到比固定步长更稳定的表面。
- 用键盘切换 only SSS / no SSS / normal / depth，是复杂材质调试的好模式。

## 局限

- 本地预览标记为 `visual-only`，因为 cubemap feedback、page packing、keyboard debug 和多 buffer blur 都需要样本级验证。
- 128^3 voxel + 150 步 light march 的成本较高，实时性依赖 Shadertoy 的 cubemap pass 行为。
- 目前密度函数写死为 Mandelbulb；替换成其他体数据需要同时考虑 density、normal 和 light page。

## 后续复查重点

- 专门验证 Cube A page 1/page 2 是否在本地 renderer 中正确更新。
- 按 A/S/D/F 做一轮 debug 截图，补充到前端交互说明。
- 把 cubemap voxel packing 和 SSS light penetration 作为独立知识条目拆出来。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WdjfDG-Isosurface_with_SSS.md`
- Local folder: `assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS`
- Thumbnail: `assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg`
