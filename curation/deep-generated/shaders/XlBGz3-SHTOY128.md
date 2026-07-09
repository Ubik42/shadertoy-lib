# SHTOY128

```yaml
id: XlBGz3
name: SHTOY128
author: and
source_url: https://www.shadertoy.com/view/XlBGz3
local_folder: assets/love-top-1000/000153-XlBGz3-SHTOY128
render_sample: artifacts/render-samples/XlBGz3-SHTOY128.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是 ZX Spectrum 风格 loading intro。中央有彩色块状文字、底部有蓝绿网格波形和大号 `YEE` 字样，整体带 CRT 扫描、发光和旧显示器色彩。

## 代码理解

Image pass 是完整的 256x192 ZX Spectrum 屏幕模拟。顶部大量 `fnt*` 常量存系统字体位图，`ch*` 常量压缩滚动文字。`fetchChrBitmap`、`fetchRunningChar` 和 `fetchBit` 负责从浮点常量里解码字符，再按 8x8 像素格画到 Spectrum 坐标系。

主函数按时间切阶段：开头做 memory check，1 到 59 秒显示 loader，59.3 秒后切到 editor。loader 阶段分别画 `ANDSOFT`、`PRESENTS`、`SHADERTOY`、`128K`、地区/loader 文本和滚动消息；中间还用噪声生成蓝色装载波形。editor 阶段切成类似 BASIC 编辑器的界面和彩虹条。

颜色使用 Spectrum 的 16 色属性模型：`getColor` 根据 ink/paper index 返回暗/亮颜色。后处理部分再加 CRT 子像素 mask、轻微波动、暗角和 gamma，使像素文字不像裸色块。

Sound pass 是 AY-3-8910/AY-3-8912/YM2149 芯片模拟。三个通道分别用 pattern/subpattern 宏写音符序列，`ornament` 做琶音/装饰音，`synthAY` 做带 bandlimit 的方波/噪声混合，最后按左右声道权重混出 chiptune。

## 重写简介

一个音画同步的 ZX Spectrum loader 模拟器。Image pass 用压缩字体和字符流重建装载画面、滚动文字、编辑器和 CRT 后处理；Sound pass 用三通道 AY 芯片模型合成复古音乐。

## 可复用技巧

- 字体和短文本可以压成浮点常量，再在 shader 中位解码，适合无纹理文本。
- 把 demo 明确拆成时间阶段，可以用一个 pass 复刻完整启动/装载流程。
- 低分辨率坐标系先渲染，再做 CRT mask 和暗角，比直接高清绘制更像旧设备。
- Sound pass 里的 pattern 宏适合表达 tracker 风格的短音乐结构。

## 局限

- 大量画面内容由常量表驱动，修改文字或字体需要重新编码。
- 静态截图只能看到某个时间点，无法体现完整 loader/editor 流程和音频。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

## 二次复查记录

`SHTOY128` 应放在“复古硬件模拟/音画同步 demo”的学习单元里。它的价值不是某个单独画面效果，而是完整复刻了 ZX Spectrum 风格的显示模型和 AY 声音模型。Image pass 先在 256x192 的低分辨率逻辑屏幕里工作，再映射到实际分辨率并加 CRT mask、暗角和 gamma；Sound pass 则独立实现三通道 chiptune 合成。教学时应强调它是“模拟一套设备约束”，不是普通 UI 字体渲染。

视觉部分最值得拆的是文本数据的编码方式。系统字体被塞进 `fnt*` 常量，滚动文字被塞进 `ch*` 常量，再通过 `fetchChrBitmap`、`fetchRunningChar`、`fetchBit` 解码成 8x8 字符。它展示了无纹理文本的一种极端做法：用浮点常量存 bitfield，在 shader 内部恢复像素。配合 Spectrum 的 ink/paper 颜色属性，画面才有老机器的块状、跳色和低分辨率感。

声音部分是这篇区别于普通视觉 shader 的重点。`sound.glsl` 里用 pattern/subpattern 描述音符序列，`ornament` 做装饰音，`synthAY` 合成带噪声的方波通道，最后混合 A/B/C 三路。前端或教学手册如果只显示静态截图，会严重低估这个 shader 的内容；它应该被标记为“需要音频播放和时间轴观察”的案例。

## 后续复查重点

- 在手册里补“低分辨率逻辑屏幕 -> CRT 后处理”的流程图。
- 为前端增加声音通道提示，让 `sound.glsl` 不被当成附属文件隐藏。
- 后续和其他 `music/sound` shader 一起总结 Shadertoy 音频 pass 的学习路径。

## 质量审计记录

审计结论：这是复古硬件模拟与音画同步 demo，源码标注 CC BY-NC-SA 3.0。它应作为“设备约束驱动的 shader 工程”案例，而不是普通文本绘制或 CRT 滤镜样本。

教学拆解应分成两条线：Image pass 复刻 256x192 逻辑屏幕、字体/文本 bitfield 解码、Spectrum 颜色属性和 CRT 后处理；Sound pass 复刻 AY 三通道芯片、pattern/subpattern、ornament 和噪声方波混合。两条线再由时间阶段组织成 loader/editor 流程。

质量边界：大量内容由常量表驱动，修改成本高；静态截图无法表达音乐、滚动文本和时间阶段。手册与前端都应把它标记为需要音频和时间轴观察的案例。
