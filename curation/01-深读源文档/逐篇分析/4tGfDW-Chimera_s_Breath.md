# Chimera's Breath

```yaml
id: 4tGfDW
name: "Chimera's Breath"
author: nimitz
source_url: https://www.shadertoy.com/view/4tGfDW
local_folder: assets/love-top-1000/000489-4tGfDW-Chimera_s_Breath
thumbnail: assets/love-top-1000/000489-4tGfDW-Chimera_s_Breath/thumbnail.jpg
render_sample: artifacts/render-samples/4tGfDW-Chimera_s_Breath.png
deep_status: reviewed_visual_and_code_vorticity_fluid_smoke
```

## 简介

一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。

## 视觉理解

本地截图可信。画面是黑底上的两团流体烟雾：左侧黄橙色 plume 向右上翻卷，右侧蓝紫色 plume 向左上扩散，中间相互靠近但颜色仍分离。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::反馈场反向回采样与平流
引用 公共逻辑::同构Buffer串联的固定子步求解

输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒；模拟使用固定 dt=0.15，不读取 iTimeDelta
    帧号：整数；iFrame<20 时覆盖初始化
    鼠标：四维交互量，xy=像素位置，z>1 表示按下

输出
    最终颜色：RGBA；直接显示颜色反馈 D，并清零最上/最下各一像素行

核心数据
    流体状态：A/B/C 共用 RGBA；xy=速度<像素/固定子步>，z=密度<钳制0.5..3>，w=curl<钳制-10..10>
    历史鼠标：模拟 Pass 把当前 iMouse 覆盖到整条底行；颜色 D 只在左下首纹素保存 iMouse
    颜色状态：Buffer D 当前帧/上一帧 RGBA，范围先钳到0..5再衰减

Pass/模块依赖
    Buffer A：读取 C 上一帧，写流体子步1
    Buffer B：读取当前 A，写流体子步2
    Buffer C：读取当前 B，写流体子步3并反馈到下一帧 A
    Buffer D：读取当前 A 的速度与 D 上一帧颜色，写当前颜色；不读取当前 B/C
    Image：读取当前 D，写最终颜色

函数 f推进一次二维流体(输入流体状态, 当前像素<像素空间>, 屏幕尺寸, 时间, 帧号, 鼠标) -> RGBA流体状态:
    当前UV = 当前像素/屏幕尺寸
    中心、右、左、上、下状态 = f读取中心与四邻(输入流体状态, 当前UV)
    速度横纵差分、密度梯度 = f计算四邻中心差分(四邻状态)
    [1] 新密度 = 中心.z - 0.15*dot((密度梯度, 速度散度), 中心.xyz)
    速度Laplacian = 上下左右速度之和 - 4*中心速度
    [2] 来源UV = 当前UV - 0.15*中心速度/屏幕尺寸
    搬运xyw = f线性读取状态(输入流体状态, 来源UV).xyw
    外力 = f计算两个自动源反向力(当前UV, 时间)
    输入历史鼠标 = f读取状态首纹素(输入流体状态)
    如果 当前鼠标.z>1 且 输入历史鼠标.z>1：外力 += f计算鼠标拖动力(当前UV, 鼠标, 输入历史鼠标, 屏幕尺寸)
    新速度 = 搬运xy + 0.15*(0.55*速度Laplacian - (0.2/0.15)*密度梯度 + 外力)
    新速度 = max(0,abs(新速度)-0.0001)*sign(新速度)
    [3] 新curl = 右.y-左.y-上.x+下.x
    旧curl绝对值梯度 = (abs(上.w)-abs(下.w), abs(左.w)-abs(右.w))
    涡量力 = 0.11/length(旧curl绝对值梯度+1e-9) * 旧curl绝对值梯度 * 新curl
    新速度 += 涡量力
    新速度.y *= smoothstep(0.5,0.48,abs(当前UV.y-0.5))
    新状态 = clamp((新速度,新密度,新curl), (-10,-10,0.5,-10), (10,10,3,10))
    如果 帧号<20：新状态=(0.5,0,0,0)
    如果 当前像素.y<1：新状态=鼠标
    返回 新状态

