# Fake glints

```yaml
id: Md2Xzm
name: Fake glints
author: nimitz
source_url: https://www.shadertoy.com/view/Md2Xzm
local_folder: assets/love-top-1000/000161-Md2Xzm-Fake_glints
render_sample: artifacts/render-samples/Md2Xzm-Fake_glints.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是一个蓝紫色圆角高光物体放在环境贴图背景上。表面有细碎的闪点和方向性高光，像光泽塑料、珠光或带微划痕的材质。

## 代码理解

单 Image pass，注释说明 glints 是伪造的：真实 glints 通常需要每像素多次求解，这里用两层 noisy anisotropic highlights 近似。各向异性代码基于 TekF 的 Anisotropic Highlights。

几何很简单。`map(p)` 先用 `length16(p)-.5` 生成 superquadric/圆角盒形状，再与拉伸后的球体距离混合，得到截图中的圆角蓝块。Raymarch 最多 60 步，法线用四点 tetrahedral 差分，并按 TekF 的方式减掉朝向 ray 的错误分量。

`shade` 是核心。先得到半角向量 `h=normalize(ligt-rd)` 和反射向量 `rf`。表面坐标 `coord` 做几次 45 度混合旋转，形成各向异性采样空间。随后用 `fwidth(pos)` 按屏幕导数和 half vector 偏移噪声坐标，让 glint 随视角和像素覆盖变化而闪动。

第一层 glint 使用高频噪声生成切向向量 `aniso`，投影到切平面后计算 `ah=abs(dot(h,aniso))` 和 `nh=abs(dot(normal,h))`，通过高次幂得到内层集中闪点。第二层用另一套坐标和更强的 `pow(1.-ah2*anisotropy,150.)` 生成外层更细的亮点。

如果未定义 `NO_REFLECTIONS`，材质会从 `iChannel1` 立方/环境贴图采样反射。最终结果是环境反射、Fresnel、基础光和两层 glints 的叠加。

## 重写简介

一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。

## 可复用技巧

- 微闪点不一定要真实求解微表面分布，可用噪声切向方向和高次幂高光近似。
- `fwidth(pos)` 参与噪声坐标偏移，可以让 glints 与像素覆盖和视角变化绑定。
- 用两层频率和集中度不同的 glints，可同时得到大闪点和细碎外层火花。

## 局限

- 作者明确称为 fake glints，不是物理正确的 glint 渲染。
- 授权为 CC BY-NC-SA，商业复用需另行处理。

## 二次复查记录

这条应放进“高光近似：噪声各向异性、屏幕导数与 fake glints”章节。形体只是 `length16(p)-.5` 的 superquadric/圆角体与拉伸球体混合，真正的教学重点在 `shade`：它用噪声生成切向方向，再用 half vector 与切向方向的关系伪造微表面闪点。

第一层 glints 从 `noise(coord*pw)` 得到 `aniso`，投影到切平面后计算 `ah=abs(dot(h,aniso))` 和 `nh=abs(dot(normal,h))`，通过高次幂形成集中亮点。第二层换一套坐标和更高指数 `pow(1.-ah2*anisotropy,150.)`，生成更细的外层火花。`fwidth(pos)` 参与噪声坐标偏移，让闪点和像素覆盖/视角变化绑定。

如果没有 `NO_REFLECTIONS`，材质还会采样 `iChannel1` 环境反射，并用 Fresnel 与基础光混合。手册中应明确它不是物理 glints，也不求解真实法线分布，而是用两层各向异性噪声高光在视觉上模拟闪烁珠光。

## 后续复查重点

- 标签建议：fake glints、anisotropic highlight、noise tangent、fwidth、environment reflection、CC BY-NC-SA。
- 手册中建议把 inner glints 和 outer glints 两层公式分开说明。
- 可与真实 microfacet/glint 渲染比较，强调成本和正确性的取舍。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 fake glints 材质案例。作者明确把它定义为视觉近似：用两层噪声各向异性高光模拟微闪点，而不是求解真实 glint 分布。

教学拆解应先讲简单 superquadric 形体，再重点进入 `shade`：噪声生成切向方向，投影到切平面后与 half vector 比较，内层用一套频率和指数产生集中闪点，外层用更高指数产生细碎火花。`fwidth(pos)` 参与噪声坐标偏移，让 glints 与屏幕覆盖和视角变化绑定。环境贴图反射与 Fresnel 是第二层质感来源。

质量边界：依赖 cubemap/texture 输入；不是物理 microfacet/glint 渲染。手册中应以“成本换正确性”的角度讲解，避免把它写成 PBR 标准模型。
