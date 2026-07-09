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

## 二次复查记录

这条适合放入“飞行隧道与有机结构”的章节。它用 `P(z)` 同时定义相机路径和场景偏移，`mainImage` 中从 `P(T)` 看向 `P(T+1.)`，因此镜头始终沿弯曲管道前进。这个模式对隧道类 shader 很重要：场景几何不需要真正移动，时间只改变相机沿路径的位置和局部朝向，观看者就会获得连续穿行感。

形体由两个来源混合。`fractal` 用 7 次 `abs(sin(p))-1`、缩放和反比权重生成洞穴墙面的碎裂有机层；`root` 把 xy 坐标折进重复局部小格，再随 z 旋转，形成细长根须/管线。`map` 用 smooth min 把 fractal cave、root 和上下墙面合成，并通过全局 `hitRoot` 标记命中材质。march 循环中还边前进边累积亮度，所以即使光照模型很简化，隧道深处仍有绿色雾光。

它的独特亮点是“路径、重复管线、分形表面和 glow 积累”四件事配合得很紧。教学时可以从 `P(z)` 开始讲，再讲 root 的局部重复，最后讲如何用 `hitRoot` 做根系/洞壁材质分离。局限是全局材质标记在复杂组合中不够稳，纹理输入缺失时表面会变平，光照也偏风格化。它适合作为有机飞行场景模板，而不是严谨植被结构模拟。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3c2fz1-Root_Sanctum.md`
- Local folder: `assets/love-top-1000/000146-3c2fz1-Root_Sanctum`
- Thumbnail: `assets/love-top-1000/000146-3c2fz1-Root_Sanctum/thumbnail.jpg`

## 质量审计记录

审计结论：这是路径飞行隧道、重复根须管线、分形洞壁和 glow 累积组合案例，源码没有明确统一许可证且依赖纹理。它应放在有机隧道/程序管网章节。

教学拆解应从 `P(z)` 开始：路径函数同时驱动相机位置和朝向，形成连续穿行；`fractal` 用多次 `abs(sin(p))-1` 和反比缩放生成洞穴表面；`root` 用重复局部 xy、随 z 旋转的细管形成根须；`map` 用 smooth min 融合洞壁和根系，并用 `hitRoot` 做材质分层。march 中的亮度累积提供绿色雾光。

质量边界：全局材质标记扩展性弱，纹理缺失会削弱表面质感，光照偏风格化。手册中应把它与 `Entangled Vines`、路径隧道模板和根系/管网类样本建立关联。
