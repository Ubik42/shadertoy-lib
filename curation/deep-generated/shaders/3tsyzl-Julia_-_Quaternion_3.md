# Julia - Quaternion 3

```yaml
id: 3tsyzl
name: Julia - Quaternion 3
author: iq
source_url: https://www.shadertoy.com/view/3tsyzl
local_folder: assets/love-top-1000/000158-3tsyzl-Julia_-_Quaternion_3
render_sample: artifacts/render-samples/3tsyzl-Julia_-_Quaternion_3.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是一个奶油色、珊瑚状的四元数 Julia 分形雕塑，主体像被切开的多孔岩块，表面有环状纹理和柔和间接光。边缘有少量蓝色细管/阴影延伸，整体比早期 quaternion Julia 更像一个经过 path tracing 调色的艺术品。

## 代码理解

两 pass 结构。Buffer A 完成实际渲染并把颜色和深度写入 buffer，Image pass 只读取 Buffer A 做调色、gamma 和 vignette。源码说明它是 `f(z)=z^3+c` 的四元数 Julia 集，用于 Geodes 视频开场，并通过减少 GI bounce 与 temporal reprojection 保持实时。

`map(p)` 把三维点扩成四元数 `vec4(p,0)`，循环最多 `kNumIte=200` 次执行 `z = qCube(z) + kC`。同时维护导数长度平方 `dz2`，用 `0.25*log(m2)*sqrt(m2/dz2)` 得到分形距离估计。开启 `TRAPS` 时还计算 orbit trap，把实际距离与 `length(z.xz-vec2(0.45,0.55))-0.1` 取 min，形成表面孔洞/纹路；开启 `CUT` 时用 `max(d,p.y)` 切掉一部分结构。

`raycast` 先裁剪到 bounding sphere 和下方 clipping plane，再用距离估计 march。因为 orbit trap 后距离场不够理想，步长被限制到 `min(res.x,0.01)` 并乘随机因子，减少条纹。命中后 `calcNormal` 使用 tetrahedral SDF 差分。

`render` 是简化 path tracer，最多 `kNumBounces=3` 次。每次命中后用 `colorSurface` 根据迭代次数 `tn.y` 和位置给表面上色，然后用 cosine hemisphere 采样下一条漫反射射线。Buffer A 还把上一帧相机矩阵存进左下 3 个像素，并用当前命中点投影回上一帧屏幕位置，以 `mix(old,new,0.06)` 做时间累积降噪。

## 重写简介

一个带时间重投影的四元数 Julia path tracing shader。它用 `z^3+c` 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。

## 可复用技巧

- 四元数分形距离估计需要同步传播导数长度，不能只迭代位置。
- orbit trap 可直接参与距离场，制造被切开的纹理/孔洞。
- 在 buffer 低像素区域保存相机矩阵，是 Shadertoy temporal reprojection 的实用做法。
- 对高噪声 path tracing，可用世界点重投影回上一帧做 IIR 累积。

## 局限

- Image pass 源码包含严格限制声明，本条仅作为个人理解资料，不作为训练候选。
- 时间累积依赖连续帧；单张截图只代表收敛过程中的某一帧。
- orbit trap 改动距离场后需要保守步进，性能成本较高。
