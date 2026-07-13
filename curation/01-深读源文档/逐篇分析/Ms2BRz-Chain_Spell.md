# Chain Spell

```yaml
id: Ms2BRz
name: Chain Spell
author: leon
source_url: https://www.shadertoy.com/view/Ms2BRz
local_folder: assets/love-top-1000/000221-Ms2BRz-Chain_Spell
render_sample: artifacts/render-samples/Ms2BRz-Chain_Spell.png
deep_status: reviewed_visual_and_code
```

## 简介

一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。

## 视觉理解

截图是黑白灰的魔法阵：中心有一颗透明球体，里面像困住风暴/漩涡，外圈环绕断裂链条和半透明三叶形能量带，上方还有向内落下的白色粒子/短线。画面像 raymarch 魔法草图。

## 代码理解与教学拆解

### 当前代码阅读

`mapSpell` 负责三组旋转 spell/能量带，`mapChain` 通过 `posChain` 把 torus 链环沿圆周重复并错开，形成断裂链条。`mapCore` 生成中心球内的重复 torus/扰动结构，注释也说它是 storm trapped in a sphere。`getLocalWave` 与 `getWorldWave` 给环和链条添加波动动画。

主 march 循环每步同时查询 `mapSpell`、`mapCore` 和 `mapChain`，使用 volume collision 阈值让能量带和链条都可半透明累积。鼠标可控制相机。源码注释说明使用了 IQ、Mercury、LJ、Koltes、Duke 的代码片段。

### 教学拆解建议

- 教学书中与魔法阵/能量环/链条 SDF 归并，拆出 chain repetition 和 volume threshold 两个技巧。
- 可补 `moda` 极坐标重复如何把一个 torus 变成一圈链条。
- 前端标签建议补 magic-circle-sdf、polar-chain-repetition、volumetric-gray-accumulation、borrowed-code-caveat。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、空间重复、镜像、折叠与分形距离估计。难度 4，定位：案例样本。

学习说明：

一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。

学习要点：
- `mapChain` 用 `moda` 极坐标重复把 torus 沿圆周排布，两组链条交替旋转后形成破碎链环。
- `mapSpell` 把空间按角度、半径和长度扭成旋转能量带，属于薄 SDF 场的体积式视觉。
- `mapCore` 将重复 torus/扰动结构限制在中心球体内，形成“球内风暴”这个魔法阵视觉核心。
- 主循环同时查询 spell、core 和 chain，小于 `BIAS` 的薄场累积 shade，链条更近时按实体提前终止。
- 源码包含多位作者片段，学习时应提取极坐标链条和薄场累积概念，保留来源追踪。

练习方向：
- 第一阶段做极坐标链条。用一个 torus 加 `moda` 极坐标重复做一圈链条，再让相邻链环交替旋转，检查间距、断裂、局部波动和相机角度可读性。
- 第二阶段把链条拆成实体距离和装饰扰动两层。先保证 torus 链环的拓扑读得清，再加入破碎、抖动和不连续感，避免一开始就把结构噪碎。
- 第三阶段做薄 SDF 能量带。用旋转长条或圆柱差集生成 spell 场，以体积阈值累积 shade，而不是命中一次后做实体表面着色；输出薄场距离和累积强度。
- 第四阶段做中心球内风暴。在球体内放入重复 torus 或噪声扰动，用球体 SDF 限制范围，分别显示球壳、内部扰动、遮罩和最终 core。
- 第五阶段合并 march 规则。把 chain、spell、core 放进同一个循环，用不同阈值、步长下限、发光权重和提前终止规则区分透明能量与实体链条。
- 第六阶段拆遮挡关系。单独显示链条实体遮挡、spell 透明累积、core 体积亮度和最终合成，避免能量层把链条结构糊掉。
- 第七阶段比较颜色分层。做灰度版、单色发光版和多色版三组，观察颜色是否帮助区分链条、能量带和核心，还是削弱结构。
- 第八阶段写来源边界。记录 IQ、Mercury、LJ、Koltes、Duke 等片段来源与未明许可；教学只提取极坐标链条重复、薄场累积和球内核心构图。
- 做局部坐标展开图：链条的极坐标重复前后、spell 的半径/角度 warp 前后、core 的球内重复前后分别显示。这个案例由多个局部空间拼成，直接看最终距离很难学。
- 建立 march 累积日志：每一步的 `distSpell`、`distChain`、步长、是否小于 `BIAS`、shade 增量和是否提前终止都记录一小段射线。薄场体积累积和实体命中混在同一循环里，必须用日志拆开。
- 做厚度敏感性实验：`BIAS`、`DIST_MIN`、dithering 强度、步数从低到高变化，观察能量带断裂、链条糊化、core 噪声和性能。薄 SDF 效果非常依赖阈值。
- 增加构图骨架练习：只保留中心球、外圈链条和三条 spell 带的 silhouette，再逐层加扰动。魔法阵效果要先有清楚的几何关系，再追求噪声和发光。
- 前端展示建议提供结构树：Chain、Spell、Core、Particles/Noise、Accumulation 五个开关，并在每个开关旁显示对应函数名。这样能帮助学习者把视觉部件和源码部件对应起来。

