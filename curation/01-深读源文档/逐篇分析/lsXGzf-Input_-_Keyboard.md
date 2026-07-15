# Input - Keyboard

```yaml
id: lsXGzf
name: Input - Keyboard
author: iq
source_url: https://www.shadertoy.com/view/lsXGzf
local_folder: assets/love-top-1000/000127-lsXGzf-Input_-_Keyboard
thumbnail: assets/love-top-1000/000127-lsXGzf-Input_-_Keyboard/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_keyboard_input_demo
```

## 简介

一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 `texelFetch(iChannel0, ivec2(key, row), 0)` 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。

## 视觉理解

画面是黑底上四个彩色圆点，对应方向键左、上、右、下。默认状态下圆点较暗；按键当前按下、单次 keypress 和 toggle 状态会分别影响圆盘、外环和内环的亮度。

这是一个输入机制演示，不是视觉特效本身。它在知识库里应该归为 Shadertoy keyboard texture 的最小教学样本。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::键盘纹理三行状态与边沿事件
函数 f圆盘覆盖率(局部点, 半径):
    返回 1 - f平滑阶跃(0.3, 0.31, f长度(局部点))
函数 f圆环覆盖率(局部点, 半径, 半宽):
    返回 1 - f平滑阶跃(0, 0.01, f绝对值(f长度(局部点)-半径))
函数 f读取键状态(键码, 行号):
    [1] 返回 f精确取纹素(键盘通道0, (键码, 行号)).r
函数 f绘制一个方向键(累计颜色, 局部点, 键码, 键色):
    [2] 当前按下 = f读取键状态(键码, 0)
    累计颜色 = f混合(累计颜色, 键色, f圆盘覆盖率(局部点,0.3) * (0.3+0.7*当前按下))
    [3] 单次按键 = f读取键状态(键码, 1)
    累计颜色 = f混合(累计颜色, 键色, f圆环覆盖率(局部点,0.35,0.01) * 单次按键)
    [4] 切换状态 = f读取键状态(键码, 2)
    累计颜色 = f混合(累计颜色, 键色, f圆环覆盖率(局部点,0.30,0.01) * 切换状态)
    返回 累计颜色
函数 f主图像(像素坐标):
    [5] 屏幕点 = (-分辨率.xy + 2*像素坐标) / 分辨率.y
    颜色 = 黑
    颜色 = f绘制一个方向键(颜色, 屏幕点-(-0.75,0), 37, 红)
    颜色 = f绘制一个方向键(颜色, 屏幕点-(0,0.5), 38, 黄)
    颜色 = f绘制一个方向键(颜色, 屏幕点-(0.75,0), 39, 绿)
    颜色 = f绘制一个方向键(颜色, 屏幕点-(0,-0.5), 40, 蓝)
    输出 = (颜色, 1)
