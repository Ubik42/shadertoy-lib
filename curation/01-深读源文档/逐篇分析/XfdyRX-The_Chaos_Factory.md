# The Chaos Factory

```yaml
id: XfdyRX
name: The Chaos Factory
author: cmgz
source_url: https://www.shadertoy.com/view/XfdyRX
local_folder: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory
thumbnail: assets/love-top-1000/000125-XfdyRX-The_Chaos_Factory/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

The Chaos Factory 是一个 GPU 多 buffer 2D 刚体物理引擎案例。Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 处理初始化、鼠标添加盒子、速度积分和 contact/joint 预计算；Buffer B/C/D 多轮调用 `physicsIteration` 做冲量迭代；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

## 视觉理解

这是一个 GPU 多 buffer 2D 刚体物理引擎案例，重点是 Box2D-lite 思路如何用 RGBA 纹理保存 Body、Joint、Contact 并做多轮冲量迭代。它应作为 simulation / rigid body impulse solver 学习，不是太空、SDF 或普通 UI shader。

原始标签包括：2d, collision, simulation, interactive, bounce, box, box, solver, physics, dynamic, rigidbody, factory, friction, impulse, box2d。

原始描述线索：The Chaos Factory I needed a small 2D physics engine for other shaders to I implemented this (Box2D-lite, https://github.com/erincatto/box2d-lite, MIT License) You can add/push/pull boxes with the top-left selection!

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::多维状态纹理的线性化与分段寻址

输入
    当前纹素：二维位置，状态纹理像素空间
    当前像素：二维位置，Image像素空间
    分辨率：二维尺寸，单位=纹素/像素
    时间：标量，单位=秒，用于视图缩放与显示动画
    帧号：整数，当前帧
    日期：四维时间数据，w用于首帧动态盒随机种子
    鼠标：二维位置与按下状态，像素空间
    物理状态D_上一帧：结构化 RGBA 状态采样器，Buffer D 自反馈到下一帧 A
    字体图集：二维采样器，Image iChannel2
    BufferA图像_当前帧：Image iChannel1 声明输入，但源码未采样

输出
    物理状态D_当前帧：结构化 RGBA 状态纹理，作为本帧最终求解状态及下一帧历史
    最终颜色：RGBA，显示空间，alpha=1

核心数据
    线性状态地址：整数标识，由二维纹素按分辨率.x线性化
    全局状态：3个RGBA纹素，当前帧的时间、物体数、关节数、鼠标模式与冷却等控制量
    刚体状态：每体3个RGBA纹素，当前迭代的位姿、尺寸、质量、线速度和角速度
    关节状态：每关节5个RGBA纹素，当前帧锚点、有效质量、bias、softness及累计冲量
    接触状态：每接触2个RGBA纹素，当前帧接触点、法线、分离量、法/切向质量与bias
    阶段状态A/B/C/D：同一结构化状态表在当前帧四个Pass间依次传递；只有D跨帧反馈

Pass/模块依赖
    Common：定义Globals/Body/Joint/Contact结构、地址协议、碰撞与冲量函数
    Buffer A_当前帧：读取物理状态D_上一帧，积分刚体并重建关节与接触约束
    Buffer B_当前帧：读取A，对全部刚体并行执行第1轮冲量迭代
    Buffer C_当前帧：读取B，对全部刚体并行执行第2轮冲量迭代
    Buffer D_当前帧：读取C，对全部刚体并行执行第3轮冲量迭代，并反馈给下一帧A
    Image_当前帧：读取D与字体图集绘制；声明的A输入未使用

顶层流程
    阶段状态A = f积分刚体并重建约束(当前纹素, 分辨率, 时间, 帧号, 日期, 鼠标, 物理状态D_上一帧)
    物理状态D_当前帧 = f串联本帧三轮约束求解(阶段状态A)
    最终颜色 = f绘制工厂物体关节与界面(当前像素, 分辨率, 时间, 鼠标, 物理状态D_当前帧, 字体图集)

函数 f积分刚体并重建约束(
    当前纹素：二维位置<状态纹理空间>, 分辨率：二维尺寸,
    时间：标量<秒>, 帧号：整数, 日期：四维时间数据, 鼠标：位置与按下状态,
    物理状态D_上一帧：采样器
) -> 阶段状态A：结构化RGBA状态:
    线性地址 = 当前纹素.x + 当前纹素.y * 分辨率.x
    [1] 记录类型, 记录编号, 字段片段 = f按结构化布局解码地址(线性地址)
    若首帧或历史分辨率大于当前分辨率：初始化70个预置工厂体、60个动态盒和30个关节
    若添加模式激活且冷却结束：全局物体数加1，并在鼠标世界位置创建盒子
    若记录类型=Globals：先用上一帧漏斗物体编号读取刚体，再检查编号是否>=0；初始编号=-1时该读取越界但结果通常不被后续条件消费
        更新固定步长时间、漏斗计数、鼠标模式与冷却，写回3个纹素
    若记录类型=Body：
        [2] 按源码限制线速度和角速度，以dt=1/60积分位置与角度，并施加重力、工厂力及力矩
        线速度超限时除以“当前长度*10”，会把模长压到0.1而非预期的10；鼠标与刚体中心重合时力公式除以0
        写回该刚体的3个纹素
    若记录类型=Joint：
        [3] 从上一帧刚体位姿计算旋转锚点、2×2有效质量逆矩阵、位置bias与softness
        清零本帧累计关节冲量，写回5个纹素
    若记录类型=Contact：
        [4] 由记录编号反解无序物体对及第1/2接触点
        对两个旋转盒的4条面法线做分离轴测试；若相交则裁剪参考边与入射边
        计算接触点、法线、穿透、法向/切向有效质量和穿透bias，写回2个纹素
        无碰撞时只把接触点x设为无效哨兵，仍用其余旧值执行预计算，但求解阶段会跳过该记录
    返回 当前记录片段；无效地址按源码路径复制或输出默认值

函数 f执行一轮并行冲量求解(
    当前纹素：二维位置<状态纹理空间>, 上一阶段状态：结构化RGBA采样器
) -> 下一阶段状态：结构化RGBA状态:
    解码当前纹素所属记录
    若记录类型=Body：
        读取本刚体在上一阶段的线速度与角速度
        [5] 遍历全部其他刚体，并读取每对最多2条Contact，应用法向冲量与库仑摩擦冲量
        遍历全部Joint，应用与本刚体相连的关节冲量
        写回本刚体更新后的线速度与角速度；同一Pass内其他刚体仍来自上一阶段快照
    若记录类型=Joint：累加本轮关节冲量P并写回
    其他有效记录从上一阶段原样复制
    返回 下一阶段状态

函数 f串联本帧三轮约束求解(
    阶段状态A：结构化RGBA状态
) -> 物理状态D_当前帧：结构化RGBA状态:
    [6] 阶段状态B=f执行一轮并行冲量求解(A)；阶段状态C=f执行一轮并行冲量求解(B)；状态D=f执行一轮并行冲量求解(C)
    返回 状态D，并将其反馈为下一帧Buffer A的历史输入

函数 f绘制工厂物体关节与界面(
    当前像素：二维位置<像素空间>, 分辨率：二维尺寸,
    时间：标量<秒>, 鼠标：位置与按下状态,
    物理状态D_当前帧：结构化RGBA采样器, 字体图集：二维采样器
) -> 最终颜色：RGBA<显示空间>:
    遍历全部可见刚体和30个关节，计算二维SDF轮廓、网格、箭头、文字与模式图标
    即使没有任何关节成为最近项，源码仍以编号-1读取一次Joint并存入未使用变量
    返回 (pow(工厂颜色, 1.21), 1)
```

