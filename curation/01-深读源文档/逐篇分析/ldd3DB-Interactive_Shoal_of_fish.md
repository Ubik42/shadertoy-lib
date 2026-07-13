# Interactive Shoal of fish

```yaml
id: ldd3DB
name: Interactive Shoal of fish
author: iapafoto
source_url: https://www.shadertoy.com/view/ldd3DB
local_folder: assets/love-top-1000/000272-ldd3DB-Interactive_Shoal_of_fish
render_sample: artifacts/render-samples/ldd3DB-Interactive_Shoal_of_fish.png
deep_status: reviewed_visual_and_code
```

## 简介

一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。

## 视觉理解

截图是深蓝色背景上的一小群白色鱼，鱼群集中在画面中央附近，形体非常简化，像二维剪影。它的重点明显不在写实水体，而在“鱼群会互相影响、会被鼠标驱赶”的交互行为。

## 代码理解与教学拆解

### 当前代码阅读

Common 里定义基础常量，Buffer A 保存每条鱼的位置和速度。每个鱼对应一格或一行纹理数据，`Fish(i)` 从缓冲读取状态。更新时先处理鼠标排斥力，再遍历其他鱼，根据距离做近距离避让、方向调整或聚合倾向，最后写回新的位置/速度。

Image pass 负责绘制。`sdFish(i,p,a)` 用一个简单二维距离场画鱼体，`mainImage` 遍历全部鱼，把每条鱼按其位置和朝向叠到画面上。它是典型的“Buffer 保存 agent 状态，Image 只负责可视化”的多 pass 小型群体系统。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿。难度 4，定位：核心样本。

学习说明：

一个交互式二维鱼群 shader。它用 Buffer A 为每条鱼保存位置和速度，通过鼠标排斥和鱼之间的局部规则更新运动，再用简单 SDF 鱼形在 Image pass 中绘制白色鱼群。

学习要点：
- 多 agent 状态可以直接存进缓冲纹理，每条鱼占一个 texel，`xy` 存位置、`zw` 存速度。
- Buffer A 负责持久状态更新，Image pass 只读取状态并绘制鱼形，这种拆分比把行为和绘制混在一起更容易调试。
- 鼠标排斥、边界回拉、邻居吸引/分离组合成基础群游行为；它不追求完整物理，而追求稳定、可读的群体运动。
- 速度和加速度 clamp 是保持系统稳定的关键；全鱼遍历是 O(N^2)，适合小规模演示，不适合无限扩展。
- 鱼的朝向来自速度方向，尾部摆动来自时间和索引扰动，说明 agent 视觉形态可以完全从行为状态派生。

练习方向：
- 第一阶段建立 agent 表。Buffer A 一行 texel 中每条鱼 `xy` 存位置、`zw` 存速度，并写 `Fish(i)`/`SaveFish(i)` 作为唯一读写入口，避免行为逻辑到处直接采样纹理。
- 第二阶段做状态调试视图。显示位置点云、速度方向线、速度长度热力图、加速度热力图和边界回拉力；无交互力时先确认初始化和阻尼稳定。
- 第三阶段逐项加入局部规则。依次开启近距离分离、中距离吸引、速度方向轻微对齐、鼠标排斥，记录从散点、聚团、环绕到可控逃逸的变化。
- 第四阶段做稳定性控制。给加速度和速度分别 clamp，暴露阈值，对比无 clamp、只限速、同时限速限加速度三种状态，观察反馈 buffer 最常见的爆散和冻结问题。
- 第五阶段分离行为与外观。Image pass 只读取状态并调用 `sdFish` 绘制朝向和尾摆，再替换成鸟、虫、飞船或抽象粒子，验证行为模拟和符号外观可独立演进。
- 第六阶段加入交互练习。把鼠标从单一排斥改成吸引、旋涡、障碍物和目标点四种模式，检查状态更新是否仍然稳定，并为前端暴露交互模式开关。
- 第七阶段记录复杂度边界。标注全鱼遍历是 O(N^2)，适合小规模演示；后续扩展需要空间哈希、邻域搜索、更完整 boids 对齐项和多 buffer 分块。
- 第八阶段整理学习定位。把它归为 feedback buffer 中的多 agent 入门案例，学习重点是状态保存、稳定更新、交互力和绘制解耦，而不是鱼形 SDF 的美术细节。

