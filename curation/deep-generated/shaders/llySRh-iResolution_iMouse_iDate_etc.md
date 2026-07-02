# iResolution, iMouse, iDate, etc

```yaml
id: llySRh
name: iResolution, iMouse, iDate, etc
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/llySRh
local_folder: assets/love-top-1000/000356-llySRh-iResolution_iMouse_iDate_etc
render_sample: artifacts/render-samples/llySRh-iResolution_iMouse_iDate_etc.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底白字的调试面板，显示 screen/text/sound/lod、鼠标、时间、日期、键盘值等。右上角还有 RGB 圆、色条、线段和噪声小块。它不是艺术场景，而是 Shadertoy 输入变量和绘图工具的可视化说明。

## 代码理解

这是教学/工具 shader。Image pass 用字体纹理打印数值，Buffer A 是拷贝示例，Cube A 是 cubemap 访问示例。`char`/`draw_char` 实现延迟字符绘制：先记录当前像素所在字符，再在末尾统一采样字体 atlas，避免每次打印都采样纹理。

`pInt` 和 `pFloat` 把整数/浮点拆成字符，宏 `C(...)` 用类似打字机的方式输出标签。键盘部分通过 keyboard texture 的三行读取 down/click/toggle 状态。`line`/`line0`、圆和 disc 示例展示抗锯齿线段/圆形绘制。`mainImage` 把 `iResolution`、`iChannelResolution`、`iTime`、`iFrame`、FPS、`iDate`、`iMouse` 和键值逐项打印出来。

## 重写简介

一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。

## 可复用技巧

- 延迟字符绘制能减少字体纹理采样次数，适合 shader 内调试文字。
- 键盘 texture 的 down/click/toggle 三种行语义可以直接做交互工具。
- 抗锯齿线段/圆的距离函数适合构建 HUD、雷达、仪表盘等 2D UI。

## 局限

- 这是工具型 shader，不应按视觉风格或风景画面分类。
- 布局是手写坐标，换分辨率或字体时需要重新调。
- 教学价值高，但对“根据描述生成艺术 shader”的训练样本价值主要在 API/调试技能。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、video/music/keyboard/cubemap 多输入、Buffer/Cube 示例和交互 API 教学价值；需要把它标为工具面板而不是艺术 shader。
- Pass / 状态结构：Image 是主教学面板，ch0 字体 atlas，ch1 video，ch2 music，ch3 keyboard；`draw_char` 延迟字符绘制，`pInt/pFloat` 打印数值，`keyDown/keyClick/keyToggle` 读取 keyboard 三行状态，面板展示 `iResolution`、`iChannelResolution`、`iTime`、`iFrame`、FPS、`iDate`、`iMouse`、`iSampleRate`、video LOD 和 channel time。Buffer A 是 texture/texelFetch 拷贝示例，Cube A 是 cubemap 访问示例。
- 资源判断：没有模型资源；video、music、keyboard、texture、cubemap 都是 API 教学输入。当前查看器能显示静态面板，但完整价值在动态输入状态和媒体尺寸/时间读数。
- 当前预览问题：默认截图不能覆盖键盘按下/点击/切换、媒体加载状态、video LOD、music texture 和 cubemap 示例。
- 后续排查动作：为预览器增加 scripted key/mouse 和媒体时间推进，导出输入矩阵截图；知识库拆“shader 内文本打印”“Shadertoy keyboard texture 语义”“channel metadata/debug HUD”三个条目。