### 逻辑梳理

一句话心智模型：把纹理当成刚体数据库，先从上一帧最终状态积分并重建碰撞/关节约束，再串行做三轮并行冲量修正，最后只读取求解后的状态绘制工厂。

1. **把二维纹理解释成结构化内存。** Common 将纹素线性地址解码为 Globals、Body、Joint 或 Contact 记录，分别占 3、3、5、2 个 RGBA 纹素。该地址协议让 A/B/C/D 能消费同一布局并产出下一阶段完整状态表。
2. **从上一帧推进刚体。** Buffer A 读取上一帧最终 D，首帧建立 70 个预置工厂体、60 个动态盒和 30 个关节；后续按固定 `1/60` 秒限制速度、积分位姿并响应 push/pull/add 鼠标模式。线速度超限公式实际把模长压到 `0.1`，鼠标恰在盒中心还会产生除零；产出的新位姿是本帧碰撞和关节预计算的共同输入。
3. **重建本帧接触约束。** 每个无序物体对预留两条 Contact，Buffer A 用四条旋转盒面轴做分离测试，再裁剪参考边和入射边。产出的接触位置、法线、穿透、有效质量与 bias 会被三轮求解器重复读取；物体数增大时成对记录和遍历成本近二次增长。
4. **重建本帧关节约束。** Buffer A 消费两端刚体的新位姿，计算旋转锚点、2×2 有效质量、位置 bias 和 softness，并将累计冲量清零。该关节记录与接触记录一起构成阶段 A 的约束快照。
5. **串行推进三轮并行求解。** B、C、D 依次读取前一阶段，对每个 Body 遍历全部接触和关节，产出修正后的线速度与角速度；同一 Pass 的各 Body 只能看到上一阶段快照，因此是三轮 Jacobi 风格迭代。三轮后 D 成为本帧最终状态，也成为下一帧 A 的唯一历史输入。
6. **从最终状态绘制画面。** Image 消费 D 和字体图集，逐物体与关节生成二维 SDF 轮廓、网格、文字和鼠标模式图标，产出显示颜色。Image 声明的 Buffer A 通道未被采样；源码还会用 `-1` 读取一个最终未使用的 Joint 临时值，但它不参与颜色，视觉层也不反馈物理。

