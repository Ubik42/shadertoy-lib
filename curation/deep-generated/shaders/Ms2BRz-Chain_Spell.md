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

## 视觉判断

截图是黑白灰的魔法阵：中心有一颗透明球体，里面像困住风暴/漩涡，外圈环绕断裂链条和半透明三叶形能量带，上方还有向内落下的白色粒子/短线。画面像 raymarch 魔法草图。

## 代码理解

`mapSpell` 负责三组旋转 spell/能量带，`mapChain` 通过 `posChain` 把 torus 链环沿圆周重复并错开，形成断裂链条。`mapCore` 生成中心球内的重复 torus/扰动结构，注释也说它是 storm trapped in a sphere。`getLocalWave` 与 `getWorldWave` 给环和链条添加波动动画。

主 march 循环每步同时查询 `mapSpell`、`mapCore` 和 `mapChain`，使用 volume collision 阈值让能量带和链条都可半透明累积。鼠标可控制相机。源码注释说明使用了 IQ、Mercury、LJ、Koltes、Duke 的代码片段。

## 重写简介

一个魔法链环 raymarch 草图。它用重复 torus 构造破碎链条，用旋转 SDF 能量带构成外层 spell，再把扰动风暴封进中心球体，通过体积式累积渲染出黑白发光的魔法封印。

## 可复用技巧

- 链条可由 torus 沿圆周重复并交替旋转构造。
- 能量带和实体链条可以共享 march 循环，但使用不同命中阈值和材质。
- 中心球体内嵌扰动核心，是魔法阵类视觉的高识别结构。
- 在文档中记录借用代码来源，比只看最终图更重要。

## 局限

- 源码中未看到明确许可声明。
- 作者说明使用了多位 shader 作者代码片段，后续复用需追踪来源。
- 当前截图是灰度版本，可能没有覆盖动态相机和粒子变化。

## 二次复查记录

Chain Spell 是“魔法阵题材的体积式 SDF 草图”。它没有传统表面光照，也几乎没有颜色，画面主要由 raymarch 过程中穿过薄距离场时累积的灰度 shade 组成。教学时应放在 magical SDF assembly / volumetric accumulation，而不是普通实体建模。

结构分成三块。`mapSpell` 把空间按球面角 `a=atan(p.z,p.x)` 和长度 `l=length(p)` warp 到环绕中心的圆柱带：`p.z=l-1.+.1*lw`，再用 `p.yz *= rot(t+a*2.)` 做 torsade 扭转，最后用长 box 减去 cylinder 得到旋转能量带。`mapChain` 通过 `moda(p.xz,count)` 做极坐标重复，把 torus 链环沿圆周排列，两组链条交错旋转，`posChain` 还会根据 `getLocalWave` 把链条断裂、外推、扭动。

中心核心 `mapCore` 把空间做极坐标重复和线性重复，叠加多个 torus，再用 `max(-scene, sdSphere(p,.6))` 把这些扰动限制在球形核心内，形成“storm trapped in a sphere”。`getLocalWave` 和 `getWorldWave` 让 spell、chain、core 都带有统一节奏，虽然当前输出是灰度，运动中会比静帧更可读。

主循环 `STEPS=30` 每步同时查询 `distSpell=min(mapSpell,pos,mapCore)` 和 `distChain=mapChain`。如果 `dist < BIAS` 就增加 shade；如果链条比 spell 更近，认为命中非透明体，直接把 shade 设为剩余步数并 break。之后步长取 `abs(dist)` 加随机 dithering，再至少走 `DIST_MIN`。这种写法把透明能量带和实体链条放进同一个 march 过程，简洁但容易有噪声/厚度依赖。

## 后续复查重点

- 教学书中与魔法阵/能量环/链条 SDF 归并，拆出 chain repetition 和 volume threshold 两个技巧。
- 可补 `moda` 极坐标重复如何把一个 torus 变成一圈链条。
- 前端标签建议补 magic-circle-sdf、polar-chain-repetition、volumetric-gray-accumulation、borrowed-code-caveat。

## 质量审计记录

审计结论：这篇应归入 magical SDF assembly / polar chain repetition / volumetric threshold accumulation。它不是常规表面材质渲染，而是把链条、能量带和球内风暴都放进同一个灰度体积累积 march。

教学手册中建议拆三层结构：`mapSpell` 把空间扭成围绕中心的旋转能量带；`mapChain` 用 `moda` 极坐标重复和两组 torus 交错构成断裂链环；`mapCore` 对空间做极坐标和线性重复，多个 torus 被 `sdSphere` 限制在中心球内。主循环每步同时比较 `distSpell` 和 `distChain`，小于 `BIAS` 就增加 shade，链条更近时按非透明实体提前终止。

质量边界：源码未见明确许可证，并注明使用 IQ、Mercury、LJ、Koltes、Duke 的代码片段。学习书可以复用“极坐标链条”和“薄场体积累积”的概念，但不应把整段代码当作清洁模板。
