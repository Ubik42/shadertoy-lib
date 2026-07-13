# Bacterium

```yaml
id: MdBSDt
name: Bacterium
author: vgs
source_url: https://www.shadertoy.com/view/MdBSDt
local_folder: assets/love-top-1000/000149-MdBSDt-Bacterium
thumbnail: assets/love-top-1000/000149-MdBSDt-Bacterium/thumbnail.jpg
render_sample: artifacts/render-samples/MdBSDt-Bacterium.png
deep_status: reviewed_visual_and_code
```

## 简介

Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 UV 纹理贴附和 raymarch AA。

## 视觉理解

本地截图显示一个绿色显微镜式生物场景：大量胶囊状细菌漂浮在黑色空间里，部分近景细菌有黄色/绿色纹理和发光边缘，背景还有带刺球体。它不是后处理滤镜，而是 raymarch 生成的 SDF 生物体阵列。

应归入 raymarching-sdf、patterns-geometry、lighting-materials、texture-media 和 visual-composition。原始描述提到作者第一次尝试 eiffie 的 AA 方法，因此它也是一个 raymarch 边缘抗锯齿示例。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，使用一张 texture 做三平面/立方体式表面纹理和 bump。`spikedBall` 用空间重复和角度重复 `rep` 生成带刺球体；`capsules` 在 4 单位网格中重复胶囊体，并按 cell id 和时间旋转，制造漂浮细菌阵列。`map` 取 spiked ball 和 capsule 的最小距离。

`normal` 对距离场做差分；`cubeMap` 根据法线权重采样 `p.yz/p.xz/p.xy` 三个平面，得到没有 UV 的表面纹理；`bumpMap` 再从纹理梯度扰动法线。`shade` 在绿色和黄色之间按纹理值混色，并用视角项强调边缘亮度，远距离用 `exp(-.008*t*t)` 衰减。

`mainImage` 的 raymarch 部分实现了 eiffie 风格的抗锯齿辅助：在 march 过程中记录几个可能越过细薄结构的位置到 `stack`，命中后用这些候选点重新混合 shading，减轻小物体边缘闪烁和锯齿。

### 教学拆解建议

- 抽一页“胶囊 SDF -> 重复细菌群 -> 三平面 bump”的步骤图。
- 记录 eiffie AA 方法与普通 supersampling 的差别。
- 与 Larval 区分：Bacterium 是具体生物形体阵列，Larval 是 KIFS 抽象有机分形。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 UV 纹理贴附和 raymarch AA。

学习要点：
- 胶囊 SDF 是细菌、虫体、血管和管状生物的基础形体，本例用网格重复和 cell id 组织漂浮菌群。
- `spikedBall` 通过空间重复和角度重复生成带刺球体，适合学习“重复坐标如何生成放射生物结构”。
- `cubeMap` 按法线权重在 `p.yz/p.xz/p.xy` 三个平面采样纹理，为无 UV 的 SDF 表面提供有机花纹。
- `bumpMap` 使用纹理梯度扰动法线，让低几何复杂度的胶囊和刺球拥有显微镜式表面细节。
- raymarch 过程中保存跨过细薄结构的候选点到 `stack`，命中后混合 shading，是大量细小重复物体的抗锯齿技巧。

练习方向：
- 第一阶段做胶囊细菌阵列。用 capsule SDF 和网格重复生成漂浮细菌，显示 cell id、随机旋转、个体位置和局部坐标，确认每个细菌不是独立 mesh。
- 第二阶段调个体变化。用 cell hash 控制胶囊长度、半径、弯曲、旋转和颜色，比较规则阵列和随机菌群的显微镜读感。
- 第三阶段做带刺球背景。用角度 `mod` 和空间重复生成 spiked ball，测试刺数量、半径、重复尺度和随机扰动，理解放射结构来自坐标重复。
- 第四阶段加入无 UV 纹理。对 SDF 表面做三平面 texture 采样，按法线权重混合 `p.yz/p.xz/p.xy` 三个方向，检查接缝、方向拉伸和尺度不一致。
- 第五阶段加入 bump 细节。用 `bumpMap` 从纹理梯度扰动法线，对比纯几何、三平面花纹、bump 法线和最终绿色显微镜质感。
- 第六阶段实现 raymarch AA。march 过程中保存可能跨过细薄结构的候选点到 stack，命中后混合候选 shading，观察细菌边缘和刺结构的锯齿改善。
- 第七阶段做显微镜调色。分别调绿色半透明、暗场显微、荧光染色三套 palette，确认材质语义和几何阵列可以分开。
- 第八阶段写生物边界。把它与 Larval 等抽象有机分形区分为胶囊生物阵列 + 三平面 bump；没有真实生物碰撞、流体运动或半透明物理。
- 增加 SDF 形体分层视图。分别显示 capsule 距离、spiked ball 距离、二者 min 后的场、当前命中 obj 类型和法线，帮助学习者分清“菌体阵列”和“背景带刺球”的来源。
- 做三平面纹理接缝测试。旋转单个胶囊并固定相机，显示三个投影平面的权重、采样 UV 和最终混合，检查无 UV 贴图在弯曲胶囊上的拉伸与接缝。
- 做 bump 法线误差对照。并排展示原始 SDF normal、纹理梯度 bump normal、混合 normal 和最终高光，说明显微镜质感如何从低几何复杂度中被补出来。
- 做 AA stack 可视化。把 march 过程中记录的候选点数量、候选距离、候选 shading 权重画成热图，观察细小胶囊和尖刺边缘为什么更需要额外候选采样。
- 前端学习页建议提供“几何重复 / 三平面纹理 / bump 法线 / AA 候选点 / 显微镜调色”五个同步视图，把它作为 SDF 有机阵列教学样本。

