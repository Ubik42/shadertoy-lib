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
draft_source: curation/generated/shaders/Xs3XW4-Commodore_64.md
```

## 视觉判断

画面是 Commodore 64 BASIC 蓝底启动屏：顶部显示 `COMMODORE 64 BASIC V2`、RAM 信息和 `READY.`，有闪烁光标。它不是单纯 CRT 滤镜，而是在 shader buffer 中实现了一个简化的字符屏幕和 BASIC 交互。

原始标签包括：basic, interactive, c64, commodore, 8bit。原始描述给出 `10 PRINT "HELLO WORLD!" / 20 GOTO 10 / LIST / RUN`。

## 代码理解

这是 Buffer A + Image 的键盘交互模拟器。Buffer A 是核心状态机和字符显存。每个屏幕字符 texel 存 `vec4(char, fg, bg, extra)`；第 0 行 40 以后的位置存 `CURSOR` 和 `STATE` 等元数据。`init_screen()` 初始化 C64 标题和 RAM 文本；`putc()`、`NL()`、`copy()`、`memcpy()` 管理字符写入、换行、滚动和复制。

解析器支持极简 BASIC：`parse()` 识别 `LIST`、`RUN`、`GOTO`、`PRINT`、行号存储、空行删除和语法错误。`STATE_LISTING` 逐行输出存储程序；`STATE_RUNNING` 逐行执行并支持 ESC break；普通 ready 状态读取 keyboard texture，把按键转为 C64 字符，Enter 后解析当前行，Backspace 做行内删除。Buffer A 还处理光标闪烁和滚动。

Image pass 是显示层。`font2()` 把 0..126 字符的 8x8 bitmap 写成十六进制字模，`font()` 支持反色字符，`colors()` 给出 C64 palette。`mainImage()` 把屏幕映射成 40x20 字符网格，再按当前像素所在的 8x8 字模位选择前景/背景色。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |

## 重写简介

一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。

## 可复用技巧

- shader buffer 可以当字符显存和状态内存使用，不只是图像历史。
- 小型解释器可拆成显存、输入、解析、状态机和渲染 pass。
- 将 8x8 字模硬编码为 bitfield，可不依赖字体纹理。
- 用同一 buffer 存屏幕区和 metadata 区，是 Shadertoy 小系统常见模式。

## 局限

- BASIC 解析非常有限，只覆盖 LIST/RUN/GOTO/PRINT/行号等少量命令。
- 强依赖 keyboard texture，本地预览需要键盘输入支持。
- 没有真实 C64 CPU/内存/硬件模拟，重点是交互终端和怀旧视觉。

## 后续复查重点

- 在前端说明可输入 `10 PRINT "HELLO WORLD!"`、`20 GOTO 10`、`LIST`、`RUN`。
- 验证本地 keyboard texture 对 Enter、Backspace、Shift、Esc 的兼容性。
- 与 shader 游戏/解释器类条目归到“buffer as VM/state machine”学习主题。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xs3XW4-Commodore_64.md`
- Local folder: `assets/love-top-1000/000134-Xs3XW4-Commodore_64`
- Thumbnail: `assets/love-top-1000/000134-Xs3XW4-Commodore_64/thumbnail.jpg`
