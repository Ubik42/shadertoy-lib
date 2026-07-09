# Rotating Structure

```yaml
id: XtSGDK
name: Rotating Structure
author: iq
source_url: https://www.shadertoy.com/view/XtSGDK
local_folder: assets/love-top-1000/000127-XtSGDK-Rotating_Structure
thumbnail: assets/love-top-1000/000127-XtSGDK-Rotating_Structure/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_rotating_structure_restricted_iq
draft_source: curation/generated/shaders/XtSGDK-Rotating_Structure.md
```

## 视觉判断

画面是一个在空间中旋转、翻折的复杂管状/梁状结构，像无限网格被空间变形后形成的机械花。金属和蓝灰色纹理配合运动模糊式 AA，呈现出密集、冷硬的程序几何。

原始标签包括：procedural, 3d, raymarching, distancefield。原始描述说明它是另一个 space flipping experiment，使用了类似 Kali's Inversion Machine 的 infinite grid。源码开头包含 iq 的严格版权声明，只适合教育性链接、署名和未修改截图引用；复用、托管、改写、商用/非商用产品、NFT 和训练用途都需要额外许可。

## 代码理解

这是单 Image pass，`iChannel0` 是表面纹理，`iChannel1` 是噪声纹理并在 AA 分支里用于时间抖动。`shape(p)` 在重复单元 `q = mod(p+1, 2)-1` 内组合三根方向不同的 rounded box 和一个中心盒，形成无限网格结构。

`deform(p, time, out sca)` 是关键空间变形。它根据 `0.34*sqrt(dot(p*p,p*p))` 计算缩放因子，把空间非线性归一化，再叠加三轴正弦偏移。`map(p,t)` 对输入点先变形，再调用 `shape()`，最后乘回缩放因子，保持距离场近似可 march。

`shade()` 同时计算变形前后的法线：`calcNormal()` 用变形空间求真实命中法线，`calcNormal2()` 在局部重复形体上求纹理/AO 用法线。`texcube()` 做三向纹理投影，随后叠加 diffuse、softshadow、AO、Fresnel 和高光。`mainImage()` 根据性能启用 2x2 AA，并用噪声纹理给子采样时间做轻微偏移，形成更平滑的旋转结构。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg`<br>1:texture `_media/media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png` | - |

## 重写简介

一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。

## 可复用技巧

- 重复网格可先在局部单元内建模，再用空间 deform 产生复杂整体结构。
- `map()` 中变形后乘回 scale，是保持 sphere tracing 稳定的重要手法。
- 着色时同时保留世界法线和局部形体法线，可分别服务光照与纹理/AO。
- AA 子采样叠加轻微时间抖动，可以让旋转结构的边缘更平滑。

## 局限

- 授权严格，不能当作可复用代码或训练材料直接使用。
- 距离场经过强空间变形，步进稳定性依赖 scale 近似和保守步长。
- 视觉和材质很完整，但代码复杂度高，不适合作为新手模板。

## 后续复查重点

- 前端主题补充 `restricted-rights`, `iq`, `space-deform`, `infinite-grid`。
- 在 AI 检索上下文中标注“概念参考，代码不可复用”。
- 与 Kali inversion / space folding / deformed SDF 条目建立交叉引用。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XtSGDK-Rotating_Structure.md`
- Local folder: `assets/love-top-1000/000127-XtSGDK-Rotating_Structure`
- Thumbnail: `assets/love-top-1000/000127-XtSGDK-Rotating_Structure/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“空间变形 distance field / 无限重复结构”这一类。它的学习价值很高，但授权限制也很强，适合作为概念阅读和截图引用的参考案例。技术上，它展示了如何先构造一个简单重复单元，再通过非线性空间变形把无限网格扭成复杂旋转结构。

### 源码确认

`shape(p)` 在 `q = mod(p+1.0, 2.0) - 1.0` 的重复单元里组合三根方向不同的 rounded box 和一个中心 rounded box。单看这一层，它只是一个规整的无限梁架。复杂性来自 `deform(p, time, out sca)`：代码用 `s = 0.34 * sqrt(dot(p*p, p*p))` 计算位置相关缩放，先把空间除以 `s`，再叠加三轴正弦偏移，并把 `sca = s` 传出。`map(p,t)` 调用 `shape(deformedP) * s`，用乘回 scale 的方式维持 distance field 的可 march 性。

着色也分两套空间：`calcNormal` 对最终 `map` 求法线，用于真实光照；`calcNormal2` 对局部 `shape` 求法线，用于纹理投影和 AO。`texcube` 做三向纹理投影，避免显式 UV。AA 分支还用 `iChannel1` 噪声给子采样时间轻微扰动，让旋转结构边缘更平滑。

### 和相邻案例的区别

它和普通 domain repetition 的区别在于，重复单元本身很简单，视觉复杂度主要来自空间变形。它也不同于 `Sparse grid marching`：后者重点是空 cell 跳跃和稀疏加速，这里重点是连续空间被非线性缩放、偏移后仍然保持可追踪。学习时要把“形状复杂”和“空间复杂”分开看。

### 学习建议

读它时先只看 `shape`，确认局部重复梁架是什么；再看 `deform` 如何改变空间；最后看 `map` 为什么要乘回 `s`。授权上应把它标记为受限案例：可以学习结构思想和写法模式，但不要直接复用、改写或作为生成训练素材。

## 质量审计记录

审计结论：这是受限授权的空间变形 distance field / infinite grid 案例，应放在 geometry.space-repetition-folding / nonlinear space deformation 节点。它的学习重点是“形状简单、空间复杂”：局部重复梁架本身规整，复杂视觉主要来自位置相关缩放和三轴正弦变形。

教学拆解应按三层讲：`shape()` 在 `mod(p+1,2)-1` 的单元里组合三根 rounded box 和中心盒，形成无限网格；`deform()` 根据位置计算缩放 `s`，先把空间归一化，再加入三轴正弦偏移；`map()` 对变形后的空间调用 `shape` 并乘回 `s`，让 sphere tracing 仍有近似距离尺度。着色阶段同时使用最终法线和局部形体法线，分别服务真实光照与 tri-planar 纹理/AO。

质量边界：源码版权限制严格，不可复制、改作、托管或训练；距离场经强变形后步进稳定性依赖 scale 近似。手册中应输出概念图和伪代码级解释，避免可复制实现。
