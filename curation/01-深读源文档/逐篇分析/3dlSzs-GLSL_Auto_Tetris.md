# GLSL Auto Tetris

```yaml
id: 3dlSzs
name: GLSL Auto Tetris
author: morimea
source_url: https://www.shadertoy.com/view/3dlSzs
local_folder: assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris
thumbnail: assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris/thumbnail.jpg
render_sample: artifacts/render-samples/3dlSzs-GLSL_Auto_Tetris.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_keyboard_slow_preview
```

## 简介

GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass 同时显示主棋盘和大量小棋盘，是学习多 pass feedback、键盘输入和 shader 状态编码的工程样本。

## 视觉理解

本地截图在 7 秒 settle 时曾是黑屏；单独延长到 22 秒后正常显示。画面是浅蓝底的 Auto Tetris 群体实验：中央是当前主棋盘，左右密集排列几十个小棋盘，每个棋盘顶部有红色编号，棋盘内有黑色方块状态。顶部黄色数字显示运行数量/状态，底部 UI badge 显示它依赖 buffer feedback、keyboard 和 common pass。

原始描述说明 AI/BOTS 默认 disabled，需要在 Common 里删除 `no_AI` 才能启用；棋盘可玩，方向键控制，点击红色方块重置，点击小棋盘切换主显示，边缘滚动查看。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期

函数 f采集控制(上一帧B, 键盘, 鼠标, 像素坐标):
    [1] 在B(0,0)保存两侧滚动，在B(0,1)保存主棋盘编号、鼠标锁和本帧动作
    在右上角纹素保存重置信号；方向键产生左/右/旋转/持续下落动作

函数 f更新棋盘三像素组(上一帧A, 上一帧B, 棋盘编号, 组内像素编号):
    [2] 将10x22共220位占据图从连续3像素解包；第三像素zw再解出位置、TTL、方块ID、动作、分数
    若B右上角重置信号非负: 清空所有有效棋盘和逻辑字段
    [3] 仅在第三像素加载完整棋盘，生成方块、检查左右/旋转/下落、锁定、消行和结束
    数据像素按保存动作修改自己的96位分片；第三像素回写逻辑，3像素共同写回压缩棋盘

函数 f选择玩家或AI推进(棋盘编号, B控制, 当前逻辑):
    [4] 默认no_AI时只推进B选中的棋盘，其余已开始棋盘暂停；启用AI时0号为玩家
    玩家TTL为35帧，AI为5帧；TTL归零尝试下落，落地后逐行检测并一次删除一行
    AI遍历最多4种旋转和10列，选择落点高度最低的候选

函数 f绘制棋盘群(当前A, 当前B, 像素坐标):
    [5] 解包选中棋盘为中央大棋盘，并按B滚动偏移绘制左右小棋盘、编号、分数和重置控件
