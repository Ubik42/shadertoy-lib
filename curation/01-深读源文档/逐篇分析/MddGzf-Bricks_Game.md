# Bricks Game

```yaml
id: MddGzf
name: Bricks Game
author: iq
source_url: https://www.shadertoy.com/view/MddGzf
local_folder: assets/love-top-1000/000460-MddGzf-Bricks_Game
thumbnail: assets/love-top-1000/000460-MddGzf-Bricks_Game/thumbnail.jpg
render_sample: artifacts/render-samples/MddGzf-Bricks_Game.png
deep_status: reviewed_visual_and_code_bricks_game_state_sdf_deep
```

## 简介

一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体、阴影和 glow 渲染成可交互的霓虹打砖块界面。

## 视觉理解

缩略图是一个 Arkanoid/打砖块游戏界面：顶部是 13 列左右的彩色砖块阵列，底部有橙色挡板和球，左上角显示三位分数。左右边框和砖块都有暖色 glow，背景有细小网格/噪声纹理，整体更像霓虹 shader 玩具，而不是普通 2D Canvas UI。

本地截图显示游戏已经初始化，说明 buffer 状态保存和渲染 pass 都正常工作。

## 代码理解与教学拆解

### 当前代码阅读

这是典型 Shadertoy multipass 游戏。Buffer A 是 14x14 的“游戏内存”：前几个 texel 保存球位置/速度、挡板位置、分数、状态、最后碰撞信息，后面的 `txBricks` 区域保存每块砖是否存在和被击中时间。注释里说得很直接：整个游戏逻辑会在 14x14 的每个像素上运行，最后通过地址过滤只把当前 texel 需要存的信息写回。

Buffer A 的输入来自上一帧 Buffer A、keyboard 和鼠标。初始化时，球放在挡板上方，砖块区域填成可见，边缘无效砖块被清掉。游戏进行时，如果鼠标按下就按鼠标 x 控制挡板；否则读取左右方向键。Space 在 game over / win 状态下负责重开。metadata 里挂了 musicstream，但当前源码没有读取音频通道。

球的碰撞不是简单“每帧移动后检查重叠”，而是 sweep collision。`iPlane` 检测移动圆盘与墙面线段的相交时间，`iBox` 检测移动圆盘与挡板/砖块 box 的相交时间。每帧最多做 3 次 sweep，找到最早碰撞、移动到碰撞点、反射速度，再用剩余距离继续走。这比离散碰撞稳定，球速度高时不容易穿过砖块。

碰到挡板时，速度会根据挡板移动方向和一点随机扰动调整，让玩家能“切球”；碰到砖块时，分数加 1，目标砖块 texel 写成不可见并记录 `iTime`，Image pass 用这个时间做消失 glow。球掉出底部则 `state=1` game over；分数超过 131.5 则 `state=2` win。

Image pass 只负责渲染。它从 Buffer A 取状态，用 2D SDF 画边框、砖块、球、挡板、数字和 glow。`doBrick` 根据砖块内存决定透明度、颜色、击中后衰减和中心位置；`udRoundBox` 画圆角砖块，`udHorizontalSegment` 画挡板，`PrintInt` 用 4x5 bit 字体显示分数。碰撞时间 `lastHit` 会驱动球、挡板和边框的短暂发光/形变。

### 教学拆解

建议按六层阅读：

1. 先读 storage register。`txBallPosVel`、`txPaddlePos`、`txPoints`、`txState`、`txLastHit` 和 `txBricks` 就是这个游戏的内存布局。
2. 再读 reset。理解 14x14 buffer 如何初始化球、挡板、分数和砖块可见性。
3. 再读输入。鼠标优先控制挡板，键盘左右作为备用，Space 只在结束状态下重开。
4. 再读 sweep collision。`iPlane` 处理墙，`iBox` 处理挡板和砖块，最多 3 次迭代解决一帧内多次碰撞。
5. 再读状态写回。每个 texel 都跑同一份代码，但 `storeValue` 只在匹配地址时写对应寄存器。
6. 最后读 Image。渲染层完全从状态纹理取数据，用 2D SDF 和时间衰减把逻辑状态变成发光游戏画面。

