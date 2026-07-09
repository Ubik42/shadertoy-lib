# Gas Giant!

```yaml
id: llj3zV
name: "Gas Giant!"
author: HamzaHutchinson
source_url: https://www.shadertoy.com/view/llj3zV
local_folder: assets/love-top-1000/000170-llj3zV-Gas_Giant_
render_sample: artifacts/render-samples/llj3zV-Gas_Giant_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是星空中的暗色气态巨行星，边缘有一圈背光辉光，行星表面有横向条带和涡旋纹理。整体是低照度太空镜头，星点和 lens flare 负责补光。

## 代码理解

单 Image pass，输入一张纹理作为条带色源。相机由 `doCamera` 构造 look-at 矩阵，默认绕单位球缓慢旋转，也可由鼠标控制。`doCastSphere` 做解析 ray-sphere 求交，命中单位球后用法线位置生成球面 UV：`atan(pos.x,pos.z)` 和 `asin(pos.y)`。

行星材质在 `doMaterial` 中完成。`map` 把球面 UV 拉成横向条带，`field` 用 3D noise 的有限差分生成类似流场的二维位移，`distort` 多次沿流场迭代扰动坐标，再采样纹理颜色并乘以 fbm，得到流动的大气带。`doLighting` 使用星光方向做 diffuse，并在背光边缘叠加类似 forward scattering 的高光。背景用方向向量投影到近似 cubemap 平面，再多轮旋转/噪声生成星点；主星和 lens flare 由屏幕空间距离函数补上。

## 重写简介

一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。

## 可复用技巧

- 对规则球体优先用解析求交，性能和边缘稳定性都比 SDF marching 好。
- 用 noise 有限差分当作二维流场，可以把普通纹理扭成类似气体涡旋的条带。
- 背光边缘项 `pow(1-ndr,10)` 很适合给行星加薄大气轮廓。
- 背景星点可以从 ray direction 直接投影，避免额外 cubemap 资源。

## 局限

- 行星云带依赖输入纹理，换资源后色相和细节会显著变化。
- 球体没有真实体积大气，边缘辉光是经验项。
- lens flare 是屏幕空间装饰，遮挡关系只做了很粗略的判断。

## 二次复查记录

这条应放进“解析几何行星与程序大气纹理”章节。行星本体没有 raymarch：`doCastSphere` 做解析 ray-sphere 求交，命中单位球后用 `atan(pos.x,pos.z)` 和 `asin(pos.y)` 得到球面 UV。对规则球体，这种解析求交比 SDF marching 更快也更稳定。

大气条带来自 UV 纹理扭曲。`map(uv)` 把球面坐标拉成横向条带，`field(p)` 用噪声有限差分生成二维流场，`distort` 循环 5 次沿流场偏移，再采样 `iChannel0` 的一维色带并乘以 fBm。这样普通纹理被卷成气态巨行星的横向风带和涡旋。

光照层包含三个经验项：星光方向的 diffuse，`pow(1-ndr,10)` 一类背光边缘辉光，屏幕空间 lens flare 和星点背景。手册中应说明它是“太空镜头可信度”组合，不是真实体积大气散射。

## 后续复查重点

- 标签建议：解析球体、gas giant、球面 UV、flow field distortion、星空背景、lens flare。
- 手册中应对比 sphere analytic hit 与 SDF raymarch 的取舍。
- 可与体积云行星区分：本条主线是表面纹理扭曲和经验边缘光。

## 质量审计记录

审计结论：这条应归入“解析球体 + 程序化大气纹理”，不是体积行星或 raymarch 场景。它用 ray-sphere 解析求交得到稳定球面，再用 2D flow field 扭曲贴图制造气态巨行星条带。

教学拆解建议先讲几何取舍。`doCastSphere` 直接解单位球交点，命中后 `atan(pos.x,pos.z)` 和 `asin(pos.y)` 生成球面 UV。对规则行星，解析求交比 SDF marching 更少步、更稳边缘，也方便做正常化法线 `normalize(pos)`。

材质层应写成“纹理被流场带动”。`field(p)` 用 3D noise 的有限差分得到二维向量，`distort` 迭代 5 次沿该向量移动坐标，再采样 `iChannel0` 的色带并乘以 fBm，形成横向云带和涡旋。背景星点、主星和 lens flare 都是屏幕/方向空间装饰，提供太空镜头感。

质量边界：源码引用多个参考 shader，但没有明确统一许可证；行星色彩依赖一张输入纹理。它适合学习解析球体、球面 UV、flow distortion 和镜头装饰组合，不应当成物理大气散射或可自由复用素材。