## 其他信息

### 可复用技巧

- 链条可由 torus 沿圆周重复并交替旋转构造。
- 能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。
- 中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。
- 在文档中记录借用代码来源，比只看最终图更重要。

### 局限

- 源码中未看到明确许可声明。
- 作者说明使用了多位 shader 作者代码片段，后续复用需追踪来源。
- 当前截图是灰度版本，可能没有覆盖动态相机和粒子变化。

### 二次复查记录

Chain Spell 是“魔法阵题材的体积式 SDF 草图”。它没有传统表面光照，也几乎没有颜色，画面主要由 raymarch 过程中穿过薄距离场时累积的灰度 shade 组成。教学时应放在 magical SDF assembly / volumetric accumulation，而不是普通实体建模。

结构分成三块。`mapSpell` 把空间按球面角 `a=atan(p.z,p.x)` 和长度 `l=length(p)` warp 到环绕中心的圆柱带：`p.z=l-1.+.1*lw`，再用 `p.yz *= rot(t+a*2.)` 做 torsade 扭转，最后用长 box 减去 cylinder 得到旋转能量带。`mapChain` 通过 `moda(p.xz,count)` 做极坐标重复，把 torus 链环沿圆周排列，两组链条交错旋转，`posChain` 还会根据 `getLocalWave` 把链条断裂、外推、扭动。

中心核心 `mapCore` 把空间做极坐标重复和线性重复，叠加多个 torus，再用 `max(-scene, sdSphere(p,.6))` 把这些扰动限制在球形核心内，形成“storm trapped in a sphere”。`getLocalWave` 和 `getWorldWave` 让 spell、chain、core 都带有统一节奏，虽然当前输出是灰度，运动中会比静帧更可读。

主循环 `STEPS=30` 每步同时查询 `distSpell=min(mapSpell,pos,mapCore)` 和 `distChain=mapChain`。如果 `dist < BIAS` 就增加 shade；如果链条比 spell 更近，认为命中非透明体，直接把 shade 设为剩余步数并 break。之后步长取 `abs(dist)` 加随机 dithering，再至少走 `DIST_MIN`。这种写法把透明能量带和实体链条放进同一个 march 过程，简洁但容易有噪声/厚度依赖。

### 质量审计记录

审计结论：这篇应归入 magical SDF assembly / polar chain repetition / volumetric threshold accumulation。它不是常规表面材质渲染，而是把链条、能量带和球内风暴都放进同一个灰度体积累积 march。

教学手册中建议拆三层结构：`mapSpell` 把空间扭成围绕中心的旋转能量带；`mapChain` 用 `moda` 极坐标重复和两组 torus 交错构成断裂链环；`mapCore` 对空间做极坐标和线性重复，多个 torus 被 `sdSphere` 限制在中心球内。主循环每步同时比较 `distSpell` 和 `distChain`，小于 `BIAS` 就增加 shade，链条更近时按非透明实体提前终止。

质量边界：源码未见明确许可证，并注明使用 IQ、Mercury、LJ、Koltes、Duke 的代码片段。学习书可以复用“极坐标链条”和“薄场体积累积”的概念，但不应把整段代码当作清洁模板。