### 学习拆解与前端展示补充

- 这篇应作为 SDF 有机体阵列与无 UV 贴图案例。前端要把 capsule 细菌、spiked ball、二者 min 合成、命中 obj 类型和最终显微镜调色分开显示。
- 几何重复层需要调试视图：cell id、局部坐标、胶囊长度/半径/旋转、带刺球角度重复、空间重复尺度。用户应能看到菌群来自程序重复，不是模型或粒子资源。
- 三平面纹理与 bump 是材质核心。前端应显示三个投影平面的权重、采样 UV、原始法线、bump 后法线和最终高光，让无 UV 的 SDF 表面贴附过程可验证。
- raymarch AA stack 值得单独展示：候选点数量、候选距离、候选 shading 权重和边缘热图。大量细小重复胶囊时，抗锯齿不是装饰，而是稳定视觉的关键。
- 前端展示建议：做成“Bacterium SDF 生物阵列实验台”，包含几何重复、三平面纹理、bump 法线、AA 候选点、显微镜调色、纹理输入状态和非真实生物模拟边界。

## 其他信息

### 可复用技巧

- 胶囊体是细菌、虫体、管状生物的基础 SDF。
- 对角度做 `mod` 可以快速生成放射状刺结构。
- 三平面 texture 采样适合给程序几何增加表面细节。
- 用 texture 梯度扰动法线，可以在低几何复杂度下增加有机质感。
- raymarch 过程中保存边缘候选点，有助于给细小重复结构做抗锯齿。

### 局限

- 物体之间没有碰撞避让，源码注释也说明 collision avoidance 仍需改进。
- 生物运动主要是 cell 内旋转，不是真实流体或粒子模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/MdBSDt-Bacterium.png`
- 本地源码：`assets/love-top-1000/000149-MdBSDt-Bacterium/image.glsl`
- 输入资源：`texture` x1，本地预览可加载。

### 二次复查记录

这篇适合放在“有机 SDF 与三平面纹理”的学习单元。几何层其实很简洁：`capsules` 在网格中重复胶囊体，`spikedBall` 用角度/空间重复生成带刺球，`map` 取二者最小值。显微镜式丰富感主要来自纹理、bump 和边缘亮度，而不是复杂生物模拟。

教学重点有两层。第一层是形体词汇：胶囊 SDF 适合表达细菌、虫体、血管、管状生物；放射状刺可以通过重复角度快速构造。第二层是无 UV 贴图：`cubeMap` 按法线权重在三个平面采样纹理，`bumpMap` 用纹理梯度扰动法线，给简单几何增加有机表面。

它还展示了 raymarch AA 的一个实用方向：在 march 过程中记录可能跨过细薄结构的位置到 `stack`，命中后用候选点重新混合 shading。对于大量细小重复胶囊，这比只靠最终命中点更能缓解闪烁和锯齿。

### 质量审计记录

审计结论：这是重复胶囊/带刺球 SDF 生物体、三平面纹理和 raymarch AA 案例，源码没有明确统一许可证。它应放在有机 SDF 形体与无 UV 贴图章节。

教学拆解应分三层：几何层用 capsule 表达细菌，用角度/空间重复构造 spiked ball；材质层用 cubeMap/tri-planar texture 和 bumpMap 给简单几何增加绿色有机纹理；渲染层在 raymarch 中记录边缘候选 stack，改善细小重复结构的锯齿和闪烁。

质量边界：没有真实生物碰撞、流体运动或半透明物理；纹理输入决定表面观感。手册中应把它与 Larval 区分为“具体形体阵列”与“抽象分形有机体”。
