# HexaGold 2

```yaml
id: sltSR2
name: HexaGold 2
author: aiekick
source_url: https://www.shadertoy.com/view/sltSR2
local_folder: assets/love-top-1000/000141-sltSR2-HexaGold_2
thumbnail: assets/love-top-1000/000141-sltSR2-HexaGold_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_hexagold_cc_by_nc_sa
```

## 简介

一个结构清晰的六边形 SDF 隧道。它把“波动隧道壁”和“重复六边柱”分开计算，再用 smooth max 做交集式组合，很适合学习重复空间、hex prism SDF、金属反射和前进镜头的组合。

## 视觉理解

画面是金色六边形蜂巢/隧道，镜头沿 z 方向向前穿行，黑色空洞和金属反射让它像一条黄金六边形管廊。它属于 SDF 重复几何和金属材质条目。

原始标签包括：hexagon, hex, hexa, gold。原始描述是 “An HexaGold :-)”。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，`iChannel0` 是 cubemap，用来给金色表面提供反射。源码开头声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。

建模核心在 `common_map()`。它先按 `p.z * 0.05` 旋转空间，再把 y 方向镜像成上下对称的隧道壁，并用 `sin(length(p.xz)*0.25 - iTime*1.5)` 做横向波动。随后用两排错位的 `sdHexPrism()` 通过 `mod()` 在 x/z 上重复，得到蜂巢形六边柱阵列。`map()` 对波动表面和 hex pattern 做 smooth max，相当于保留两者交界形成的六边形镂空/凸起结构。

`mat()` 重复 `common_map()` 并根据 df0/df1 判断材质区域：六边形正面在橙金到白色之间随 `var_z` 变化，侧边是更稳定的金色。`mainImage()` 的相机沿 z 方向 `iTime * 20 + 5` 前进，raymarch 最多 200 步，步长使用 `s * 0.5`。命中后计算 normal、环境遮蔽、阴影、反射采样和距离雾。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap `/media/a/793a105653fbdadabdc1325ca08675e1ce48ae5f12e37973829c87bea4be3232.png` | 0:4dfGRr |

### 教学拆解建议

- 截图标注两排错位六边形和波动隧道壁的组合关系。
- 和其它 hex/tunnel 条目做交叉索引，整理“重复空间 + 隧道镜头”的常用写法。
- 前端展示中补充授权标识，避免被误认为无限制素材。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个结构清晰的六边形 SDF 隧道。它把“波动隧道壁”和“重复六边柱”分开计算，再用 smooth max 做交集式组合，很适合学习重复空间、hex prism SDF、金属反射和前进镜头的组合。

学习要点：
- 这篇是 hex prism 重复、波动隧道壁和 cubemap 金属反射的清晰组合。
- `common_map()` 是中心：同一函数同时返回波动通道、hex pattern 相关距离和材质判断所需信号。
- 两排错位 `sdHexPrism` 通过 `mod` 在 x/z 上重复，构成蜂巢式六边柱阵列。
- `map()` 用 smooth max 把波动隧道壁与 hex pattern 做交集/镂空式组合，形成六边形凸起和洞口关系。
- `mat()` 复用 `common_map` 的 df0/df1 区分正面与侧面，避免几何和材质漂移。
- 沿 z 的 `var_z` 同时驱动几何尺度、颜色变化和飞行节奏，隧道感更统一。
- cubemap 反射乘金色基色是低成本金属感，不等于完整 PBR。