函数 f搬运并注入颜色(当前A, 上一帧D, 当前像素<像素空间>, 屏幕尺寸, 时间, 帧号, 鼠标) -> RGBA颜色状态:
    当前UV = 当前像素/屏幕尺寸
    子步1速度 = f读取流体状态(当前A, 当前UV).xy
    颜色 = f线性读取颜色(上一帧D, 当前UV-3*0.15*子步1速度/屏幕尺寸)
    上一鼠标 = f读取颜色首纹素(上一帧D)
    如果 当前与上一鼠标都按下：按鼠标距离幂注入第二调色板颜色
    在两个自动源位置按距离幂分别注入第一、第二调色板颜色
    如果 帧号<20：颜色=(0,0,0,0)
    颜色 = max(clamp(颜色,0,5) - 0.5*(0.0001+0.004*颜色), 0)
    如果 当前像素同时位于左下首纹素：颜色=鼠标
    返回 颜色

顶层流程
    [4] 当前A = f推进一次二维流体(上一帧C, 当前像素, 屏幕尺寸, 时间, 帧号, 鼠标)
    当前B = f推进一次二维流体(当前A, 当前像素, 屏幕尺寸, 时间, 帧号, 鼠标)
    当前C = f推进一次二维流体(当前B, 当前像素, 屏幕尺寸, 时间, 帧号, 鼠标)
    [5] 当前D = f搬运并注入颜色(当前A, 上一帧D, 当前像素, 屏幕尺寸, 时间, 帧号, 鼠标)
    [6] 最终颜色 = f读取当前颜色(当前D, 当前像素)
    如果 当前像素位于最下或最上1像素行：最终颜色=(0,0,0,0)
