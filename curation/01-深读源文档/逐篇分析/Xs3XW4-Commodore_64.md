# Commodore 64

```yaml
id: Xs3XW4
name: Commodore 64
author: hubbe
source_url: https://www.shadertoy.com/view/Xs3XW4
local_folder: assets/love-top-1000/000134-Xs3XW4-Commodore_64
thumbnail: assets/love-top-1000/000134-Xs3XW4-Commodore_64/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_c64_basic_keyboard
```

## 简介

一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。

## 视觉理解

画面是 Commodore 64 BASIC 蓝底启动屏：顶部显示 `COMMODORE 64 BASIC V2`、RAM 信息和 `READY.`，有闪烁光标。它不是单纯 CRT 滤镜，而是在 shader buffer 中实现了一个简化的字符屏幕和 BASIC 交互。

原始标签包括：basic, interactive, c64, commodore, 8bit。原始描述给出 `10 PRINT "HELLO WORLD!" / 20 GOTO 10 / LIST / RUN`。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期

输入
    当前纹素：二维整数位置，Buffer A 纹理空间
    帧号：标量，当前帧编号
    上一帧 Buffer A：状态纹理，保存字符屏、解释器状态和 BASIC 程序
    键盘纹理：采样器，第 0/1 行提供持续按下与点击边沿
输出
    当前帧 Buffer A：RGBA 状态纹理
    最终颜色：RGBA，C64 调色板显示色
核心数据
    字符屏：当前/上一帧状态，40x20 纹素，每纹素保存字符码、前景色和背景色
    解释器状态：当前/上一帧状态，(40,0) 保存光标，(41,0) 保存状态与待执行行号
    BASIC 程序区：当前/上一帧状态，第 LINE_ZERO+行号 行保存一条最多 40 字符的程序
    待复制区间：瞬时记录，包含源线性地址、目标地址和长度，由目标片元提交
    解释器模式：标识，READY、PRINT_READY、LISTING、RUNNING、BREAK 等

Pass 依赖
    Buffer A 读取上一帧 A 与键盘 -> 当前帧字符屏、解释器和程序状态
    Image 读取当前帧 A -> 最终 C64 字符画面

顶层流程
    Buffer A:
        如果帧号 < 3：
            [1] 初始化光标、解释器状态与 20 行启动屏
        否则从上一帧 A 恢复当前纹素、光标和解释器状态
        如果模式=LISTING：在最多 50 个后续行号中找首个非空程序行，登记复制并推进；找不到则转 READY
        否则如果模式=RUNNING：
            Esc 按下则转 BREAK
            否则在最多 50 个后续行号中找首个非空程序行
            [2] 找到后跳过最多 3 位行号并解析一条语句；找不到则转 READY
        否则如果模式要求打印 BREAK/READY：登记消息复制并推进模式
        否则：
            [3] 扫描 64 个字符键与 Shift 映射，处理 Enter 和 Backspace
            [4] Enter 时解析当前 40 字符输入行；PRINT 在后续最多 33 字符中寻找首个引号并登记字符串复制
        [5] 当前纹素 = f按地址提交字符滚屏状态与登记复制(当前纹素, 上一帧 A)
        写回字符屏、解释器状态或程序区，得到当前帧 Buffer A

    Image:
        字符格与位图位置 = f把像素映射到40x20字符格和8x8格内位图(当前像素, 屏幕尺寸)
        [6] 字形位 = f从内置字符表读取位并按字符码反相(字符码, 位图位置)
        最终颜色 = f从16色C64调色板选择前景或背景(字形位, 前景色号, 背景色号)

关键子过程
    函数 f解析一条BASIC输入(输入位置: 线性字符地址, 当前模式: 标识) -> 新模式与待复制区间:
        识别 LIST、RUN、GOTO、PRINT 或带最多 3 位行号的程序录入
        PRINT 在后续最多 33 字符中找首个引号并登记字符串复制；未知命令登记 ?SYNTAX ERROR
