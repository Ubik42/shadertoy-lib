# Desire Crystal

```yaml
id: flfyRS
name: Desire Crystal
author: Hyeve
source_url: https://www.shadertoy.com/view/flfyRS
local_folder: assets/love-top-1000/000176-flfyRS-Desire_Crystal
render_sample: artifacts/render-samples/flfyRS-Desire_Crystal.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是粉色背景中的透明晶体团，许多粉紫、蓝色碎片和圆润透明瓣片叠在一起，像折射玻璃花或水晶簇。它的重点是简单形体、多次折射和半透明叠色。

## 代码理解

单 Image pass，但变量压缩得很强。`lattice` 反复旋转、取绝对值和偏移，把空间折成重复晶格；`mp` 里把 lattice 后的点组合成 cylinder、box 和 shatter plane，`sd = abs(sd)-0.001` 变成薄壳。命中薄壳时设置 object color `oc`、折射率 `io=1.1`、opacity `oa` 和雾/体积参数 `vb`。

`render` 从相机 `ro=(0,0,-15)` 发 ray，最多 20 次界面交互。每次 `tr` 做最多 512 步 tracing，`nm` 求法线，随后在折射和反射之间切换：`refract(rd, cn, i%2==0 ? 1/io : io)`，全反射时改用 reflect。`px` 根据法线、ray、fresnel、AO 近似和背景 glow 算颜色，最后用前向 alpha compositing 累积。

## 重写简介

一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。

## 可复用技巧

- `abs(sd)-thickness` 是把实体 SDF 变成薄壳玻璃的快捷方法。
- 简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。
- 多界面透明材质要把折射/全反射和前向 alpha 合成写成循环。
- 用长度/位置混合颜色可让透明对象内部出现渐变层次。

## 局限

- 变量名高度压缩，可读性较差。
- 折射率、opacity 和形体都硬编码，物理准确性有限。
- 没有真实环境贴图，背景 glow 和颜色主要是程序近似。

## 二次复查记录

这条应放进“透明薄壳晶体与前向合成”章节。源码高度压缩，但结构可以拆清：`lattice(p, 3)` 反复旋转、取绝对值和偏移，把空间折成碎裂晶体分布；`mp` 中把 cylinder、box、shatter plane 等距离混合后执行 `sd = abs(sd) - 0.001`，把实体距离场变成极薄的玻璃壳。

渲染循环是教学重点。`render` 最多处理 20 次界面交互，每次 `tr` 用 512 步找下一个薄壳命中点，`nm` 估法线，然后根据当前界面序号在 `refract(rd, cn, i%2==0 ? 1./io : io)` 中切换空气到介质或介质到空气。全反射时改用 `reflect`，否则继续沿折射方向前进。

颜色不是一次表面着色，而是前向 alpha compositing：`fc = fc + vec4(cc*oa, oa)*(1.-fc.a)`。因此多个晶体壳层可以逐步叠出粉紫和蓝色的玻璃厚度感。教学中应把它解释为“用薄壳和多界面循环模拟水晶团”，不是物理路径追踪，也不是单层透明排序。

## 后续复查重点

- 标签建议：晶体薄壳、空间折叠、透明前向合成、多界面折射、全反射、短代码 shader。
- 手册中可将 `abs(sd)-thickness` 作为独立技巧讲，并对比实体 SDF。
- 需要保留“可读性差但结构清晰”的说明，避免把压缩变量当作学习范式。

## 质量审计记录

审计结论：这篇应归入 transparent thin-shell crystal / compact refraction loop。它没有外部纹理、模型或环境贴图，所有晶体形体与背景色都由折叠距离场和程序颜色生成。

教学手册中建议把“薄壳”和“多界面”分开讲。`lattice(p,3)` 负责重复折叠空间，`mp` 把 cylinder、box、shatter plane 混合后执行 `abs(sd)-0.001`，把实体变成极薄界面；`render` 最多循环 20 次，每次 `tr()` 做 512 步求界面，`nm()` 求法线，再在折射和反射之间切换。颜色通过 `fc = fc + vec4(cc*oa,oa)*(1.-fc.a)` 前向合成，不是一次性表面着色。

质量边界：源码未见明确许可证；变量压缩严重，不适合当代码风格模板。折射率、opacity、背景 glow 和全反射处理都是视觉近似，但它很适合作为“如何用少量代码写出玻璃水晶层叠感”的拆解样本。