练习时可以先把 Buffer A 的 14x14 状态纹理直接显示出来，确认每个寄存器的变化；再把碰撞循环次数从 3 改成 1，观察高速球是否更容易漏碰；最后在 Image pass 里只显示砖块 alpha，理解逻辑层和表现层如何解耦。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 5，定位：综合案例。

学习说明：

一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数、胜负状态、碰撞时间和砖块状态；Buffer A 读取键盘/鼠标并做 sweep collision，Image pass 再用 2D SDF、bit 字体、阴影和 glow 渲染成可交互的霓虹打砖块界面。

学习要点：
- 这是多 pass 2D 游戏状态机案例，核心是 14x14 Buffer A 游戏内存，而不是单纯 Arkanoid 画面。
- `txBallPosVel/txPaddlePos/txPoints/txState/txLastHit/txBricks` 是寄存器布局，逻辑层通过固定 texel 保存球、挡板、分数、胜负和砖块状态。
- Buffer A 同时读取上一帧状态、keyboard 和 mouse，完成输入、重开、最多 3 次 sweep collision、分数和砖块写回。
- `iPlane/iBox` 做移动圆盘与墙/挡板/砖块的连续碰撞，比先移动再重叠检测更适合高速球。
- Image pass 只从状态纹理取数据，用 2D SDF、bit 字体和碰撞时间 glow 绘制界面；musicstream 不是玩法路径。

练习方向：
- 第一阶段可视化 14x14 游戏内存。直接显示 Buffer A 状态纹理，标注 `txBallPosVel`、`txPaddlePos`、`txPoints`、`txState`、`txLastHit` 和 `txBricks` 区域。先让学习者把 texel 当寄存器理解。
- 第二阶段做最小状态机。只保存球位置/速度、挡板 x、分数和 game state，让 Image pass 只读状态绘制球、挡板和数字。这样先建立“逻辑 buffer 写状态，显示 pass 只呈现”的分层。
- 第三阶段逐步加入砖块状态。把 13x12 砖块区域的 alpha/hit time 显示成调试图，再让 Image pass 用 hit time 做 glow、破碎或闪烁。练习重点是逻辑层状态如何驱动表现层反馈。
- 第四阶段研究 sweep collision。把连续碰撞循环从 3 次降到 1 次，再和简单重叠检测对照，观察高速球穿砖、墙角漏碰和反弹方向错误。这个阶段解释为什么 shader 内小游戏也需要严肃碰撞处理。
- 第五阶段覆盖 game state。手动设置 `txState` 为 start、playing、game over、win 和 restart，验证 Image pass 是否只根据状态绘制不同 UI。再接 keyboard/mouse/Space 输入，确认重开、移动和暂停行为。
- 第六阶段写预览和音频边界。标明 musicstream 没有参与玩法或画面路径，完整演示需要 scripted paddle/space 输入覆盖初始、击砖、失败和胜利状态。源码 CC BY-NC-SA，公开复用需处理授权。

### 学习拆解与前端展示补充

- 这篇应作为 Shadertoy 多 pass 2D 游戏状态机案例。前端第一视图应直接显示 14x14 Buffer A 内存，把 `txBallPosVel`、`txPaddlePos`、`txPoints`、`txState`、`txLastHit` 和 `txBricks` 标出来。
- 游戏逻辑和渲染要分开看：Buffer A 负责输入、状态、sweep collision、分数和砖块写回；Image pass 只读状态，用 SDF、bit 字体和 glow 呈现。前端应提供逻辑图和表现图对照。
- sweep collision 是核心教学点。前端可以切换 3 次 sweep、1 次 sweep、简单重叠检测，显示高速球穿砖、墙角漏碰和反弹方向错误。
- 交互状态需要 scripted input 覆盖：初始、击砖、game over、win、restart、鼠标控制和键盘控制。默认截图不能代表完整游戏行为。
- 前端展示建议：做成“Bricks Game shader 内存调试台”，包含 14x14 状态纹理、寄存器表、collision sweep 可视化、砖块 alpha/hit time、SDF UI 分层、输入脚本状态和 musicstream 非玩法路径说明。