```

### 逻辑梳理

一句话心智模型：把一张反馈纹理同时当作字符屏、解释器寄存器和 BASIC 程序内存，每帧只处理一次输入或一条程序行，再由 Image 把字符码解成 C64 像素。

1. **建立纹理内存布局。** Buffer A 同时拿到自身上一帧和键盘，40x20 区域保存可见字符，两个固定纹素保存光标与解释器模式，程序行按 `LINE_ZERO+行号` 寻址。本步产出明确的状态表协议，后续输入、解析和渲染都只通过地址读写；纹理分辨率必须足以容纳程序区。
2. **初始化启动屏与解释器。** 前三帧尚无可靠历史，源码写入 C64 标题、RAM 信息、光标和 PRINT_READY 状态。产出的完整初始状态成为第四帧以后的反馈基础；分帧初始化避免把未定义历史当作字符或程序。
3. **把键盘事件写成命令行。** READY 路径从键盘纹理扫描 64 个字符键并处理 Shift、Enter、Backspace，生成字符写入、光标推进或当前行解析请求。产出的输入行交给解析器；固定扫描成本与字符数量无关，按键边沿决定单次输入稳定性。
4. **解析最小 BASIC 子集。** 当前 40 字符行已就绪，解析器识别 LIST、RUN、GOTO、PRINT 和带行号的程序录入，并把结果变成新模式或一次待复制区间。下一帧根据模式继续列出或运行；最多 3 位行号、3 个前导空格和 33 字符引号搜索限制了语法能力，也让成本有上界。
5. **跨帧执行 LIST 与 RUN。** 解释器状态已保存，LIST/RUN 每帧最多向后搜索 50 行，并只列出或执行找到的第一条非空程序行。它产出下一行号和新模式供后续帧续跑；找不到行、Esc 或语句改状态即停止，因此长程序以多帧渐进执行而不会单帧卡死。
6. **由目标片元完成复制并显示字符。** 解析或滚屏只登记源、目标和长度，最后每个目标片元判断自己的线性地址并从上一帧取对应字符，得到当前 A。Image 随后把字符码映射到内置 8x8 位图，从 16 色表选前景或背景；字符码加 128 会反相，所以光标闪烁无需外部字体纹理。

### 关键算法

**1. 同纹理承载屏幕、状态和程序内存。** [固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md) 与 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 在本例中扩展为稀疏地址空间：可见屏幕、两枚状态纹素和按行号寻址的程序区共享 Buffer A。`MAX_LINES=200` 虽被声明，但录入路径没有用它做边界检查；真正可用范围还受 Buffer 尺寸约束。

**2. 每帧一语句的 BASIC 状态机。** `STATE_LISTING/STATE_RUNNING/STATE_BREAK/STATE_PRINT_READY` 决定下一帧动作。LIST/RUN 的 50 次固定搜索遇到首个非空行就 `break`，因此一帧至多推进一行；无匹配则回到 READY。RUN 遇 Esc 先转 BREAK，下一帧再格式化消息，属于明确的反馈生命周期。

**3. 键盘纹理到字符码。** Buffer A 从键盘纹理读取按住态：64 次循环覆盖 ASCII 区间映射，Shift 改变字母/符号区；Enter 与 Backspace用独立键位检测。光标坐标保存在反馈纹素，行宽超过 40 或换行到第 20 行时增加 `scroll`，并把可见窗口向上取样一行。

**4. 极小命令解析器。** `parse` 只比较开头 3到4个字符，不做完整 token 化；数字解析最多 3 位。`PRINT` 从 `pos+7` 起扫描 33 次找引号并复制引号前内容。源码的 GOTO 分支条件写成 `c1==7 && c2==15 && c3==20 && c2==15`，最后重复检查 `c2` 而没有检查 `c4`，因此教学时应按实际的三字符 `GOT` 前缀行为理解。

**5. 延迟区间复制。** `memcpy(dst,src,len)` 只设置三个全局变量；`copy(pos,tmp)` 根据 `pos-copy_to` 判断当前片元是否命中，并从 A 反馈读取源地址。消息使用负源地址分支现场生成。一次 invocation 只保留最后登记的一次复制操作，这是它能用 SIMD 片元执行模拟内存搬运的边界。

**6. 内置字模与调色板。** `font2` 用一串 `mix/step` 选择 0..127 的 8×8 字模，`font` 对 128..255 返回按位反相效果。Image 将每个字符格拆成 8×8，选定字模行并测试对应 bit，最后用 Buffer A 的 `y/z` 分量索引 16 色 C64 调色板；没有外部纹理采样或迭代停止问题。

### 难点效果怎样形成

- **终端“活着”的原因：** 屏幕字符、光标与解释器状态都在反馈纹理中延续，READY、RUN、BREAK 不是预录动画，而是每帧执行一步的状态机。
- **程序即纹理行：** BASIC 行号直接映射到 `LINE_ZERO+行号`，LIST/RUN 通过纹理地址搜索代码；字符屏与程序存储共用同一复制原语。
- **C64 观感：** 40×20 布局、8×8 字模、字符高位反相和固定 16 色表共同形成机器特征，Image 本身只是确定性位图解码。
- **删层验证：** 将 Buffer A 的自反馈替换为零后，启动帧结束即丢失屏幕、程序和状态，无法形成 READY 交互；保留反馈但删除字符码 `+128` 的反相分支，BASIC 仍能输入运行，闪烁块光标会失去可见反相效果。

## 其他信息

### 可复用技巧

- shader buffer 可以当字符显存和状态内存使用，不只是图像历史。
- 小型解释器可拆成显存、输入、解析、状态机和渲染 pass。
- 将 8x8 字模硬编码为 bitfield，可不依赖字体纹理。
- 用同一 buffer 存屏幕区和 metadata 区，是 Shadertoy 小系统常见模式。

### 局限

- BASIC 解析非常有限，只覆盖 LIST/RUN/GOTO/PRINT/行号等少量命令。
- 强依赖 keyboard texture，本地预览需要键盘输入支持。
- 没有真实 C64 CPU/内存/硬件模拟，重点是交互终端和怀旧视觉。

### 二次复查记录

这个 shader 应该作为“buffer as terminal/VM state”的教学案例，而不是只按复古像素风分类。Buffer A 的 40x20 字符区是真正的显存，每个 texel 用 `vec4(char, fg, bg, extra)` 保存字符码和颜色；第 0 行 40 以后的位置则保存 `CURSOR`、`STATE` 等元数据。它把屏幕、光标、程序行、解释器状态都放进同一个反馈 buffer。

状态机很小但结构完整：`STATE_READY` 处理键盘输入，`STATE_PRINT_READY` 输出提示符，`STATE_LISTING` 按行列出程序，`STATE_RUNNING` 逐行执行，`STATE_BREAK` 处理 ESC 中断。`parse()` 直接从字符屏幕读取当前行，识别 `LIST/RUN/GOTO/PRINT` 和行号存储；程序行被复制到 `LINE_ZERO + line` 起始的屏幕外存储区。它不是模拟 C64 CPU，而是在 fragment shader 里写了一个面向字符 buffer 的小解释器。

Image pass 是纯显示层：硬编码 8x8 字模，按 40x20 网格把字符 texel 映射到屏幕像素，再用 C64 palette 选择前景/背景。这个分层非常适合教学：Buffer A 负责状态与输入，Image 负责字体和颜色。它也说明 shader UI/终端类项目的难点不在画字，而在如何把输入、编辑、滚动、持久状态和渲染解耦。

迁移时可以保留“字符显存 + metadata 行 + 状态机 + bitmap font”的结构，用来做 shader 内控制台、代码编辑器、调试 overlay、文本冒险或小型脚本终端。真正要扩展语言能力时，应先重构 token 化和程序存储，不要继续在 `parse()` 里追加大量字符串判断。

### 质量审计记录

审计结论：这是 feedback buffer 作为字符显存、metadata 内存和极简 BASIC 状态机的交互系统案例，源码没有明确统一许可证。它应放在 systems.shader-app-game-ui / buffer as VM state 节点，而不是单纯复古 CRT 视觉。

教学拆解应按职责分层：Buffer A 的 40x20 字符区保存 `char/fg/bg/extra`，屏幕外区域保存 `CURSOR/STATE` 和程序行；状态机处理 ready、listing、running、break，`parse` 支持少量 BASIC 命令和行号存储；Image pass 只负责 8x8 bitmap 字模、反色字符和 C64 palette 渲染。键盘 texture 是输入通道，self-feedback buffer 是持久内存。

质量边界：它不是真实 C64 CPU/硬件模拟，BASIC 语法极简，强依赖 keyboard texture。手册中应把“字符显存 + metadata 行 + 状态机 + bitmap font”作为可迁移结构，适用于 shader 控制台、文本冒险和调试终端。

### 原教学材料（迁移保留）

#### 当前代码阅读

这是 Buffer A + Image 的键盘交互模拟器。Buffer A 是核心状态机和字符显存。每个屏幕字符 texel 存 `vec4(char, fg, bg, extra)`；第 0 行 40 以后的位置存 `CURSOR` 和 `STATE` 等元数据。`init_screen()` 初始化 C64 标题和 RAM 文本；`putc()`、`NL()`、`copy()`、`memcpy()` 管理字符写入、换行、滚动和复制。

解析器支持极简 BASIC：`parse()` 识别 `LIST`、`RUN`、`GOTO`、`PRINT`、行号存储、空行删除和语法错误。`STATE_LISTING` 逐行输出存储程序；`STATE_RUNNING` 逐行执行并支持 ESC break；普通 ready 状态读取 keyboard texture，把按键转为 C64 字符，Enter 后解析当前行，Backspace 做行内删除。Buffer A 还处理光标闪烁和滚动。

Image pass 是显示层。`font2()` 把 0..126 字符的 8x8 bitmap 写成十六进制字模，`font()` 支持反色字符，`colors()` 给出 C64 palette。`mainImage()` 把屏幕映射成 40x20 字符网格，再按当前像素所在的 8x8 字模位选择前景/背景色。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |

#### 教学拆解建议

- 在前端说明可输入 `10 PRINT "HELLO WORLD!"`、`20 GOTO 10`、`LIST`、`RUN`。
- 验证本地 keyboard texture 对 Enter、Backspace、Shift、Esc 的兼容性。
- 与 shader 游戏/解释器类条目归到“buffer as VM/state machine”学习主题。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、读 ShaderToy 工程、拆函数与调试。难度 5，定位：参考样本。

学习说明：

一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。

学习要点：
- shader buffer 可以当字符显存和状态内存使用，不只是图像历史。
- 小型解释器可拆成显存、输入、解析、状态机和渲染 pass。
- 将 8x8 字模硬编码为 bitfield，可不依赖字体纹理。
- 用同一 buffer 存屏幕区和 metadata 区，是 Shadertoy 小系统常见模式。
- Buffer A 的 40x20 字符区保存 `char/fg/bg/extra`，屏幕外区域保存光标、状态和程序行，是一个小型 VM 内存布局。
- Image pass 只负责字模和 C64 palette，输入编辑、滚动、LIST/RUN 都在状态层完成。

练习方向：
- 第一阶段定义 shader 内存布局。实现 40x20 字符显存，每个 texel 保存字符码、前景色、背景色和 extra，并把屏幕外 metadata 区域用调试色显示出来。
- 第二阶段写基础终端操作。实现 `putc`、换行、滚动、清屏和光标闪烁，用固定字符串回放测试滚屏、边界换行、颜色写入和光标位置更新。
- 第三阶段接 keyboard texture。先只支持普通字符、Enter、Backspace、Esc，再记录本地 viewer 对 Shift、重复按键、焦点状态和 key release 的兼容性。
- 第四阶段区分显示和程序内存。把屏幕显示区、当前输入行、程序行存储区和解释器状态区分开，用调试页显示每个区域的 texel 范围。
- 第五阶段实现极简 BASIC。支持 `PRINT`、行号存储、`LIST`、`RUN`、`BREAK` 或错误提示，观察解析状态如何跨帧保存在 Buffer A 中。
- 第六阶段做 Image pass 字符渲染。用硬编码 8x8 字模和 C64 palette 渲染字符、反色光标和背景，保持显示层只读显存，不参与输入编辑或 BASIC 解析。
- 第七阶段测试状态机。切换 ready、listing、running、break、error 等状态，截图说明输入事件、程序内存和输出显存如何互相影响。
- 第八阶段写系统定位。把它归为 shader buffer VM/state machine，不是真实 C64 CPU 或硬件模拟；可迁移价值是字符显存、metadata 区、键盘输入、解释器状态和 bitmap font。
