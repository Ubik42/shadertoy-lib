# GRIS Pause Menu

```yaml
id: 3dl3RH
name: GRIS Pause Menu
author: glk7
source_url: https://www.shadertoy.com/view/3dl3RH
local_folder: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu
thumbnail: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_keyboard_pause_menu_restricted
```

## 简介

一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。

## 视觉理解

画面是黑底白线的 GRIS 风格暂停菜单：多个同心圆、虚线圆、轨道点和十字线组成极简 UI，中心与轨道上的小点缓慢转动。视觉上是游戏菜单/星盘/仪式图形。

原始标签包括：menu, gris。源码标注 CC BY-NC-SA 4.0，并说明视觉基于 GRIS 游戏的 pause menu。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::键盘纹理三行状态与边沿事件
函数 f更新菜单单纹素(像素坐标, 帧号, 帧间隔, 上一帧A, 键盘):
    如果 像素坐标不是(0,0): 返回且不定义输出
    [1] 状态 = f精确读取(上一帧A,(0,0)); 如果 帧号=0: 状态=(-1,-1,-1,-1)
    [2] 状态.x += (状态.y-状态.x) * 帧间隔 * 10
    [3] 状态.y += 2 * (f读取keypress(右键39)-f读取keypress(左键37)) - f读取keypress(上键38)*状态.y
    输出A(0,0) = f钳制(状态,-1,1)
函数 f圆形图元(类型, 局部点, 像素边宽, 参数):
    若 类型是点: 返回 f填充圆覆盖率(局部点, 参数.半径, 像素边宽)
    若 类型是圆环: 返回 f描边圆覆盖率(局部点, 参数.半径与线宽, 像素边宽)
    若 类型是虚线圆: [4] 把极角量化为约290乘圆周长个槽，再只画最近槽中心的小点
    若 类型是虚线: 把点转入线方向坐标，对轴向坐标乘290取fract后重复小点
    若 类型是多环: 用径向fract或两个边界圆限制一组等距环
函数 f绘制菜单(像素坐标, 当前A, 时间):
    屏幕点=(像素坐标-分辨率/2)/分辨率.x; 像素边宽=1.5/分辨率.x
    [5] 累加2条虚线、4个全局旋转虚线圆、6组基础圆环/圆
    累加时间驱动的p1、p2、p4、p5、p6及其卫星图元
    [6] 游标角 = f读取当前A(0,0).x * π/2; p3=屏幕点-(sin(角),cos(角))*0.19
    累加p3点、4层环与旋转虚线圆
    输出 = f伽马编码(0.8 * f钳制(累计覆盖,0,1))
