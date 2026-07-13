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
```

## 简介

一个沿弯曲路径飞行的分形根系洞穴。它用重复细管生成 root，用迭代分形生成洞穴表面，再把二者 smooth blend 成绿色有机隧道，并通过 glow 累积和纹理采样增强空间感。

## 视觉理解

缩略图是绿色调的根系洞穴/圣所，镜头沿着有机隧道向前，墙面有根须、藤蔓和亮光。整体像程序化洞穴、植物根系和分形噪声混合出的飞行场景。

视觉重点是沿路径推进的 tunnel、重复根须结构、分形洞穴表面和强烈的绿色光照。适合归入“有机隧道”“分形洞穴”“程序植被/根系”参考。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，使用一个外部纹理做三平面采样。代码不长，但信息密度高：`P(z)` 定义镜头沿 z 方向前进的弯曲路径，主函数用 `P(T)` 和 `P(T+1)` 建立相机方向。

`fractal` 对点做 7 次 `abs(sin(p))-1` 和反比缩放，生成洞穴内部的碎裂有机表面。`root` 把 xy 坐标重复到小格子里，再随 z 旋转，生成细长根须管线。`map` 用 smooth min 把 fractal cave、root 和上下墙面组合起来，并通过全局 `hitRoot` 标记当前命中是否偏向根系材质。

主循环最多 march 128 步，同时做类似 glow 的累积；命中后用差分估计法线，`tex3D` 采样纹理，按 `hitRoot` 暗化根系，再叠加 AO、距离光照和 `tanh/sqrt` 压缩输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture shared image texture | 0:4dfGRr |

### 教学拆解建议

- 本地动态预览，确认相机路径和根须旋转节奏。
- 抽出 `P(z)` + tunnel march 模板，和其它飞行洞穴 shader 做对照。
- 检查纹理输入可否替换为程序噪声，降低资源依赖。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

一个沿弯曲路径飞行的分形根系洞穴。它用重复细管生成 root，用迭代分形生成洞穴表面，再把二者 smooth blend 成绿色有机隧道，并通过 glow 累积和纹理采样增强空间感。

学习要点：
- 这篇是路径飞行隧道、重复根须管线、分形洞壁和 glow 累积的组合，不是植物结构模拟。
- `P(z)` 同时定义相机位置、看向方向和场景反向偏移，保证镜头始终沿同一条弯曲管道前进。
- `fractal` 用多次 `abs(sin(p))-1`、缩放和反比权重生成碎裂有机洞壁，是洞穴粗糙度来源。
- `root` 把 xy 坐标折进重复小格，并随 z 旋转，形成缠绕根须/管线。
- `map` 用 smooth min 融合 cave、root 和墙面，并用 `hitRoot` 全局标记做根系/洞壁材质分离。
- march 过程中边前进边累积亮度，所以即使光照简化，隧道深处仍有绿色雾光。
- 单纹理输入通过三平面采样增强表面细节，缺失时洞壁会明显变平。

练习方向：
- 第一阶段实现 `P(z)` 相机模板。从 `P(T)` 看向 `P(T+1)`，只渲染一个直管道和一个弯曲管道。把路径曲线、相机位置、look direction 和速度可视化出来，确认飞行感来自路径采样。
- 第二阶段单独调试 `root`。实现局部 xy repeat、随 z 旋转、细管距离和管线半径变化，确认根须如何缠绕。先让根须只输出白色距离场，再加入材质，避免纹理掩盖重复结构。
- 第三阶段单独调试 `fractal` 洞壁。把迭代次数从 1 到 7 增加，观察 `abs(sin(p))-1` 与反比缩放如何生成有机碎裂层。保存每个迭代数的切片、距离场和最终画面。
- 第四阶段用 smooth min 合并 root 和 cave。分别显示 cave distance、root distance、blend 权重和最终距离，观察根须如何嵌入洞壁。这个阶段解释有机隧道不是一个函数完成的。
- 第五阶段改进材质 ID。把全局 `hitRoot` 改成显式材质 ID 返回，让根系、洞壁、雾光和可能的第三类物体稳定分材质。全局标记适合短 shader，但不利于教学扩展。
- 第六阶段测试纹理依赖。关闭纹理输入，用程序噪声、纯色和三平面纹理分别替代，记录资源依赖对有机洞穴质感的影响。三平面纹理是质感增强层，不应混同为形体来源。
- 第七阶段加入 march glow 开关。比较纯表面光照、沿途雾光、强绿色 glow 和低亮度版本，说明绿色圣所氛围很大一部分来自累积亮度，而不是物理地下照明。
- 第八阶段做用途变体。把根系隧道改成电缆管道、菌丝洞穴、梦境森林和科幻生物内部，记录哪些参数控制有机程度、通道宽度、根须密度和飞行速度。

- 增加 `P(z)` 路径相机可视化。显示路径曲线、当前位置 `P(T)`、看向点 `P(T+1)`、局部 forward/right/up 和速度变化，把飞行隧道的镜头系统从场景几何中拆出来。
- 做 root/cave 距离拆层。分别显示 fractal cave distance、root tube distance、上下墙面距离、smooth min blend 权重和最终 map，说明根系洞穴是多类距离组合。
- 建 fractal iteration stack。逐层展示 `abs(sin(p))-1` 迭代后的空间、距离贡献、尺度变化和洞壁粗糙度，从 1 次到 7 次解释有机碎裂表面如何累积。
- 做材质与资源依赖调试。显示 `hitRoot` 状态、显式材质 ID 改写建议、三平面纹理采样、关闭纹理后的程序噪声替代和 march glow 开关，区分形体、表面细节和绿色氛围光。
- 前端展示建议：提供 path-flight visualizer、root/cave distance layer tabs、fractal-iteration stack、material-id debug view、texture/glow dependency toggles 和“有机隧道模板非植物模拟”提示。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“路径飞行隧道 + 有机管网”的核心样本。它适合讲 `P(z)` 相机路径、root/cave 两类距离组合和 march glow 如何一起形成可穿行的根系圣所。
- 前端分层建议：拆成 path camera、fractal cave distance、root tube distance、smooth min blend、material/root flag、texture/glow 六层。核心标签应是 path-flight tunnel、root/cave distance layers、organic pipe network。
- 关键运行展示：提供 `P(T)` 到 `P(T+1)` 的路径可视化、只看洞壁、只看根须、root/cave blend 权重、关闭纹理、关闭 glow 的对照。这样能区分形体、表面细节和绿色氛围光。
- 参数实验建议：调路径弯曲、根须 repeat 尺度、随 z 旋转速度、fractal 迭代次数、smooth min 半径、glow 强度和三平面纹理权重。观察通道可读性、根须密度、表面碎裂和雾光过曝。
- 前端展示建议：源码入口优先跳到 `P(z)`、`fractal`、`root`、`map` 和 march 累积段；同类案例应链接 Entangled Vines、organic tunnel、程序管网，而不是普通植物模拟。

## 其他信息

### 可复用技巧

- `P(z)` 路径函数同时驱动相机和场景反向偏移，是飞行隧道类 shader 的常用结构。
- 重复局部坐标 + 随 z 旋转，可以快速生成缠绕根须或管线。
- 用全局命中标记区分 root/cave 材质，能在短代码里做基本材质分层。
- march 过程中的亮度累积可以让隧道深处自带雾光和能量感。

### 局限

- 根系和洞穴材质判断依赖全局变量，复杂扩展时容易出错。
- 单纹理输入影响表面细节，本地资源缺失会降低质感。
- 光照比较 stylized，不是物理真实的地下场景。

### 二次复查记录

这条适合放入“飞行隧道与有机结构”的章节。它用 `P(z)` 同时定义相机路径和场景偏移，`mainImage` 中从 `P(T)` 看向 `P(T+1.)`，因此镜头始终沿弯曲管道前进。这个模式对隧道类 shader 很重要：场景几何不需要真正移动，时间只改变相机沿路径的位置和局部朝向，观看者就会获得连续穿行感。

形体由两个来源混合。`fractal` 用 7 次 `abs(sin(p))-1`、缩放和反比权重生成洞穴墙面的碎裂有机层；`root` 把 xy 坐标折进重复局部小格，再随 z 旋转，形成细长根须/管线。`map` 用 smooth min 把 fractal cave、root 和上下墙面合成，并通过全局 `hitRoot` 标记命中材质。march 循环中还边前进边累积亮度，所以即使光照模型很简化，隧道深处仍有绿色雾光。

它的独特亮点是“路径、重复管线、分形表面和 glow 积累”四件事配合得很紧。教学时可以从 `P(z)` 开始讲，再讲 root 的局部重复，最后讲如何用 `hitRoot` 做根系/洞壁材质分离。局限是全局材质标记在复杂组合中不够稳，纹理输入缺失时表面会变平，光照也偏风格化。它适合作为有机飞行场景模板，而不是严谨植被结构模拟。

### 质量审计记录

审计结论：这是路径飞行隧道、重复根须管线、分形洞壁和 glow 累积组合案例，源码没有明确统一许可证且依赖纹理。它应放在有机隧道/程序管网章节。

教学拆解应从 `P(z)` 开始：路径函数同时驱动相机位置和朝向，形成连续穿行；`fractal` 用多次 `abs(sin(p))-1` 和反比缩放生成洞穴表面；`root` 用重复局部 xy、随 z 旋转的细管形成根须；`map` 用 smooth min 融合洞壁和根系，并用 `hitRoot` 做材质分层。march 中的亮度累积提供绿色雾光。

质量边界：全局材质标记扩展性弱，纹理缺失会削弱表面质感，光照偏风格化。手册中应把它与 `Entangled Vines`、路径隧道模板和根系/管网类样本建立关联。