```

### 逻辑梳理

一句话心智模型：用三个同构 Pass 每帧推进三次速度、密度和旋度，但只用第一子步速度搬运独立颜色反馈，再把该颜色直接显示成呼吸状烟流。

1. **读取流体邻域。** 每次流体子步从输入状态取得中心和四邻，产出密度梯度、速度散度与 Laplacian；状态通道固定为 xy速度、z密度、w curl，使 A/B/C 能依次消费同一协议。
2. **更新密度并搬运部分状态。** 密度 z 先由当前中心与差分量直接更新，xyw 则从 `uv-0.15*速度*像素尺寸` 反向回采；因此本子步的新密度没有随同一次回采样搬运，这是实现的明确非对称性。
3. **加入力与涡量补偿。** 自动双源、鼠标拖动、粘性与密度梯度共同更新速度，四邻速度产生新 curl，四邻旧 curl 的绝对值梯度再形成 confinement 力；结果经速度衰减、上下边界与通道钳制，产出一个流体子步，没有 Poisson 压力投影或收敛循环。
4. **一帧串联三个子步。** A 消费上一帧 C，B 消费当前 A，C 消费当前 B，所以每帧固定推进三次并由 C 留给下一帧；前20帧先覆盖成 `(0.5,0,0,0)`，随后每个 Pass 又把整条底行写成当前鼠标。A 能看到历史拖动，B/C 通常读到同帧鼠标而得到零位移。
5. **独立搬运颜色。** Buffer D 只消费当前 A 的第一子步速度，从上一帧 D 反向回采颜色，再在两个自动源和鼠标轨迹注入调色板颜色；它完全跳过当前 B/C 的更晚速度，因此视觉颜色与最终模拟子步存在固定错位。
6. **限制颜色生命周期。** D 在前20帧清零，之后每帧把颜色钳到 `0..5` 并同时做常量和比例衰减，产出不会无限累积的当前颜色；只有左下首纹素保存鼠标，和模拟 Pass 覆盖整条底行的做法不同。
7. **直接输出反馈颜色。** Image 只读取当前 D，不做光照或体积积分，并清零最上/最下各一行后输出 RGBA；边缘清理遮住状态行和 repeat 采样接缝，最终烟雾观感来自颜色平流、注入与衰减。

### 关键算法

**1. 密度、粘性与压力近似。** `solveFluid()` 读取中心和四邻共 5 个状态，以 `dx.z/dy.z` 得密度梯度，以 `dx.x+dy.y` 近似散度更新 z，再以四邻 Laplacian 乘 `v=0.55` 得粘性力。压力项为 `-K/dt*densDif`，没有独立 Poisson 求解。

**2. 速度反向回采样与外力。** `textureLod(smp, uv-dt*velocity*w,0)` 以像素尺寸换算来源位置，随后加自动源、鼠标力、线性速度衰减和上下边界处理。该来源方向可对照[反馈场反向回采样与平流](../公共逻辑/反馈场反向回采样与平流.md)。每次单步固定 6 次纹理读取，没有收敛循环。

**3. Vorticity confinement。** 新 curl 为 `tr.y-tl.y-tu.x+td.x`，而 confinement 方向来自四邻上一轮 `w` 绝对值梯度；归一化后乘 `VORTICITY_AMOUNT=0.11` 与当前 curl，再加回速度。它补偿低分辨率耗散，但不能替代不可压投影。

**4. 三 Pass 推进与鼠标副作用。** A→B→C 每帧固定三步，状态闭环遵循[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)与[同构 Buffer 串联的固定子步求解](../公共逻辑/同构Buffer串联的固定子步求解.md)。A 的历史鼠标来自上一帧 C，因此能得到拖动差；B/C 的第一个 texel已被上游 Pass 写成当前鼠标，二者计算出的鼠标位移通常为零。整条 `fragCoord.y<1` 底行都被 iMouse 覆盖，不只是首纹素。

**5. 颜色反馈。** D 对自身做一次线性回采样，位移是 `3*dt*velocity` 像素；自动源按距离幂注入两套 palette，鼠标源要求当前和上一帧都按下。颜色先 clamp 到 5，再执行约 `0.2%` 比例衰减加 `0.00005` 常量衰减，长期状态不会无限累积。

**6. 显示层。** Image 只采样 D 一次，没有额外光照或烟雾积分；上下边缘清零主要遮住 repeat 采样和鼠标状态行。源码采用 CC BY-NC-SA 3.0。

### 难点效果怎样形成

- **低黏度卷边：** 一帧三次速度推进减少单步等待，vorticity confinement 持续补回被回采样抹平的旋转细节。
- **两股对冲：** 左右自动力方向相反，颜色 D 又在同一轨迹注入黄橙和蓝紫，因此运动与配色源对齐。
- **烟雾寿命：** D 的回采样负责拖曳，持续源负责补色，钳制与双重衰减负责避免全屏饱和。
- **交互拖动：** A 利用上一帧 C 首纹素计算鼠标位移，D 利用上一帧自身首纹素留下彩色轨迹。
- **删层验证：** 删除 vorticity confinement 后自动源和颜色平流仍工作，但小尺度卷边更快变成厚重平滑流；把 D 的速度输入从 A 替换为 C 会让颜色跟随同帧第三步状态，轨迹相位与原作不同。

## 其他信息

### 可复用技巧

- 同构 Buffer 串联可在一帧内固定执行多次反馈更新。
- curl 存入闲置通道，下一步可直接构造 vorticity confinement。
- 速度模拟与颜色反馈分开，可独立控制动力、palette 和耗散。

### 局限

- 这是快速视觉流体近似，没有独立压力投影或自适应时间步。
- 鼠标历史写入整条底行，B/C 的同帧读取也使三步鼠标力并不等价。
- 颜色只跟随当前 A 而非最终 C，边界主要依赖 repeat 与显示层清零。

### 原有代码阅读

Common 注释非常明确：主要兴趣是加入 vorticity confinement，并把 curl 存在 alpha 通道。`solveFluid` 是模拟核心：从上一帧速度场回采做 advection，加入两个自动运动源 `point1/point2` 和鼠标力，再计算邻域 curl/vorticity。定义 `USE_VORTICITY_CONFINEMENT` 后，代码根据 curl 梯度给速度补旋转能量，避免烟雾过快扩散成死水。

Buffer A/B/C 是 ping-pong/copy 结构，用于让单步模拟在多 buffer 中稳定传播；Buffer D 根据速度/颜色场做颜色 advection，并在两个源点注入不同 palette 的烟色。Image 只显示 Buffer D。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 5，定位：进阶样本。

学习说明：

一个带 vorticity confinement 的实时 2D 流体烟雾 shader。它在速度场 alpha 中保存 curl，通过反馈 advection、自动力源、鼠标注入力和旋度约束维持卷曲细节，再用独立颜色 pass 生成黄橙与蓝紫两股烟雾。适合学习 GPU 流体、curl/vorticity、ping-pong buffer 和烟雾上色。

学习要点：
- curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。
- vorticity confinement 能让低分辨率流体保持卷曲边缘。
- 模拟和颜色 advection 分开，便于替换 palette。
- 自动源点加鼠标交互，既能无人运行也能手动注入。

练习方向：
- 第一阶段只做速度 advection。回溯更新速度场，把速度 `xy`、速度长度、curl/alpha 和边界衰减分别可视化，确认同一个速度 buffer 中各通道语义。
- 第二阶段加入源点力。开启两个自动源点和鼠标力，但先只影响速度不注入颜色，用箭头或伪彩色观察 plume 方向、扩散范围和注入力衰减。
- 第三阶段计算 curl。用邻域差分得到 curl 并存入 alpha，显示 curl 正负、强度和边缘分布，确认旋度数据没有被颜色场或速度长度混淆。
- 第四阶段加入 vorticity confinement。从 curl 梯度推导 confinement 力，开关对比烟雾边缘变钝、卷曲衰减和细节保持，记录 confinement 太强时出现的炸裂或噪声。
- 第五阶段分离模拟与颜色。Buffer A/B/C 维护速度/curl ping-pong，Buffer D 只按速度回溯颜色，并在两个源点注入黄橙与蓝紫 palette，明确颜色是被速度场拖拽的结果。
- 第六阶段做交互对照。测试只推速度、只注入颜色、速度和颜色都注入、鼠标额外注入力四种模式，给前端交互说明准备清晰截图。
- 第七阶段写流体边界。说明它是视觉流体烟雾近似，重点是 advection、curl 和 vorticity confinement；它不包含严格压力投影、不可压约束验证或真实流体物理校准。
- 增加 ping-pong pass 检查器。显示 Buffer A/B/C 当前读写关系、速度 xy、curl alpha、边界衰减和上一帧采样坐标，排查模拟顺序或初始化错误。
- 做 confinement 力分解。分别显示 curl、curl 梯度、归一化梯度、confinement force 和速度增量，解释卷曲细节不是普通噪声贴图。
- 做 plume 生命周期录屏点。导出首帧、8 帧、32 帧、稳定帧和鼠标注入帧，对比 vorticity 开关下 plume 从注入到扩散的变化。
- 做颜色 pass 独立验证。冻结速度场，只改变 Buffer D palette 和颜色衰减；冻结颜色场，只改变速度场，明确模拟层和显示层的职责边界。
- 前端学习页建议提供 “velocity / curl / confinement force / color advection / final plume” 五层视图，并提供 vorticity 开关与鼠标注入按钮。

### 学习拆解与前端展示补充

- 增加 fluid-pass dependency viewer。显示 Common、Buffer A/B/C 速度/curl ping-pong、Buffer D 颜色 advection、Image 输出之间的读写顺序和首帧初始化状态。
- 做 velocity-curl inspector。分通道展示速度 `xy`、速度长度、alpha 中保存的 curl、curl 正负区域、curl 梯度和边界衰减。
- 建 vorticity confinement lab。分别显示 curl、归一化梯度、confinement force、速度增量和最终 plume，支持开关对比边缘卷曲保留与过强炸裂。
- 做 source-and-color separation。单独测试自动源点、鼠标力、只推速度、只注入颜色、速度和颜色同时注入、冻结速度改 palette 六种模式。
- 前端展示建议：提供 pass graph、velocity/curl/confinement/color/final 五层视图、vorticity strength slider、mouse-injection recorder、plume lifecycle timeline、no-resource badge 和“视觉 2D 流体近似非严格 Navier-Stokes 求解”提示。

### 原有其他信息

### 可复用技巧

- curl 存 alpha 通道，可以在同一个速度 buffer 中携带旋度信息。
- vorticity confinement 能让低分辨率流体保持卷曲边缘。
- 模拟和颜色 advection 分开，便于替换 palette。
- 自动源点加鼠标交互，既能无人运行也能手动注入。

### 局限

- 是视觉 Navier-Stokes 近似，不是严格物理求解。
- 多 buffer 反馈对初始化和渲染顺序敏感。
- 自动截图只显示当前时间的两股 plume，交互分支未覆盖。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把速度场、curl/vorticity 和颜色 advection 明确成独立知识点。
- Pass / 状态结构：Common 定义 `solveFluid()`、自动源点 `point1/point2` 和 `USE_VORTICITY_CONFINEMENT`。Buffer A/B/C 以 ping-pong/copy 方式迭代速度场，读取上一阶段 buffer 并写入速度/curl 状态；Buffer D 读取速度场和自身历史颜色，做颜色 advection 与两路 palette 注入；Image 只显示 Buffer D。
- 核心算法：`solveFluid()` 先从上一帧速度回采 advection，再叠加自动点源和鼠标力；邻域差分计算 curl，alpha 保存旋度；开启 vorticity confinement 后沿 curl 梯度补旋转力，保持 plume 边缘卷曲。Buffer D 用速度回溯颜色，并在 `point1/point2` 注入黄橙和蓝紫 smoke。
- 资源判断：没有模型、贴图、视频、musicstream、sound 或 volume；完全依赖反馈 buffer 和鼠标输入。
- 当前预览状态：默认预览能显示两团烟雾，但没有覆盖鼠标拖拽注入；模拟对帧历史和 pass 顺序敏感，首帧与稳定帧差异明显。
- 知识库用途：适合作为“2D fluid vorticity confinement”“curl 存 alpha 通道”“速度/颜色分离 advection”“自动源点 + 鼠标交互”的流体样本。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“2D 流体烟雾 + vorticity confinement + 颜色 advection”的高级案例进入教学手册。
- 视觉定位：画面主体是两股彩色烟雾/流体 plume，不是激光、等离子或宇宙能量体。`vorticity confinement` 是技术词，应进入技术实现而不是主视觉分类。
- 技术定位：Common 的 `solveFluid()` 是主线，Buffer A/B/C 维护速度/curl ping-pong，Buffer D 单独做颜色回溯和黄橙/蓝紫 palette 注入，Image 只显示颜色场。
- 交互定位：默认运行有两个自动源点，鼠标拖拽可额外注入力和颜色；本地截图没有覆盖交互分支，前端说明应标注这一点。
- 练习建议：关闭 `USE_VORTICITY_CONFINEMENT` 对比 plume 是否变钝；只显示速度 alpha/curl；修改 `point1` / `point2` 的运动轨迹，观察颜色场如何被速度场拖拽。
