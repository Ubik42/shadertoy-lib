# Monster

```yaml
id: 4sX3R2
name: Monster
author: iq
source_url: https://www.shadertoy.com/view/4sX3R2
local_folder: assets/love-top-1000/000217-4sX3R2-Monster
render_sample: artifacts/render-samples/4sX3R2-Monster.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图里是两个对称的复杂有机壳状形体，像带条纹、褶皱和细刺的程序雕塑。材质偏象牙白和金色，背景是模糊 cubemap 环境。它不是传统模型，而是通过迭代折叠距离场生成的高细节形体。

## 代码理解

`map` 是核心：它把点反复取绝对值、乘旋转/缩放矩阵 `mm`，循环 22 次，同时记录 orbit trap 值 `m` 和一个材质辅助量 `h`。最终距离是 `(length(p)-0.25)/k`，因此主体来自折叠迭代产生的分形/有机形状。`intersect` 做 100 步 raymarch，`calcNormal` 用差分法线，`calcAO` 用随机半球附近采样近似环境遮蔽。

材质部分根据 orbit trap 和 `h` 混合象牙/金色条带。光照不靠点光源，而是从 cubemap 随机采样 32 个方向做 diffuse，再用 `reflect` 采 cubemap 做强 specular。时间轴会修改矩阵、相机和目标点，让形体慢慢变形/旋转。

## 重写简介

一个受限授权的有机分形角色/雕塑 shader。它用绝对值折叠、旋转矩阵和 orbit trap 生成复杂壳状形体，再用 cubemap 漫反射采样、AO、软阴影和反射高光做出象牙金色材质。

## 可复用技巧

- orbit trap 不只可做 AO，也能驱动条纹材质和局部颜色。
- cubemap 多方向采样可以替代一部分显式灯光，让复杂表面更自然。
- 变形矩阵随时间变化时，分形形体能产生“活体雕塑”式动画。

## 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖 cubemap 环境。

## 二次复查记录

这条是“折叠分形角色 / orbit trap 材质”的代表案例。`map` 循环 22 次对点取绝对值、旋转、缩放和平移，最后用缩放后的球距离形成可 raymarch 的表面。复杂细节不是贴图，也不是模型网格，而是迭代空间折叠后自然长出来的褶皱、尖刺和壳状层次。

orbit trap 是第二个核心。循环里记录的 `m` 和辅助量 `h` 不只服务于距离估计，还被拿来驱动象牙/金色条带和局部材质变化。这样材质和形体共享同一个生成过程，条纹会沿着分形结构生长，而不是像后贴的噪声图案。对学习者来说，这是理解“程序形体与程序材质同源”的好例子。

光照也不走普通单点灯。shader 从 cubemap 随机取 32 个方向做近似 diffuse，再用反射方向采样 cubemap 做高光，加上 AO、软阴影和背向次表面感。这个组合让极复杂的表面不需要手放大量灯光也能有环境包裹感。由于源码授权限制，它适合被教学性分析，不适合作为可复用代码或训练样本。

## 后续复查重点

- 标签建议：受限源码、折叠分形、orbit trap 材质、有机雕塑、cubemap 环境光、程序角色。
- 教学中应重点解释“形体迭代值如何同时驱动材质”，不要只写成“分形怪物”。
- 授权处理：保留来源链接和文字分析；不要复制源码进入模板库或训练集。

## 质量审计记录

审计结论：这篇应归入 restricted folding fractal character / orbit-trap material / cubemap-lit organic sculpture。它不是模型资源，也不是贴图怪物，而是绝对值折叠迭代生成的程序有机角色。

教学手册中建议围绕 `map` 拆：点在循环中反复 `abs`、旋转、缩放和平移，22 次迭代后用 `(length(p)-0.25)/k` 得到距离；循环记录的 orbit trap `m` 与辅助量 `h` 同时驱动象牙/金色条纹材质，让纹理沿分形结构自然生长。光照用 cubemap 多方向 diffuse、反射高光、AO、softshadow 和少量次表面感包住复杂表面。

质量边界：源码明确限制托管、展示、分发、商业/非商业项目、NFT 和 AI 训练。知识库只能保存链接、截图和文字分析；不要复制源码到模板库，也不要把它作为训练样本。