```

### 逻辑梳理

1. Buffer A 的通道0自反馈、通道1读键盘；Image 读取当前 A。A 只定义 `(0,0)`，其他片元提前 return 且不写颜色，但消费者也只取该纹素。
2. 单纹素 `.x` 是平滑显示值、`.y` 是目标；左右和上键都读取 keyboard 第1行 keypress，不是持续按下行。左右把目标以±2推动后钳到±1，上键把目标乘到0。
3. A 先让x追随旧y，再更新y，因此一次keypress在当前帧改变目标，游标平滑运动从下一帧状态开始体现；没有跨槽依赖，只有单纹素自反馈。
4. Image 用按宽度归一化的坐标和 `1.5/resolution.x` 边宽，显式叠加点、圆环、虚线圆、周期虚线和多环；不存在纹理图形或循环。
5. 大多数轨道按不同 `iTime` 速度自动转动，只有半径0.19的p3游标受A.x控制；状态范围[-1,1]映射到角度[-π/2,π/2]。
6. 所有覆盖率直接相加，末尾才 clamp 和0.4545次幂，所以交叠线条饱和变亮，没有alpha图层排序。

### 关键算法

**1. 一个RGBA纹素就是完整交互Schema。** 对应[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)，实际只使用 `(0,0).xy`；z/w从首帧的-1保留但从不消费。初始化发生在 `iFrame==0`，没有分辨率哨兵。A 对其他像素的未定义输出不会影响当前源码，但若后续采样整张A会暴露不可移植内容。

**2. 平滑追随是显式欧拉的一阶系统。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：`x += (y-x)*iTimeDelta*10` 每帧从上一状态推进。系数未钳制，`iTimeDelta>0.1` 时可越过目标，再由最终 `clamp(-1,1)` 截断；正常帧率下表现为指数接近。它不是弹簧，没有独立速度或过冲设计。

**3. keypress更新目标而不是直接更新游标。** 本例按[键盘纹理三行状态与边沿事件](../公共逻辑/键盘纹理三行状态与边沿事件.md)只消费第1行脉冲。`key_press` 固定采样 `(key,1)`；右减左乘2使一次事件足以从0跳到边界或从-1跳到+1，上键项 `-pressUp*y` 精确把目标清零。由于x更新在前，当前事件不会进入同一帧的x，Pass间 Image 看到的是当前A中“旧目标推进后的x、新目标y”。

**4. 虚线圆把连续极角量化成近等距点。** `s=floor(290*2π*r)` 决定槽数，极角映射到0..1后取最近槽中心，再调用小圆 `point`；因此不同半径保持约1/290的弧长间距。半径太小时 `s` 可能变0并导致除零，但本例最小虚线半径0.01375，槽数约25，处于有效范围。

**5. 菜单由固定33个顶层图元调用叠加。** Image 显式调用2次 `dotted_line`、7次 `dotted_circle`、9次 `rings2`、1次 `rings`、6次 `circle` 和8次 `point`；前两类内部还各调用一次 `point`。`dotted_line` 只把坐标转入线方向并用 `fract(x*290)` 周期化，没有把投影参数钳在端点a/b之间，调用者的 `abs` 对称与其他环形遮蔽共同决定可见线段。

**6. p3是唯一由反馈状态驱动的几何层。** `cp=A.x*π/2`，位置是半径0.19上 `(sin(cp),cos(cp))`，随后叠加填充点、4层等距环和一个绕p3局部旋转的虚线圆。这复用[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)的圆/描边覆盖思想，但源码采用覆盖率加法而非距离场并集，重叠处会更亮。

### 难点效果怎样形成

GRIS式星盘感由三层形成：等距圆环建立静态层级，量化极角/轴向fract形成细密虚线，多个不同角速度的局部点与卫星制造机械天体运动。单纹素平滑游标嵌在相同几何语言中，所以交互不会像额外贴上的控件；gamma编码再让细线在黑底上保持柔亮。

删层验证：将p3的 `cp` 固定为0后，全部自动旋转轨道、虚线、环和卫星仍在，只有左右/上键不再移动菜单游标；删除4个全局虚线圆后，同心实线结构和交互仍完整，但细密仪器刻度感明显减弱。把 A.x 直接设为A.y会保留按键选择范围，却把平滑过渡改成下一帧硬跳。

## 其他信息

### 可复用技巧

- 复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。
- 交互状态不需要整张 buffer，单个像素即可保存菜单游标。
- `iTimeDelta` 平滑追随能让键盘输入更像 UI 动画，而不是硬跳。
- keyboard texture 的 key code 读取适合做 Shadertoy 内小型交互。

### 局限

- 许可为 CC BY-NC-SA 4.0，且视觉受 GRIS 菜单启发，复用需要谨慎。
- 当前交互只影响一个状态量，不是完整菜单系统。
- 本地预览如果不支持 keyboard texture，只能看到自动旋转的静态 UI。

### 原有代码阅读

这是 Buffer A + Image 的键盘交互 UI shader。Buffer A 只使用一个像素保存状态：`fragColor.x` 是平滑后的当前位置，`fragColor.y` 是按键输入累计的目标速度/位置。它读取 keyboard texture 中的 LEFT/RIGHT/UP：左右键改变 `y`，上键把 `y` 清零，`x += (y-x)*iTimeDelta*10` 做平滑追随，最终 clamp 到 [-1,1]。

Image pass 完全用 2D SDF 画 UI。`point()`、`circle()`、`dotted_circle()`、`dotted_line()`、`rings()`、`rings2()` 生成点、圆、虚线圆、虚线线段和多重圆环。大量 `rot(iTime * speed)` 让不同轨道缓慢旋转。核心交互点 `p3` 的角度来自 Buffer A 的 `texelFetch(iChannel0, ivec2(0),0).x * pi * 0.5`，所以左右键会移动某个菜单光点。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |

### 教学拆解建议

- 在前端预览能力中明确标注 keyboard 输入。
- 录制左右键/上键的状态变化，补动态图。
- 将 2D SDF UI primitives 抽成“程序化菜单图形”学习片段。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。

学习说明：

一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。

学习要点：
- 复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。
- 交互状态不需要整张 buffer，单个像素即可保存菜单游标。
- iTimeDelta 平滑追随能让键盘输入更像 UI 动画，而不是硬跳。
- keyboard texture 的 key code 读取适合做 Shadertoy 内小型交互。

练习方向：
- 第一阶段先实现单 texel 状态。用一个 feedback texel 保存当前值、目标值、输入时间和上一次按键状态，读取左右/上键更新目标；先把 texel 中的数值直接画在 debug 区域或转成条形图。
- 第二阶段加入 `iTimeDelta` 平滑追随。让当前值缓动到目标值，再映射到圆环轨道游标角度；并排比较硬跳、线性插值、阻尼追随三种手感，理解 UI 动画为什么不能只靠瞬时输入。
- 第三阶段搭 2D SDF UI primitive 库。分别实现 point、ring、dotted circle、dotted line、小圆点图标和扇区标记，每个 primitive 有独立开关；这一步把视觉风格拆成可学习的几何语言。
- 第四阶段组合星盘式菜单。把环、虚线、轨道点、旋转装饰和游标按层合成，使用单 texel 状态控制其中一个点；记录每一层的遮挡、透明度和运动节奏。
- 第五阶段处理交互降级。没有 keyboard texture 时加入自动演示模式，并在前端标清“演示模式”和“真实键盘交互”的差异；这样本地预览不会被误判成完整菜单系统失效。
- 第六阶段测试状态容量边界。只增加 2-3 个状态量，例如选项 index、确认动画进度、返回动画进度，观察单 texel 方案什么时候还能保持清晰，什么时候应改成结构化 buffer。
- 第七阶段写视觉来源与授权边界。把“feedback 状态保存”“SDF UI primitive”“圆环轨道菜单语言”和具体 GRIS 风格外观分开学习，重写时保留技术结构而不是复制原构图。
- 最后把它归入 shader app/game UI 案例：它不是通用菜单框架，却很好地说明 buffer 可以保存交互状态，Image pass 可以完全用 2D SDF 绘制精致 UI。

- 增加单 texel 状态 inspector。显示 Buffer A 的 current value、target/input value、上一帧反馈、clamp 范围和 `iTimeDelta` 平滑追随曲线，说明 UI 状态并不存放在 JS 侧。
- 做 keyboard event 面板。显示 LEFT/RIGHT/UP 当前 key texel、按下/释放状态、目标值增减、重置动作和本地无 keyboard texture 时的自动演示模式。
- 建 2D SDF primitive 图层。点、圆、虚线圆、虚线段、多重圆环、轨道点、十字线和旋转装饰逐层开关，展示极简菜单图形如何由基础距离函数合成。
- 做交互游标映射。把状态值、角度 `value*pi*.5`、轨道位置、缓动延迟和最终菜单光点并排显示，比较硬跳、线性插值和阻尼追随的手感差异。
- 前端展示建议：提供 state-texel inspector、keyboard-event monitor、SDF-primitive layer stack、cursor-angle mapping view、demo-mode fallback、CC BY-NC-SA/GRIS reference badge 和“程序化菜单图形非通用菜单框架”提示。

### 既有其他信息

### 可复用技巧

- 复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。
- 交互状态不需要整张 buffer，单个像素即可保存菜单游标。
- `iTimeDelta` 平滑追随能让键盘输入更像 UI 动画，而不是硬跳。
- keyboard texture 的 key code 读取适合做 Shadertoy 内小型交互。

### 局限

- 许可为 CC BY-NC-SA 4.0，且视觉受 GRIS 菜单启发，复用需要谨慎。
- 当前交互只影响一个状态量，不是完整菜单系统。
- 本地预览如果不支持 keyboard texture，只能看到自动旋转的静态 UI。

### 二次复查记录

这篇的学习价值在于它把 shader 当成“程序化 UI 动画系统”，而不是风景或材质。Buffer A 只用一个像素保存菜单状态：一个通道是当前平滑值，一个通道是目标/输入值。左右键改变目标，上键清零，当前值用 `iTimeDelta` 缓慢追随目标。这个做法非常小，但它说明 Shadertoy 的反馈 buffer 不一定要存图像，也可以存 UI 状态、时间状态或交互状态。

Image pass 则是一套纯 2D SDF 图形语法。点、圆、虚线圆、虚线线段、多重圆环这些 primitive 被组合成 GRIS 风格的暂停菜单，再用不同角速度的旋转制造星盘般的节奏。核心交互点的角度直接来自 Buffer A，所以视觉上的“菜单游标”与键盘状态有明确连接。

它适合放在教学手册的“程序化界面与图形符号”小节中。读者可以从它学到三件事：第一，UI 图形也可以用距离场组合出来；第二，单像素反馈足够承载简单状态机；第三，平滑追随比直接跳变更接近真实菜单动效。它不是完整菜单框架，但作为 shader UI 原型非常清晰。

### 质量审计记录

审计结论：这是程序化游戏 UI 与 Shadertoy 键盘交互案例，源码标注 CC BY-NC-SA 4.0 且视觉参考 GRIS，需要在教学手册中保留授权和来源边界。它应放在 systems.shader-app-game-ui / 程序界面章节，而不是普通 2D 图案或游戏完整系统。

教学拆解应分成“状态”和“绘制”两层：Buffer A 用单像素 self-feedback 存储菜单状态，keyboard texture 读取左右/上键，`iTimeDelta` 平滑追随目标值；Image pass 用点、圆、虚线圆、虚线段、多重圆环等 2D SDF primitive 组合成星盘式菜单，并把 Buffer A 状态映射到游标角度。这个结构能很好说明 shader buffer 不只存颜色，也能存交互状态。

质量边界：它不是可直接复用的通用菜单框架，本地预览必须支持 keyboard texture 才能体验交互；视觉风格有明确参考来源，重写时应抽象为“圆环轨道式菜单语言”，避免复制原构图。