```

### 逻辑梳理

1. Common 定义 `10x22=220` 格、19个“旋转态即独立ID”的方块形状，以及用7个 uint 表示工作棋盘的位操作函数。
2. A 把每个棋盘映射到连续3个 RGBA 像素：前两像素提供192位，第三像素 x 和 y 的低4位补足220位，第三像素 z/w 保存6个逻辑字节。
3. A 在运行顺序上早于 B，因此它消费的是上一帧 B 控制；B 本帧读取键盘和自身反馈，供下一帧 A 使用，输入协议天然延迟一帧。
4. 逻辑像素加载完整棋盘决定动作，数据像素只加载自己的96位分片并执行已保存动作；这是用相邻片元跨帧协作完成全局棋盘修改。
5. 默认 Common 启用 `no_AI`：只有当前选中的棋盘继续推进，其他已开始棋盘暂停；删除该宏后才会由0号玩家和其余AI并行更新最多199盘。
6. B 同时处理主棋盘选择、两侧滚动和红色重置区；Image 读取 A/B，绘制中央棋盘、密集小棋盘及程序数字，没有音频或 Sound pass。

### 关键算法

**1. 控制纹素与重置信号。** 对应 [1]，B 自反馈保存滚动、选择和鼠标锁，右上角通常写 `-1`，点击重置区时写 `+1`。A 看到非负值便初始化全部棋盘；这是[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)中的显式重建阶段。

**2. 三像素位打包棋盘。** 对应 [2]，这是[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)的高密度版本。每个 float 实际保存3个8位值，12个分量提供288位容量；其中220位给占据图，剩余字段保存当前块位置、TTL、旋转态ID、动作和16位分数，负 z 标记 Game Over。

**3. 逻辑片元与数据片元协作。** 对应 [3]，第三像素读取3像素全图并决定 `draw/down/left/right/rotate/after-clear` 动作；另外两个像素只修改本地位段。由于同一 pass 的片元不能读取兄弟片元本帧结果，动作先写入逻辑字段，后续帧再由数据片元落实，消行状态也分阶段推进。

**4. TTL下落、消行与简化AI。** 对应 [4]，玩家每35帧自动下落，AI每5帧；碰撞失败后锁定方块，`after_ac` 检查方块覆盖的行并一次返回一个满行删除动作。AI 固定枚举最多4旋转×合法列，以最低落点和较矮形状作启发式；达到第21行即停止该棋盘，没有开放式迭代。

**5. 解包驱动的多棋盘可视化。** 对应 [5]，Image 按棋盘编号反算其3个源像素，解码位图与逻辑字段。中央盘和两侧缩略盘共用同一数据，只改变坐标、缩放和滚动；点击命中算法在 B 中复刻同一排布以得到棋盘编号。

### 难点效果怎样形成

- 220格棋盘能大规模并行存在，关键不是绘制，而是3像素协议。破坏第三像素 z/w 后，占据图仍可能显示，但方块位置、TTL、动作和分数会丢失，棋盘无法继续推进。
- 单 pass 相邻片元不可通信的问题通过“逻辑先发动作、数据后执行”跨帧解决。把动作产生和所有位段修改强塞到同一帧后，数据片元看不到第三像素的新决策。
- 默认禁用AI并非没有AI代码，而是 `no_AI` 让未选中棋盘暂停。删除宏后，大量棋盘会以5帧TTL运行高度启发式，计算量和可见活动盘数同时上升。
- 控制和模拟分属 B/A，固定 B(0,1).z 可重复注入单一动作，适合逐步验证碰撞、旋转、落地和消行阶段。

## 其他信息

### 可复用技巧

- 用位打包把大布尔网格压入少量 RGBA 纹素，再把剩余字节用作控制字段。
- 让逻辑片元发布动作、数据片元分片执行，可绕开同 pass 片元间不可见的问题。
- 视图与控制复用同一棋盘排布公式，鼠标选择能稳定映射到多实例数据。

### 局限

- byte 内部格式和 float 编码高度依赖精确解包，迁移到不同纹理格式时容易损坏状态。
- 默认只有选中棋盘运行；启用199个AI会显著增加完整棋盘解包和候选枚举成本。
- AI 只优化落点高度，不评估洞、井、平整度或未来方块，容易很快堆死。

### 原代码阅读

这是一个把 Tetris 逻辑和 UI 都写进 GLSL 的多 buffer 工程，结构为 Common + Buffer A + Buffer B + Image。

关键路径：

- `common.glsl` 定义棋盘大小 `msize=10x22`、动作编码、AI 数量、速度、方块形状数组、bit packing 和数字字体。
- 2022 版默认启用 `use_uint_map`，用 7 个 `uint` 保存 220 bit 棋盘，而不是老版本 int array。
- Buffer A 是核心游戏状态更新：`load_mapbits()` 解包棋盘，`block_byid()` 装载当前方块，`check_block_at()` 判断碰撞，`delete_line_at()` 清行，`player_AI_logic()` / `data_action()` 执行玩家或 AI 动作。
- Buffer B 是 UI 和输入控制层：从 keyboard texture 读取方向键，生成 `left_l/right_l/down_l/rotate_l`，同时处理鼠标滚动、选中棋盘和 reset。
- Image pass 读取两个 buffer，把中央大棋盘和左右小棋盘画出来；`board_box()`、`lines()`、`PrintInt()` 负责棋盘格、方块和编号。

这个 shader 的价值不在视觉特效，而在“把大量小状态机并行塞进 framebuffer”的工程方法。它适合归入 interaction-game-ui、multi-pass-feedback 和 shader-as-compute 参考。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 3:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

### 教学拆解建议

- 做一个专门的多 buffer 状态机知识条目，记录它的 220 bit 棋盘压缩方式。
- 给 render:samples 支持 per-shader settle 时间，避免这类慢初始化样本被误判。
- 如果后续要做游戏类 shader 改写，优先抽出 Buffer A/B 的状态分层方式。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

GPU framebuffer Tetris 状态机 shader。它把每个 Tetris 棋盘压成 bit-packed buffer 数据，用 Buffer A 更新游戏逻辑、Buffer B 处理键盘/鼠标输入，Image pass 同时显示主棋盘和大量小棋盘，是学习多 pass feedback、键盘输入和 shader 状态编码的工程样本。

学习要点：
- 小型离散状态可用 bit packing 写进 uint 或 RGBA 像素，减少 framebuffer 占用。
- 把逻辑动作和执行动作分层编码，能避免不同 pass 同时读写同一部分状态时互相污染。
- 复杂交互 shader 要给初始化留足帧数；本地截图需要约 20 秒才稳定显示。
- 游戏 UI 可以完全由 SDF box、bitmap font 和 buffer 状态绘制，不依赖 DOM。

练习方向：
- 用 7 个 `uint` 压缩 10x22 棋盘，并写解包/写回调试视图，逐行检查 220 bit 是否对应正确格子；先用固定棋盘图案测试读写，再接入真实游戏逻辑。
- 把棋盘状态拆成 data pixel 和 logic pixel，分别标出“当前持久状态”和“本帧判断结果”；验证动作判断与动作执行不会同帧互相污染，这是 feedback shader 写离散状态机的核心问题。
- 实现方块形状数组、旋转状态、`check_block_at()` 碰撞、自动下落、锁定和 `delete_line_at()` 清行的最小闭环；每一步都输出当前 piece、ghost/drop 位置和碰撞失败原因。
- 用 Buffer B 读取 keyboard/mouse，控制主棋盘选择、滚动偏移、reset 和输入边沿状态；重点处理按下边沿、持续按住和重复输入三种状态，否则移动和旋转会抖动。
- Image pass 只负责绘制中央棋盘、左右小棋盘、数字字体和状态提示；不要在显示 pass 里改游戏状态，保持逻辑、输入和绘制三层职责清楚。
- 做一个初始化和 settle 时间记录：刚加载、5 秒、20 秒各截图一次，说明复杂 feedback shader 需要若干帧完成初始化和状态填充，本地自动截图不能太早。
- 扩展阅读时把主棋盘、AI 小棋盘和并行状态可视化分开看；它的亮点不是 Tetris 规则本身，而是大量棋盘状态如何被压缩、并行更新和调试显示。
- 最后保留 CC BY-NC-SA 授权约束，并把它归为 GPU 离散状态机案例：bit packing、feedback buffer、输入边沿和纯 shader UI 是学习重点。

- 增加 bit-packed board inspector。显示 10x22 棋盘、7 个 `uint`、bit index、解包格子、写回结果和行清除前后状态，帮助学习者验证离散数据协议。
- 做 data pixel / logic pixel 分层视图。分别展示持久棋盘数据、本帧动作候选、碰撞判断、动作执行、锁定/清行和分数写入，说明 feedback shader 如何避免同帧读写污染。
- 建输入与 AI 动作面板。显示 keyboard/mouse edge、当前 piece、旋转状态、ghost/drop 位置、AI disabled/enabled 宏状态、动作编码和非法动作原因。
- 做慢初始化时间轴。展示加载后 0/5/20 秒棋盘填充、buffer 状态稳定、截图黑屏风险和启用 AI 后的编译/运行压力，让预览系统知道这不是普通静态 shader。
- 前端展示建议：提供 board-bit inspector、data-vs-logic pixel debugger、piece collision stepper、input/AI action monitor、settle-time preview strip、CC BY-NC-SA badge 和“GPU 离散状态机非普通 Tetris 视觉”提示。

### 原有其他信息

### 可复用技巧

- 小型离散状态可用 bit packing 写进 `uint` 或 RGBA 像素，减少 framebuffer 占用。
- 把逻辑动作和执行动作分层编码，能避免不同 pass 同时读写同一部分状态时互相污染。
- 复杂交互 shader 要给初始化留足帧数；本地截图需要约 20 秒才稳定显示。
- 游戏 UI 可以完全由 SDF box、bitmap font 和 buffer 状态绘制，不依赖 DOM。

### 局限

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到项目时要按限制处理。
- 默认 `#define no_AI`，完整 AI/BOTS 运行需要改 Common 宏并承受更长编译时间。
- 依赖 keyboard 和 mouse，自动截图只能验证默认运行状态，不能代表真实可玩性。
- 首次预览初始化较慢，短 settle 会误判为黑屏。