### 关键算法

**1. 结构化状态的地址 schema。** 复用[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)和[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)。`address=x+y*width` 先展平物理纹素，`bodyAddress/jointAddress/contactAddress` 再按前段数量计算偏移；加载与存储函数必须成对使用同一分辨率。初始 Globals 为 `n_body=130,n_joint=30`，约需 `3+130*3+30*5+130*129*2=34083` 个纹素。纹理不足时 `bodyMax` 用二次方程反推容量；源码只把“旧缓存比新缓存大”视为重置条件，放大分辨率不会重建全部旧记录。

**2. 固定步长刚体积分和场景外力。** Buffer A 的 Body 分支先处理速度上限，再按 `pos+=vel/60`、`ang+=ang_vel/60`、`vel+=force/60`、`ang_vel+=torque/60` 推进；动态体受 `(0,-1)` 重力，指定机械体还有周期力矩或推力。鼠标 push/pull 使用 `dir/dot(dir,dir)`，鼠标恰在物体中心时没有 epsilon 保护。速度上限代码实际是 `b.vel /= length(b.vel)*MAX_VELOCITY`，会把超限速度压到 `1/MAX_VELOCITY` 的模长，而不是通常预期的 `MAX_VELOCITY`，这是实现事实。

**3. 关节预计算把位置误差转为速度 bias。** `preStepJoint` 输入两刚体和 `dt`，把局部锚点旋到世界空间，构造平动质量与两项转动惯量矩阵，加入 `softness` 后求逆得 `M`；`bias=-bias_factor/dt*(p1-p0)`，并把 `P` 清零。工厂用 30 个关节和按时间变化的 softness 驱动弹簧、夹具与盆体。矩阵接近奇异时 `inverse(k)` 没有失败分支。

**4. OBB SAT、边裁剪和接触预计算。** `collide` 对两个盒子的四个局部面轴计算 separation，任一轴为正立即无碰撞；否则选最合适参考面，以 `clipSegmentToLine` 两次裁剪入射边，并用 Contact 编号奇偶选择最多两个点。`preStepContact` 再计算法向/切向有效质量和 `bias=-0.2/dt*min(0,sep+0.0005)`。所有物体对都预留并评估，没有空间 broad phase，因此状态容量和碰撞工作量均为二次复杂度。

**5. 每轮冲量是并行 Jacobi 近似。** `physicsIteration` 的每个 Body 片元固定遍历 `n_body-1` 个伙伴、每对 2 个 Contact，再遍历 `n_joint`；有效接触先施加非负法向冲量，再把切向冲量钳到 `±sqrt(inv_friction0*inv_friction1)*normalImpulse`。关节用 `M*(bias-dv-softness*P)`。同一 Pass 中对伙伴 Body 的修改只存在局部副本，不能被其他片元看到；成本约为每轮 `O(n_body²+n_body*n_joint)` 次记录读取，稳定堆叠因此弱于顺序求解器。