```

### 逻辑梳理

1. 这是单 Image Pass，唯一输入是 `nearest/clamp/vflip=false` 的 keyboard preset；没有 Buffer、外部图片、上一帧依赖或资源采样过滤。
2. x 坐标直接使用键码37、38、39、40，对应左、上、右、下；y=0/1/2分别读取当前按下、keypress脉冲和toggle锁存状态。
3. 像素坐标按画面高度中心化，所以四个方向键图标在宽屏中保持圆形且水平可排开。
4. 每个键的基础圆盘即使未按下也有0.3强度，当前按下时升到1；第1行只点亮半径0.35外环，第2行只点亮半径0.30内环。
5. 四键×三行恰好执行12次 `texelFetch`，没有循环、反馈、时间条件或停止过程；同一颜色的后续 `mix` 会按源码顺序覆盖重叠区。

### 关键算法

**1. 整数纹素读取保持键盘Schema精确。** 本例是[键盘纹理三行状态与边沿事件](../公共逻辑/键盘纹理三行状态与边沿事件.md)的最小样本。`texelFetch(iChannel0,ivec2(key,row),0)` 不经过归一化坐标和过滤，键码就是列号、状态类型就是行号。输入采样器也声明 nearest，但这里即使改 sampler filter 也不影响 `texelFetch`。读取范围固定在256×3协议内；预览器若只上传普通图片而不维护键盘状态，三行会失去语义。

**2. 第0行表示持续状态。** 四次读取分别乘到填充圆盘覆盖率上，权重公式 `disk*(0.3+0.7*state)` 让键未按时仍可见、按住时持续变亮。它适合移动或长按，不等价于“一次触发一次动作”。

**3. 第1行表示单次keypress脉冲。** 外环距离是 `abs(length(local)-0.35)`，在0到0.01间平滑，因此只有 keyboard provider 报告按键事件的帧会闪亮。源码不自行做上一帧边沿检测，事件持续时间完全由宿主的第1行实现决定。

**4. 第2行表示toggle锁存。** 半径0.30环直接乘第2行值，按键每次切换后可跨帧保持亮/灭，适合开关而非移动。它与第0行圆盘半径重合在边界附近，但通过加法顺序和窄环表现为独立状态。

**5. 十二次显式绘制是展开后的固定调用图。** `mainImage` 没有抽象函数或循环：先连续绘制四个当前圆盘，再四个keypress外环，最后四个toggle内环，总计12次纹理读取、12次圆距离与12次颜色混合。成本与分辨率无关地固定，删掉任一组四段只会移除对应状态行的可视化。

### 难点效果怎样形成

教学清晰度来自同一键的三种时间语义被三层几何编码：填充面积表示“现在是否按住”，外环表示“这一帧是否触发”，内环表示“锁存开关是否开启”；红黄绿蓝和十字排布只负责区分方向。没有动画或反馈逻辑掩盖输入协议，因此它也适合作为本地 keyboard texture 的回归测试。

删层验证：删除全部第1行四次读取后，圆盘持续按下和第2行toggle环仍正常，只有瞬时外环不再闪烁；把 `texelFetch` 改成普通归一化 `texture` 且仍传整数坐标，会因坐标解释和clamp读到错误位置，四键三状态映射失真。将基础0.3改为0则输入仍正确，但未按键图标完全隐去，失去布局参照。

## 其他信息

### 可复用技巧

- 用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。
- 当前状态、keypress 和 toggle 要分开读，适合不同交互语义。
- 对输入状态做可视化时，圆盘/环形 SDF 比贴图更轻量。
- 这个 shader 可作为调试本地 renderer keyboard support 的基准样本。

### 局限

- 静态缩略图只能看到默认状态；没有真实键盘事件时无法验证高亮变化。
- 它只演示方向键，不包含组合键、文本输入或长状态机。
- 本地预览标记为 `visual-only`，主要是因为交互输入需要人工按键抽检。

### 原有代码阅读

单 Image pass 读取 `iChannel0` 的 keyboard texture。源码中明确使用方向键 ASCII/KeyCode：LEFT=37、UP=38、RIGHT=39、DOWN=40。

键盘纹理的行语义按源码注释为：

- 第 0 行：当前按键状态。
- 第 1 行：本帧 keypress。
- 第 2 行：toggle 状态。

`mainImage()` 只做坐标归一化和 12 次 `texelFetch()`：每个方向键分别读取三行状态，再用 `smoothstep()` 画填充圆盘、keypress 外环和 toggle 内环。视觉内容完全由解析圆形 SDF 组合出来，没有外部媒体资产。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:keyboard `/presets/tex00.jpg` | - |

### 教学拆解建议

- 在 Web 查看器里按方向键验证第 0/1/2 行状态是否与 Shadertoy 一致。
- 把本条与 C64 BASIC、pause menu 等 keyboard shader 建立交叉引用。
- 可补一张键盘纹理三行布局示意图，方便人类学习。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。

学习说明：

一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 `texelFetch(iChannel0, ivec2(key, row), 0)` 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。

学习要点：
- 这是 Shadertoy keyboard texture 的最小教程，重点是 256x3 状态纹理，不是画四个圆本身。
- key code 是 x 坐标，row 0 是当前按下，row 1 是本帧 keypress，row 2 是 toggle；源码用 `texelFetch` 精确读取方向键 37/38/39/40。
- 当前状态、单次触发和切换态适合三类不同交互语义，不能用一个 bool 混在一起。
- 填充圆、外环、内环分别可视化三行状态，是本地 renderer keyboard 支持的直观回归样本。
- 静态缩略图只能看到暗态，必须人工按键才能验证 row 0/1/2 是否与 Shadertoy 一致。

练习方向：
- 先把键盘输入当成一张状态纹理理解：key code 是横坐标，row 0、row 1、row 2 是不同语义的状态行。练习中直接使用 `texelFetch(iChannel0, ivec2(KEY, row), 0).x` 读取指定按键，避免把它误解成普通事件回调。
- 用方向键 key code 读取 row 0，做长按时持续变亮的填充圆。这个圆应该只要按键保持按下就维持激活，松手后立即回落，用来验证“当前按下状态”的语义。
- 读取 row 1 做一次性外环闪烁，比较长按和单次 keypress 的区别。测试时需要连续按住同一个键，确认 row 1 是否只在按下瞬间给出脉冲，从而区分“边沿触发”和“电平保持”。
- 读取 row 2 做 toggle 内环，按一次常亮、再按一次关闭。这个练习适合记录本地 viewer 对 toggle 行的实现细节，因为不同渲染宿主如果 keyboard texture 行语义不一致，shader 表现会直接偏离。
- 扩展到 WASD、Space、Enter 或鼠标相关输入，画一张小型键盘状态面板：填充表示 held，外环表示 pressed pulse，内环表示 toggle。这样前端调试时能一眼看出输入纹理是否正确写入。
- 在本地 viewer 中人工测试长按、点按、toggle 三种情况，并保存一份 renderer 输入语义说明。静态截图无法证明输入通路正确，必须通过交互测试确认状态行随时间变化的行为。
- 增加 keyboard texture inspector。显示 256x3 原始纹理、当前选中 key code、row 0/1/2 数值、上一帧值和解释标签。
- 做输入事件录制。长按、点按、快速连击、toggle 两次四组操作的 row 0/1/2 时间曲线，作为本地 renderer 回归材料。
- 建 key code 面板。方向键、WASD、Space、Enter、Shift 等常用 key code 列表和实时状态同屏，方便扩展小游戏/UI shader。
- 做错误采样对照。`texelFetch` 正确读取、普通 `texture` 插值读取、错误 row、错误 key code 四版并排，解释 keyboard channel 不是普通贴图。
- 前端展示建议：提供 keyboard state table、event timeline recorder、common-key dashboard、sampling error demo、manual-test checklist 和“输入契约教程”标签。

### 既有其他信息

### 可复用技巧

- 用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。
- 当前状态、keypress 和 toggle 要分开读，适合不同交互语义。
- 对输入状态做可视化时，圆盘/环形 SDF 比贴图更轻量。
- 这个 shader 可作为调试本地 renderer keyboard support 的基准样本。

### 局限

- 静态缩略图只能看到默认状态；没有真实键盘事件时无法验证高亮变化。
- 它只演示方向键，不包含组合键、文本输入或长状态机。
- 本地预览标记为 `visual-only`，主要是因为交互输入需要人工按键抽检。

### 二次复查记录

### 学习定位

这个 shader 应该放在“Shadertoy keyboard texture / 输入状态可视化”这一类。它是本地 renderer 键盘支持的基准样本，因为只要按方向键，四个圆的填充、外环和内环就应该按三种状态变化。

### 源码确认

源码定义方向键 key code：LEFT=37、UP=38、RIGHT=39、DOWN=40。键盘纹理的 x 坐标是 key code，y 行含义是：0 行当前按下状态，1 行 keypress，2 行 toggle。代码使用 `texelFetch(iChannel0, ivec2(KEY, row), 0).x` 精确读取，不依赖插值采样。

视觉部分很简单：每个方向键对应一个圆心，当前状态控制填充圆亮度，keypress 控制外环，toggle 控制内环。所有圆和环都由 `length(uv-center)` 加 `smoothstep` 解析绘制。

### 和相邻案例的区别

它和 `Input - Time` 都是输入教程，但 keyboard 是状态纹理，需要 renderer 提供特殊 channel。它也和普通 UI 按钮不同，因为它不是处理 DOM/key event，而是读取 Shadertoy 约定的 256x3 keyboard texture。

### 学习建议

本地测试时必须人工按键抽检三行语义：长按看 row 0，单次按下看 row 1，切换态看 row 2。这个条目应保留在知识库的运行能力测试集中。

### 质量审计记录

审计结论：这是 Shadertoy keyboard texture 的基础输入教程，应放在 systems.shader-app-game-ui / input uniforms keyboard 节点。它不是视觉特效，而是验证 renderer 是否正确提供 256x3 键盘状态纹理的基准样本。

教学拆解应从纹理语义讲：key code 是 x 坐标，row 0 表示当前按下，row 1 表示本帧 keypress，row 2 表示 toggle；源码用方向键 37/38/39/40 和 `texelFetch(iChannel0, ivec2(KEY,row),0).x` 精确读取状态。画面中的填充圆、外环、内环分别可视化三行状态，因此长按、单击和切换态是否正确一眼可见。

质量边界：静态缩略图只能看到默认暗态，必须人工按键才能验证。手册中应把它和 Time/Mouse 输入教程并列，并保留为本地运行能力测试条目。
