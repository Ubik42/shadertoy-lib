# Turn n' Burn

```yaml
id: MlscWX
name: Turn n' Burn
author: ingagard
source_url: https://www.shadertoy.com/view/MlscWX
local_folder: assets/love-top-1000/000236-MlscWX-Turn_n_Burn
render_sample: artifacts/render-samples/MlscWX-Turn_n_Burn.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。

## 视觉理解

截图是一架带双喷焰的科幻/军用飞机从森林、湖泊和群山上空飞过。画面有明显的后期色散、轻微景深/眩光和黄昏天空，机身细节非常多，地表与云层也不是简单背景。它更像一个可控飞行演示，而不是单张飞机模型图。

## 代码理解与教学拆解

### 当前代码阅读

这是多 buffer 组合出的飞行场景。Buffer A 是数据 buffer，维护飞机运动、键盘控制、导弹发射/更新和效果开关。Buffer B 是 TERRAIN BUFFER，负责高度地形、森林/湖面/云、烟迹、导弹和爆炸等环境内容。Buffer C 是 PLANE BUFFER，用大量 SDF/距离函数拼出飞机、挂载舱、导弹和灯光。Image pass 再把飞机、地形和后期效果合成，加入 sun flare、爆炸 flare、色差和最终调色。

所以画面里“飞机在地景上空飞行”的关系并不是贴图叠加，而是状态 buffer 驱动相机和对象位置，地形 pass 与飞机 pass 各自渲染，再由 Image pass 做电影感合成。源码注释还说明了控制方式和优化开关，说明作者把它当作一个实时演示系统来组织。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个多 pass 飞行演示 shader。数据 buffer 管理飞机、键盘和导弹状态，地形 buffer 渲染森林湖泊、云、烟迹和爆炸，飞机 buffer 用 SDF 构建高细节机体，最终由后期合成成带眩光和色散的黄昏低空飞行画面。

学习要点：
- 这是 multi-pass game-like flight demo：Buffer A 状态表、Buffer B 环境、Buffer C 飞机主体、Image 后期共同组成实时演示系统。
- Buffer A 固定 texel 保存飞机姿态、速度、相机、效果开关、导弹和爆炸，是运行时数据库。
- Buffer B 根据状态渲染 terrain、forest、water、cloud、missile、smoke trail 和 explosion，让环境响应短生命周期对象。
- Buffer C 单独 raymarch 高细节 plane SDF、引擎、机翼、导弹挂点和灯光，和大范围地形分开优化。
- Image 合成不同 pass，并用 AA、chromatic aberration、lens flare、grain、lens dirt 和爆炸/太阳 flare 统一成镜头画面。

练习方向：
- 先把它当成“单 shader 里的微型飞行游戏架构”来拆，不要只看画面：画出 Buffer A/B/C/Image 的数据流，其中 Buffer A 是固定 texel 组成的运行时数据库，负责存相机、飞机、速度、导弹、爆炸等状态；Buffer B 读取这些状态生成地形、云、导弹烟迹和爆炸影响；Buffer C 独立渲染飞机主体；Image 再做合成和镜头后期。
- 做一个最小飞行状态表，至少包含位置、速度、俯仰、滚转、油门、相机朝向、导弹槽位和爆炸计时，并把每个字段映射到状态纹理中的具体坐标；然后写一个极简版本，只让飞机能前进、转向、发射一个导弹，验证“用纹理像素存游戏状态”的基本模式。
- 让环境 pass 读取导弹和爆炸状态，先画一条简单烟迹，再让爆炸半径影响地面颜色、云层亮度或局部体积雾；学习重点是理解环境不是静态背景，而是通过共享状态与主体行为发生耦合，这也是这个 shader 比普通 raymarch 景观更复杂的地方。
- 把 Buffer C 的飞机主体做成可独立调试的输出：一版输出 material id，一版输出法线，一版输出深度或遮罩，再与环境合成。这样可以确认飞机 SDF/网格化主体、相机匹配、遮挡和边缘混合各自有没有问题，而不是在最终画面里盲调。
- 分别关闭色差、flare、grain、lens dirt、曝光曲线和运动相关抖动，观察后期如何把地形、云、飞机、烟迹和爆炸压进同一个镜头语言里。最后写清这种多 pass 作品的学习边界：它适合拆解状态组织、pass 分工和镜头合成，但不能直接当通用游戏引擎结构照搬；原作授权约束也要在复用时单独确认。
- 增加 runtime database viewer。把 Buffer A 的飞机姿态、速度、相机、导弹槽位、爆炸计时和效果开关解码成表格，支持按 texel 地址查看。
- 做 pass dependency graph。Buffer A 状态、Buffer B 环境、Buffer C 飞机、Image 后期的读取关系和输出内容用图展示，作为多 pass 游戏化 shader 的教材入口。
- 建交互录制计划。默认飞行、转向、发射导弹、爆炸、效果开关五段录屏/关键帧，后续补全本地验证时直接按该清单执行。
- 做主体/环境合成诊断。飞机 mask、深度、材质 id、地形深度、云/烟/爆炸、最终后期分层输出，定位遮挡和色彩统一问题。
- 前端展示建议：提供 state texture database、pass graph、flight replay queue、plane/environment layer peel、postprocess toggles 和 CC BY-NC-SA badge。

## 其他信息

### 可复用技巧

- 复杂场景可以按“状态、环境、主体、后期”拆成多个 pass。
- 车辆/飞机类主体适合单独 buffer 渲染，便于和地形分辨率、采样策略分开优化。
- 导弹、爆炸、烟迹这类短生命周期对象可由数据 buffer 统一调度。
- 后期色差和 flare 能把不同 pass 的内容融合成更像镜头拍摄的画面。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，需要保留非商用/相同方式共享限制。
- 本地截图没有测试键盘和鼠标控制，只验证了默认飞行画面。
- 场景高度工程化，后续分类应同时标为 flight demo、terrain rendering、SDF vehicle、multi-pass game-like scene。

### 二次复查记录

这个 shader 最值得学习的地方不是某一个飞机 SDF 或某一段云，而是它把 Shadertoy 组织成了一个小型飞行演示系统。Buffer A 像一张极小的运行时数据库，用固定 texel 地址保存转向、滚转、方向舵、速度、俯仰、飞机位置、爆炸计数、效果开关和导弹字段；键盘输入先改变这些状态，再由后续 pass 消费。这样一来，“飞机飞过森林湖泊并发射导弹”就不是画面上的装饰，而是有持续状态、有生命周期对象、有环境反馈的交互场景。

地形和主体也被清晰拆开。Buffer B 根据同一套状态渲染高度地形、森林、湖泊、云、烟迹、导弹和爆炸，爆炸位置还会影响附近地表与植被表现；Buffer C 单独用 SDF 搭飞机机体、引擎、机翼、导弹挂点和灯光；Image pass 最后把这些内容合成，并加入太阳眩光、爆炸 flare、色差和调色。学习它时可以按“状态机 -> 环境响应 -> 载具主体 -> 镜头后期”的顺序拆，不要从任意一段距离函数开始硬读。

它的独特亮点在于工程分层很像游戏原型：短生命周期的导弹、爆炸、烟迹由数据 buffer 调度，长生命周期的飞机姿态和速度由状态 buffer 维护，高成本主体与大范围地形分开渲染。对教学手册来说，它适合作为“多 pass 游戏化 shader”的案例，说明 shader 不只能生成一张图，也能用纹理反馈承载一个简化的实时系统。

### 质量审计记录

审计结论：这篇应作为 multi-pass game-like shader system / flight demo capstone，而不是“飞机 SDF”或“地形风景”单点案例。它用数据 buffer、环境 pass、飞机 pass 和后期 pass 组织出带状态、控制和生命周期对象的实时演示。

教学手册中建议按系统架构讲：Buffer A 是运行时状态表，固定 texel 保存飞机姿态、速度、相机、效果开关、导弹和爆炸；Buffer B 根据状态渲染 terrain、forest、water、cloud、missile、smoke trail 和 explosion；Buffer C 单独 raymarch 高细节 plane SDF、挂载、引擎和材质；Image 读取前面结果做 AA、chromatic aberration、lens flare、grain、lens dirt 和爆炸/太阳 flare。它能说明 Shadertoy 多 buffer 可以承载简化游戏循环。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，且本地截图只验证默认画面，没有覆盖键盘控制、导弹发射和效果开关。教学书中可作为 capstone 系统案例，后续应补交互录屏或状态 pass 调试图。