**6. 三个固定求解阶段取代收敛停止。** B、C、D 各执行一次完全相同的冲量阶段，后一 Pass 读取前一 Pass 已完成的速度和关节累计 `P`；一帧恰好三轮，没有残差检测、接触收敛阈值或自适应迭代。Image 读取 D，所以删除 C/D 会把求解轮数从 3 降到 1，并需要同步改显示输入；增加轮数会线性增加全屏记录遍历成本。

### 难点效果怎样形成

“工厂在运转”的观感来自三层：70 个手工布置的墙、传送构件、磨轮和弹簧提供机械路径；60 个初始动态盒及鼠标新增盒提供持续碰撞；Image 的蓝图网格、轮廓、关节虚线、方向箭头和字体图集把裸状态解释成可操作界面。真实运动由 D 中的位置/速度状态决定，SDF 只负责画出这些记录。

删层验证：保留 Buffer A 而绕过 B/C/D 时，重力、机械外力和位置积分仍会让盒子移动，但接触与关节冲量不再修正速度，盒子会穿过结构或迅速散开；保留物理而删除 Image 的箭头、网格和字体采样，碰撞轨迹与机械运动完全不变，只失去蓝图工厂的界面语义。把三轮减为一轮则接触仍存在，但关节误差和重叠更明显，尤其不适合堆叠。

## 其他信息

### 可复用技巧

- 用 RGBA texel 地址编码 `Body`、`Joint`、`Contact`，可以在 Shadertoy 中模拟结构化内存。
- Buffer A 做初始化、交互和预计算，Buffer B/C/D 做多轮冲量迭代，适合受限 pass 数下的物理求解。
- `preStepContact` / `applyContactImpulse` 和 joint impulse 分开，有助于理解 Box2D-lite 的求解顺序。
- Image pass 只画最终盒体、关节和 UI，物理状态不应混进绘制逻辑。
- 并行 buffer 迭代次数有限，堆叠稳定性要按演示目标调，不要期望 CPU 物理引擎精度。

### 局限

- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、2D 形状函数、mask 与抗锯齿。难度 5，定位：参考样本。

学习说明：

The Chaos Factory 是一个 GPU 多 buffer 2D 刚体物理引擎案例。Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 处理初始化、鼠标添加盒子、速度积分和 contact/joint 预计算；Buffer B/C/D 多轮调用 `physicsIteration` 做冲量迭代；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

学习要点：
- RGBA texel 可以作为结构化内存地址，保存 `Globals/Body/Joint/Contact` 而不只是颜色。
- Buffer A 负责初始化、交互、速度积分和 contact/joint 预计算，Buffer B/C/D 负责多轮冲量迭代。
- `preStepContact/applyContactImpulse` 与 joint impulse 分开，有助于理解 Box2D-lite 的求解顺序。
- Image pass 只读取最终状态绘制盒体、关节和 UI，物理状态更新不应混进绘制逻辑。

练习方向：
- 第一阶段先把 RGBA texture 当内存来用。做一个小型地址表，能读写 4-8 个 `Body` 的位置、角度、线速度、角速度、质量和惯量，并用 Image pass 画出对应盒体；确认颜色通道不是颜色，而是结构化状态。
- 第二阶段扩展地址分区。加入 `Globals`、`Joint`、`Contact` 的存储区域，把纹理坐标到结构体索引的映射画成调试网格；这一步要让学习者看懂 shader 中的“内存布局”，否则后面的物理求解会像魔法。
- 第三阶段只做积分和外力。Buffer A 读取上一帧 body 状态，处理重力、鼠标添加盒子、速度积分和位置预测；先不要碰撞，观察对象会如何自由落下和旋转。
- 第四阶段实现单次 box contact。按 `collide -> preStepContact -> applyContactImpulse` 流程处理两个盒子的接触，先只看法线冲量，再加入切线摩擦；用 debug 箭头显示接触点、法线、冲量大小和角速度变化。
- 第五阶段单独测试关节约束。加入 joint 预计算和 joint impulse，只连接两个盒子做连杆/铰链/弹簧效果，避免和普通碰撞堆叠混在一起；记录 joint impulse 如何修正相对速度和位置误差。
- 第六阶段恢复多 pass 迭代。把 A 作为初始化与预计算，B/C/D 连续调用 `physicsIteration()`，比较 1 次、3 次、更多次迭代对堆叠稳定性、穿透修正、摩擦稳定和 pass 成本的影响。
- 第七阶段整理交互与显示。Image pass 只读取最终状态绘制盒体、关节、UI 和操作模式，不负责改物理状态；把“状态更新”和“最终绘制”分开，是这篇最值得学的工程边界。
- 最后写局限性笔记：Shadertoy 多 buffer 的并行纹理 pass 迭代次数有限，堆叠稳定性不等于 CPU Box2D；这篇的价值在 shader 数据结构、多 pass simulation 和冲量求解流程。

