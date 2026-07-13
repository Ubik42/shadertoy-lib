# Squishy balls

```yaml
id: ltjBzK
name: Squishy balls
author: nimitz
source_url: https://www.shadertoy.com/view/ltjBzK
local_folder: assets/love-top-1000/000139-ltjBzK-Squishy_balls
thumbnail: assets/love-top-1000/000139-ltjBzK-Squishy_balls/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback simulation + raymarch rendering 的紧凑案例。

## 视觉理解

本地缩略图展示的是透明立方体容器中的几颗彩色软球，球体互相挤压、变形，并在容器边界内运动。它不是太空题材；“moon-like gravity”只是作者对物理运动的描述。更准确的分类是 deformable SDF balls、inverse metaballs、feedback physics、contained glass box、PBR material demo。

原始标签包括：sdf, deformation, physics, pbr。

原始描述线索：aka Inverse metaball (Featuring moon-like gravity)。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 self-feedback buffer + image，复杂度为 medium。`Buffer A` 在前两行像小型状态纹理一样保存 5 个球的位置和速度，`Image` 读取这些状态后做 deformable SDF/raymarch 渲染。

主要技术归类应收敛为：SDF deformation、inverse metaballs、state stored in buffer pixels、simple physics feedback、raymarching、ambient occlusion、soft shadow、PBR-ish shading、transparent container box。

- GLSL 行数：424
- GLSL 字节数：11635
- 主要函数名：`calcAO`, `hash3`, `iBox`, `mainImage`, `map`, `march`, `normal`, `rotx`, `roty`, `sbox`, `shade`, `shadow`, `smax`, `tri`, `tri3`, `triNoise3d`

- bufferReads: 0
- textureSamples: 15
- loops: 8
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 13
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `buffer_a.glsl` 只使用输出纹理前两行：`y=0` 保存球的位置和半径，`y=1` 保存速度；其余像素直接 discard。
- 每隔 `iFrame % 1800 == 20` 会重置 5 个球的初始位置、半径和随机速度。
- `map(p, sp2)` 先计算当前球到其他球和盒子的距离，`normal` 估计受力方向；速度根据 `exp(-dst*8 + 1.75)` 做排斥，加摩擦、重力和 clamp 后写回 buffer。
- `image.glsl` 读取 5 个位置，把每个球的距离场与其他球的负距离做 `smax/mix`，形成“反向 metaball”式挤压变形。
- `march` 对变形距离场步进，`normal`、`calcAO`、`shadow`、`shade` 提供法线、环境遮蔽、软阴影和 PBR 风格高光；`iBox` 用于渲染外层透明盒子边界。

### 教学拆解建议

- 录制一段本地预览，确认球体重置周期、碰撞变形和透明盒子渲染是否正常。
- 单独整理“前两行 buffer 像素保存对象状态”的示意图，便于后续写 Shadertoy feedback simulation 教程。
- 如果扩展为更多球，需要评估距离场组合和纹理 fetch 成本。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质。难度 4，定位：核心样本。

学习说明：

Squishy balls 是一个把简化物理状态写进 feedback buffer，再用 SDF 变形渲染软球碰撞的 shader。它的价值不只是“几个球在盒子里动”，而是展示了 Shadertoy 中如何用纹理像素保存对象状态，并把状态反馈给下一帧的几何生成。视觉上适合索引为软体球、挤压变形、透明容器、程序物理；算法上适合作为 feedback simulation + raymarch rendering 的紧凑案例。

学习要点：
- 用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。
- 物理和渲染拆 pass：Buffer A 只管位置/速度，Image 只管距离场和材质，职责清楚。
- 用 smax(dm, -d[i]) 这类 smooth maximum 组合方式制造球体之间互相压扁/排斥的“反向 metaball”外形。
- 简单指数排斥 + 摩擦 + 重力就能产生有生命感的软体运动，不一定需要完整刚体/软体求解器。

练习方向：
- 第一阶段画状态纹理布局。Buffer A 前几行中第 0 行存球位置/半径，第 1 行存速度，其余像素 discard 或忽略；用二维调试条显示 5 个球的状态。
- 第二阶段分阶段实现物理。依次加入 reset、指数排斥、重力、阻尼、速度 clamp 和盒体约束；每加一项都显示位置/速度变化，确认物理 pass 不依赖 Image pass 的材质逻辑。
- 第三阶段调软体近似。用其它球体和盒体距离估计受力方向，比较排斥强度、摩擦和 clamp 对“软体感”的影响，明确这不是体积守恒软体求解。
- 第四阶段分离普通球与挤压球。Image pass 读取状态后先渲染普通球，再加入 `smax(dm,-d[i])` 之类 smooth maximum 做反向 metaball 挤压，对比互相穿透、软融合和压扁排斥三种外形。
- 第五阶段处理透明容器。外层透明盒体用解析 box intersection 单独处理，再叠 AO、shadow、反射和 PBR-ish 高光，避免把盒子也混进软球 SDF 导致结构混乱。
- 第六阶段做规模测试。把球数从 5 增加到 8/12，记录状态读取、两两作用、SDF 组合和 raymarch 成本如何上升。
- 第七阶段写学习定位。把它归为 feedback buffer 小型状态表 + SDF deformation 案例，学习重点是状态保存、视觉物理和渲染解耦，不是严谨软体物理。
- 增加状态表调试面板。显示 Buffer A 第 0 行位置/半径、第 1 行速度、reset 帧、球 id 和有效 texel 区域，帮助读者理解 feedback buffer 如何替代对象数组。
- 做物理项贡献分解。指数排斥、重力、阻尼、速度 clamp、盒体反弹分别开关，并输出每项对速度的增量。
- 建 deformation 对照。普通球、smooth union、inverse metaball 挤压、强排斥变形四版并排，说明视觉软体感来自距离场组合而不是真实软体求解。
- 做容器独立渲染图。软球 SDF、解析透明盒、盒边高光、球影/AO 和最终合成分层，强调容器不应混入主软球距离场。
- 前端展示建议：提供 state texture rows、physics force toggles、deformation mode compare、container pass、scale-cost table 和 CC BY-NC-SA 提示。

## 其他信息

### 可复用技巧

- 用 buffer 的少量像素保存对象状态，适合 Shadertoy 这类没有结构化 uniform 数组更新能力的环境。
- 物理和渲染拆 pass：Buffer A 只管位置/速度，Image 只管距离场和材质，职责清楚。
- 用 `smax(dm, -d[i])` 这类 smooth maximum 组合方式制造球体之间互相压扁/排斥的“反向 metaball”外形。
- 简单指数排斥 + 摩擦 + 重力就能产生有生命感的软体运动，不一定需要完整刚体/软体求解器。
- 外层玻璃盒可以用解析 box intersection 单独处理，不必并入主 SDF 造成材质逻辑混乱。

### 局限

- 作者注释说明 deformable 版本会带来多项式级 SDF 计算增长；球数量扩大后会很快变慢。
- 物理是视觉近似，不是严格体积守恒或稳定软体模拟。
- License 为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，工程复用时要注意非商业和相同方式共享限制。

### 二次复查记录

这条应放在“反馈 buffer 作为小型模拟状态”的章节。它表面上是软球 raymarch，真正重要的是 Buffer A 把 5 个球的位置/半径和速度写进纹理的前几行：渲染 pass 不负责更新物理，只读取这些状态来构建场景。Shadertoy 没有普通意义上的结构化 uniform 数组持久化，这里用 feedback texture 充当简化的粒子状态表。

Buffer A 的更新逻辑适合拆成三个层次读。第一层是状态布局，超出少数像素直接 `discard`，只保留需要写的状态 texel；第二层是周期 reset，`iFrame%1800` 附近重新给球体位置和速度；第三层是动力学，利用其它球体构成的隐式场、表面 normal、距离和盒体边界来计算挤压、反弹、重力和阻尼。它不是通用刚体求解器，但足够产生“挤在盒子里的软球”错觉。

Image pass 则展示状态如何转成视觉：`map()` 读取当前球状态，把多个球的距离用 `smax`/soft composition 混成一个可变形体，再用透明盒体、AO、shadow 和基于 PBR 笔记的 shading 做出玻璃盒与半透明软材质。教学时应强调“模拟 pass”和“渲染 pass”的职责边界。改写时可以先把 Buffer A 可视化成二维状态条，再调球数、半径和 reset 周期，这比直接改渲染颜色更能理解它的结构。

### 质量审计记录

审计结论：这是用 feedback buffer 像素保存少量对象状态、再用 SDF 变形渲染软球的案例，源码标注 CC BY-NC-SA 3.0。它应放在 systems.simulation-fluid-particles / buffer-state simulation 节点，并与 SDF deformation 和 PBR-like 材质章节交叉引用。

教学拆解应分 pass：Buffer A 把 5 个球的位置/半径和速度写在纹理前几行，负责 reset、排斥、重力、阻尼和盒体约束；Image pass 读取这些状态，用 `smax`/soft composition 把多个球场混成互相挤压的反向 metaball 外形，再渲染透明容器、AO、shadow 和高光。这个案例很好说明 Shadertoy feedback buffer 可以充当小型结构化状态表。

质量边界：物理是视觉近似，不保证体积守恒或稳定软体约束；球数增加会让状态读取、相互作用和 SDF 组合成本快速上升。手册中应配“前几行状态纹理布局”示意，并保留非商业授权约束。