### 学习拆解与前端展示补充

- 增加 agent-state table。按鱼 id 显示 texel 坐标、position.xy、velocity.zw、speed、acceleration、mouse force、neighbor force 和边界回拉。
- 做 behavior-force toggles。分别开关分离、吸引、对齐、鼠标排斥、边界回拉、速度 clamp 和加速度 clamp，观察群体稳定性。
- 建 BufferA-vs-Image split。Buffer A 显示状态点云、速度向量和热力图；Image 显示 `sdFish` 鱼形、朝向、尾摆和背景 halo。
- 做 complexity-boundary panel。展示小规模全局遍历、O(N^2) 成本、邻域搜索扩展方向、空间哈希草案和不同鱼数量帧率风险。
- 前端展示建议：提供 BufferA/Image pass split、per-agent inspector、force-vector overlay、mouse interaction modes、velocity/acceleration heatmap、CC BY-NC-SA badge 和“每 texel 一个 agent 的小规模鱼群模板非完整 boids 引擎”提示。

## 其他信息

### 可复用技巧

- 多 agent 状态可以直接存进缓冲纹理，每个像素/texel 对应一个个体。
- 鱼群、鸟群、粒子群都可从“避让 + 对齐 + 聚合”规则开始。
- 行为模拟和绘制拆分后，视觉形状可以随时替换。
- 鼠标力场是测试群体交互最简单有效的入口。

### 局限

- 鱼形和背景非常简化，不表现真实水体或生物细节。
- 个体数量受循环和缓冲布局限制，规模不宜过大。
- 当前规则偏示范性质，不是完整 boids 物理实现。

### 二次复查记录

这个 shader 是理解“每个 texel 一个 agent”的最小清晰案例。Buffer A 只用一行纹理保存鱼群状态：每条鱼的 `xy` 是位置，`zw` 是速度，`Fish(i)` 直接从第 i 个 texel 读取状态。这样 agent 系统不需要数组对象或 SSBO，也能在 Shadertoy 的普通 buffer 里持续更新。

行为更新由几类力相加：边界用 `1/abs(pos)` 形式把鱼推回画面内；鼠标位置产生强排斥力，按住鼠标时鱼群会被驱赶；遍历其他鱼时，根据距离函数产生吸引/排斥混合力，近处避免重叠，远处维持聚集；最后加速度和速度分别按 `MAX_ACC`、`MAX_VEL` 限幅。它不是标准 boids 的三项显式“分离、对齐、聚合”，但效果上完成了局部交互群体。

Image pass 完全不参与行为，只把 agent 状态解释成鱼形。`sdFish` 用旋转后的二维距离场生成鱼体和尾部，并用 `cos(i+9*iTime)` 做轻微摆动；朝向来自速度 `atan(fish.w, fish.z)`。背景 halo 则根据速度长度从蓝到红混色，给运动状态一个可视化反馈。

迁移时可以把它作为粒子/群体系统模板：状态 buffer 保存位置速度，更新 pass 负责力和积分，渲染 pass 负责形状。要扩展到更大群体，需要空间划分或邻域加速；要提高生物可信度，需要显式对齐项、视野角、随机目标和避障，而不是每条鱼全局遍历所有其他鱼。

### 质量审计记录

审计结论：这篇应放在多 agent 状态 buffer / 群体模拟入门章节。截图只有 40 条左右白色小鱼，视觉很简化，但源码清楚展示了 Shadertoy 里“每个 texel 一个个体”的状态保存方式：Buffer A 存位置和速度，Image pass 只读状态并绘制鱼形。

教学重点是状态更新管线，而不是鱼形 SDF。`Fish(i)` 从第 i 个 texel 读取 `xy` 位置和 `zw` 速度；更新时叠加边界力、鼠标排斥、鱼之间的吸引/排斥、阻尼，再用 `MAX_ACC` 和 `MAX_VEL` 限幅。这是从静态 shader 进入反馈模拟、粒子系统和 boids 的很好入口。

质量边界：许可为 CC BY-NC-SA 3.0；当前算法是全局遍历所有鱼，数量上去会很快变慢。教学书中应把它当作小规模 agent 系统模板，后续可延伸到空间哈希、邻域搜索、对齐项和更复杂行为规则。