### 二次复查记录

这个条目是“shader 里写离散游戏状态机”的高价值样本。Tetris 棋盘是 10x22，共 220 个格子；2022 版默认用 7 个 `uint` 存棋盘 bit，而不是直接用 220 个 int。Common 里把方块形状、旋转状态、动作编码、速度、AI 开关、数字字体和 bit 操作都集中起来，说明复杂交互 shader 必须先定义紧凑数据协议。

Buffer A 是游戏逻辑核心。它按每个棋盘分配连续像素：数据像素保存压缩棋盘，逻辑像素保存当前位置、计时器、方块 ID、动作和分数。`load_mapbits()` 解包棋盘，`block_byid()` 装载当前方块，`check_block_at()` 做碰撞测试，`delete_line_at()` 清行，`data_action()` 执行写入，`player_AI_logic()` 决定下一步动作。注释里说“data pixels execute action，logic pixel check if action is valid”，这就是它避免同帧读写互相污染的关键分层。

Buffer B 是输入和全局 UI 状态层。它从 keyboard texture 读方向键，把 left/right/down/rotate 编成逻辑动作；同时记录当前显示的主棋盘、左右滚动偏移、鼠标点击选择和 reset。Image pass 只负责把棋盘状态画成中央大棋盘与两侧小棋盘，用 `board_box`、`board_box_vz`、`PrintInt` 等函数显示格子、编号和统计。

