# Root Sanctum

```yaml
id: 3c2fz1
name: Root Sanctum
author: diatribes
source_url: https://www.shadertoy.com/view/3c2fz1
local_folder: assets/love-top-1000/000146-3c2fz1-Root_Sanctum
thumbnail: assets/love-top-1000/000146-3c2fz1-Root_Sanctum/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_root_sanctum_fractal_tunnel
draft_source: curation/generated/shaders/3c2fz1-Root_Sanctum.md
```

## 视觉判断

缩略图是绿色调的根系洞穴/圣所，镜头沿着有机隧道向前，墙面有根须、藤蔓和亮光。整体像程序化洞穴、植物根系和分形噪声混合出的飞行场景。

视觉重点是沿路径推进的 tunnel、重复根须结构、分形洞穴表面和强烈的绿色光照。适合归入“有机隧道”“分形洞穴”“程序植被/根系”参考。

## 代码理解

单 Image pass，使用一个外部纹理做三平面采样。代码不长，但信息密度高：`P(z)` 定义镜头沿 z 方向前进的弯曲路径，主函数用 `P(T)` 和 `P(T+1)` 建立相机方向。

`fractal` 对点做 7 次 `abs(sin(p))-1` 和反比缩放，生成洞穴内部的碎裂有机表面。`root` 把 xy 坐标重复到小格子里，再随 z 旋转，生成细长根须管线。`map` 用 smooth min 把 fractal cave、root 和上下墙面组合起来，并通过全局 `hitRoot` 标记当前命中是否偏向根系材质。

主循环最多 march 128 步，同时做类似 glow 的累积；命中后用差分估计法线，`tex3D` 采样纹理，按 `hitRoot` 暗化根系，再叠加 AO、距离光照和 `tanh/sqrt` 压缩输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture shared image texture | 0:4dfGRr |

## 重写简介

一个沿弯曲路径飞行的分形根系洞穴。它用重复细管生成 root，用迭代分形生成洞穴表面，再把二者 smooth blend 成绿色有机隧道，并通过 glow 累积和纹理采样增强空间感。

## 可复用技巧

- `P(z)` 路径函数同时驱动相机和场景反向偏移，是飞行隧道类 shader 的常用结构。
- 重复局部坐标 + 随 z 旋转，可以快速生成缠绕根须或管线。
- 用全局命中标记区分 root/cave 材质，能在短代码里做基本材质分层。
- march 过程中的亮度累积可以让隧道深处自带雾光和能量感。

## 局限

- 根系和洞穴材质判断依赖全局变量，复杂扩展时容易出错。
- 单纹理输入影响表面细节，本地资源缺失会降低质感。
- 光照比较 stylized，不是物理真实的地下场景。

## 后续复查重点

- 本地动态预览，确认相机路径和根须旋转节奏。
- 抽出 `P(z)` + tunnel march 模板，和其它飞行洞穴 shader 做对照。
- 检查纹理输入可否替换为程序噪声，降低资源依赖。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3c2fz1-Root_Sanctum.md`
- Local folder: `assets/love-top-1000/000146-3c2fz1-Root_Sanctum`
- Thumbnail: `assets/love-top-1000/000146-3c2fz1-Root_Sanctum/thumbnail.jpg`