### 二次复查记录

复查日期：2026-07-03

机器初稿把它误判成太空 / ray tracing 类，源码复查后应明确改为“GPU 2D 刚体物理引擎 + 工厂玩具场景”。作者说明里也写明这是 Erin Catto Box2D-lite 思路的 GPU 实现，重点是碰撞、冲量、摩擦、关节和多缓冲迭代，不是视觉特效为主的 shader。

源码关键路径：

- Common 定义 `Globals`、`Body`、`Joint`、`Contact` 等结构，并把它们按地址编码进 RGBA buffer 像素。
- `collide()`、`preStepContact()`、`applyContactImpulse()` 组成盒体碰撞和法线/切线冲量求解。
- `preStepJoint()`、`computeJointImpulse()`、`applyJointImpulse()` 负责 revolute joint / spring-like constraint。
- Buffer A 从上一轮 Buffer D 读取状态，初始化 globals/body/joint/contact，处理鼠标添加盒子，积分速度和力，预计算 contact/joint。
- Buffer B、Buffer C、Buffer D 都调用 `physicsIteration()`，形成三次连续冲量迭代；源码注释也说明理论迭代越多越好，但受 Shadertoy 多 pass 限制这里用 3 次。
- Image pass 读取最终 buffer 状态，遍历 bodies 和 joints 绘制盒体、轮廓、连杆、UI 文字和 top-left 模式选择。
- 鼠标左上角模式可以 add / push / pull boxes，真实交互入口在物理状态更新而非最终绘制。

可学习点：

- 这是知识库里非常重要的“shader 作为数据并行模拟容器”的案例：buffer 不只是后处理反馈，而是结构化内存。
- 可以学习如何在没有 CPU 侧对象数组的情况下，把 body/joint/contact 的状态压进纹理并跨 pass 传递。
- 物理效果有客观限制：每 pass 只能基于上一轮纹理状态做并行更新，堆叠稳定性和迭代收敛不如 CPU Box2D。
- 适合标注为 rigid body、Box2D-lite、impulse solver、multi-pass simulation、interactive physics。

### 质量审计记录

审计结论：这是 GPU 多 buffer 2D 刚体物理引擎案例，应放在 systems.simulation-fluid-particles / rigid body impulse solver 节点。机器初稿中的太空、SDF、体积等分类应被覆盖；真实核心是 Box2D-lite 思路在 Shadertoy buffer 纹理中的实现。

教学拆解应以“纹理即结构化内存”展开：Common 定义 `Globals/Body/Joint/Contact` 并把地址编码到 RGBA buffer；Buffer A 读取上一轮状态，处理初始化、鼠标添加盒子、力和速度积分、contact/joint 预计算；Buffer B/C/D 连续调用 `physicsIteration()` 做三轮冲量迭代；碰撞由 `collide/preStepContact/applyContactImpulse` 处理，关节由 `preStepJoint/computeJointImpulse/applyJointImpulse` 处理；Image pass 只负责读取最终状态并绘制盒体、关节、UI 和操作模式。

质量边界：并行纹理 pass 的迭代次数有限，堆叠稳定性和收敛不如 CPU Box2D；交互模式也依赖鼠标输入。手册中应把它作为 shader 数据结构和多 pass simulation 的重点案例，而不是视觉效果样本。