练习方向：
- 先实现单个 `sdHexPrism`，分别显示截面距离、侧面距离和端面距离；确认六边柱 SDF 稳定后，再做两排错位重复。
- 用 `mod` 在 x/z 上做重复，并输出 hex cell 调试色、两排偏移标记和局部坐标；这一步要看清蜂巢式阵列如何由少量柱体公式扩展出来。
- 单独实现波动隧道壁，观察 `sin(length(p.xz)*...)`、沿 z 的节奏项和镜像处理如何改变通道表面；先不接六边图案，只看通道壁本身。
- 用 smooth max 组合 hex pattern 和通道壁，对比 hard max 与 smooth max 的边缘差异；hard max 更硬、更图形化，smooth max 会形成更像熔合金属的过渡。
- 让 `map` 和 `mat` 共用一套 `common_map` 结果，避免材质判断重新计算出不同边界；调试时输出 df0/df1 和最终材质 id，确认正面、侧面和通道壁没有漂移。
- 加入 cubemap 反射、金色基色、AO/shadow 和距离雾，逐层建立金属蜂巢隧道；每层单独截图，区分几何重复、材质金属感和飞行深度。
- 把 `var_z` 相关的几何尺度、颜色变化和相机推进放到同一组调试项中，观察统一 z 节奏如何增强隧道感。
- 保留 CC BY-NC-SA 授权说明；cubemap 金属是低成本视觉近似，不是完整 PBR，教学应抽象成“重复几何隧道”的方法。
- 增加 `common_map` 分解视图。输出旋转后坐标、上下镜像、波动隧道壁、两排 hex prism 距离、smooth max 后结果和材质信号 df0/df1。
- 做两排错位 hex 网格面板。显示 cell id、行偏移、局部坐标、单个 `sdHexPrism` 距离和蜂巢阵列 mask，解释重复结构如何铺满隧道。
- 建几何/材质一致性检查。对比 `map` 和 `mat` 共用 `common_map` 与分开重算时的边界漂移，说明复杂重复图案为什么需要共享几何信号。
- 做金属近似分层。基础金色、cubemap 反射、AO、soft shadow、距离雾和高速相机六层逐项开关，明确它是低成本金属感而非完整 PBR。
- 前端展示建议：提供 common_map debug、hex grid viewer、smooth-max compare、material-id overlay、cubemap reflection toggle 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 两排错位 hex prism 能快速构成蜂巢/六边形网格。
- `common_map()` 同时服务 `map()` 和 `mat()`，可以避免材质判断和几何定义分离后漂移。
- 沿 z 方向的 `var_z` 可同时驱动几何尺度和材质色彩变化。
- cubemap 反射乘金色基色，是低成本金属质感的有效做法。

### 局限

- AO 和 shadow 都是短循环近似，近景接缝可能偏硬。
- 路径完全沿 z 自动推进，交互和构图变化有限。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### 二次复查记录

这条适合放在“重复空间隧道 + 金属材质”的学习节点。`common_map` 是关键，它同时服务几何和材质：先对空间做随 z 变化的旋转和上下镜像，再用两排错位的 `sdHexPrism` 在 x/z 上重复出蜂巢结构；`map` 对波动隧道壁和 hex pattern 做 smooth max，形成六边形镂空/凸起关系。

材质和运动也很清楚。`mat` 复用 `common_map` 的 df0/df1 判断面与侧边，避免几何和材质漂移；相机沿 z 方向高速前进，命中后做 normal、AO、soft shadow，再用 cubemap 反射乘以金色基色。它不是复杂 PBR，但“cubemap 反射 + 金色调 + 距离雾”足够让隧道像金属蜂巢。

教学手册里可以把它作为 hex tunnel 的标准拆解：hex prism 重复、波动通道、几何/材质共享 map、cubemap 金属反射。授权为 CC BY-NC-SA 3.0，复用需要署名、非商业和相同方式共享；内部学习可抽象方法，不直接搬代码。

### 质量审计记录

审计结论：这是六边形重复空间、波动隧道壁和 cubemap 金属反射的清晰案例，源码标注 CC BY-NC-SA 3.0。它应放在 geometry.space-repetition-folding / hex tunnel 节点，同时和材质章节的 cubemap 金属反射交叉引用。

教学拆解应以 `common_map` 为中心：同一函数同时服务几何距离和材质判断，先做随 z 变化的旋转、上下镜像和波动通道，再用两排错位 `sdHexPrism` 通过 `mod` 构成蜂巢重复；`map` 用 smooth max 把通道和 hex pattern 组合，`mat` 复用 df0/df1 区分正面与侧边。相机沿 z 推进，normal/AO/shadow/cubemap reflection/雾化共同形成金色隧道。

质量边界：它不是完整 PBR 金属系统，反射主要来自 cubemap 与金色基色；授权要求署名、非商业和相同方式共享。手册中应把方法抽象成“重复几何隧道”而不是可直接挪用的素材。