## 其他信息

### 可复用技巧

- Shadertoy 没有普通内存，但可以用小尺寸 buffer 纹理当游戏状态寄存器。
- 游戏逻辑和渲染分 pass，可以让 Image pass 保持纯绘制。
- 2D SDF 适合画带圆角、阴影、发光的游戏 UI 元件。
- sweep collision 比移动后重叠检测更适合高速小球，能减少穿砖和穿墙。
- 碰撞时间本身也可以作为表现数据，用来驱动 glow、形变和消失动画。

### 局限

- 强依赖键盘/鼠标输入；批量截图只能捕捉初始状态。
- 游戏规则写在 shader 中，调试难度比普通 JS/引擎游戏高。
- 许可证为 CC BY-NC-SA，后续公开复用要注意。
- 音频流不参与当前玩法和画面路径，不应把它误分类为音频游戏。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级，原因包括 Top 200 深读、交互游戏、多 pass feedback、keyboard 输入和音乐流缺口；需要区分真正影响玩法的输入与声明但未使用的音频槽。
- Pass / 状态结构：Buffer A 是 14x14 游戏内存，第 0 行存 `txBallPosVel`、`txPaddlePos`、`txPoints`、`txState`、`txLastHit`，后续 13x12 区域存砖块可见性和击中时间；它读取上一帧 Buffer A、keyboard 和鼠标，完成 paddle 控制、最多 3 次 sweep collision、墙/挡板/砖块反弹、分数和胜负状态。Image 只读取 Buffer A，用 2D SDF 绘制砖块、球、挡板、边框、数字和碰撞 glow。
- 资源判断：没有模型资源。外部音频流输入声明在 Image ch1，但源码未采样 `iChannel1`；画面和玩法真正依赖的是 Buffer A feedback、keyboard 和鼠标。该 musicstream 更像未参与视觉路径的背景/残留输入，不应阻塞本地视觉预览。
- 教学定位：多 pass 2D 游戏案例，重点是 texel 状态内存、输入处理、sweep collision、状态写回和 2D SDF present。
- 预览边界：默认截图只能看到初始或自动进行中的局面，不能覆盖键盘/鼠标控制、game over、restart 和 win state。
- 调试建议：为预览器增加 scripted paddle/space 输入，导出初始、击砖、game over 三个状态；知识库拆“texel 游戏内存布局”“shader 内 sweep collision”“2D SDF 游戏 UI + glow”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为“Shadertoy 多 pass 2D 游戏状态机”案例进入教学手册；音乐流缺口不应继续阻塞玩法和渲染结构学习。
- 技术定位：核心是 14x14 Buffer A 游戏内存。`txBallPosVel`、`txPaddlePos`、`txPoints`、`txState`、`txLastHit` 和 `txBricks` 是寄存器布局；`iPlane` / `iBox` 做 sweep collision；Image pass 只读取状态纹理，用 2D SDF、bit 字体和 glow 渲染界面。
- 运行依赖判断：Image metadata 有 SoundCloud musicstream，但源码未采样 `iChannel1` 音频；Buffer A 的 `iChannel1` 是 keyboard。玩法真正依赖上一帧 Buffer A、键盘、鼠标和时间步。
- 预览风险：默认截图不能覆盖玩家输入、失误、重开和胜利状态。前端应将它标成“可静态预览 + 需要 scripted input 才能完整演示”的交互游戏。
- 教学练习：直接可视化 14x14 状态纹理；把 collision sweep 循环从 3 次降到 1 次观察漏碰；手动设置 `txState` 到 game over/win；只输出 `txBricks` alpha 学习逻辑层和表现层的分离。