迁移时应学习它的“离散状态压缩 + 逻辑像素 + 数据像素 + UI 控制层”结构。这个模式适用于棋盘游戏、自动机批量模拟、迷宫、策略游戏和大规模小状态并行实验。真正要改成可维护工程时，需要把宏、动作枚举、棋盘布局和渲染比例单独生成或文档化，否则代码规模会迅速超过人工可读范围。

### 质量审计记录

本条应按“GPU 离散状态机”而不是普通 Tetris 视觉复刻来学习。画面里中央大棋盘和左右大量小棋盘说明作者真正关心的是多局状态并行、可视化调试和 AI/玩家逻辑切换。默认 `no_AI` 会关闭 bot 群体运行，但 Common 仍保留 `AI 199`、动作编码、速度、方块形状、字体和 bit packing 协议。

源码确认 2022 版默认使用 `use_uint_map`：10x22 的 220 格棋盘被压进 7 个 `uint`。Buffer A 再把“数据像素”和“逻辑像素”分层，前者执行写入，后者判断动作是否合法。这个分层是它最值得进教学书的点，因为它解决的是 feedback shader 中同帧读写互相污染的问题。

分类应保持在“shader 小游戏 / 反馈 buffer 状态机 / bit-packed board / 键鼠交互 UI”。它可以和 Pixel Shader Dungeon 组成同一学习单元：一个强调回合制地图和实体，另一个强调棋盘压缩与并行自动机。源码许可是 CC BY-NC-SA 3.0，知识库可学习结构，但工程复用需要保留授权限制。

预览策略上，这条不能用短 settle 黑屏来判定失败。它至少需要较长初始化时间，启用 AI 后编译和运行压力还会明显上升；前端索引应把“慢初始化/交互依赖”作为运行属性展示给用户。
