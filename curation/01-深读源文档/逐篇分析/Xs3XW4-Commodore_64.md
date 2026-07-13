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

### 当前代码阅读

这是 Buffer A + Image 的键盘交互模拟器。Buffer A 是核心状态机和字符显存。每个屏幕字符 texel 存 `vec4(char, fg, bg, extra)`；第 0 行 40 以后的位置存 `CURSOR` 和 `STATE` 等元数据。`init_screen()` 初始化 C64 标题和 RAM 文本；`putc()`、`NL()`、`copy()`、`memcpy()` 管理字符写入、换行、滚动和复制。

解析器支持极简 BASIC：`parse()` 识别 `LIST`、`RUN`、`GOTO`、`PRINT`、行号存储、空行删除和语法错误。`STATE_LISTING` 逐行输出存储程序；`STATE_RUNNING` 逐行执行并支持 ESC break；普通 ready 状态读取 keyboard texture，把按键转为 C64 字符，Enter 后解析当前行，Backspace 做行内删除。Buffer A 还处理光标闪烁和滚动。

Image pass 是显示层。`font2()` 把 0..126 字符的 8x8 bitmap 写成十六进制字模，`font()` 支持反色字符，`colors()` 给出 C64 palette。`mainImage()` 把屏幕映射成 40x20 字符网格，再按当前像素所在的 8x8 字模位选择前景/背景色。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |

### 教学拆解建议

- 在前端说明可输入 `10 PRINT "HELLO WORLD!"`、`20 GOTO 10`、`LIST`、`RUN`。
- 验证本地 keyboard texture 对 Enter、Backspace、Shift、Esc 的兼容性。
- 与 shader 游戏/解释器类条目归到“buffer as VM/state machine”学习主题。

### 学习拆解与改写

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
