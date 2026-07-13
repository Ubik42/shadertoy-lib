# iResolution, iMouse, iDate, etc

```yaml
id: llySRh
name: iResolution, iMouse, iDate, etc
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/llySRh
local_folder: assets/love-top-1000/000356-llySRh-iResolution_iMouse_iDate_etc
render_sample: artifacts/render-samples/llySRh-iResolution_iMouse_iDate_etc.png
deep_status: reviewed_visual_and_code_input_debug_hud
```

## 简介

一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。

## 视觉理解

截图是黑底白字的调试面板，显示 screen/text/sound/lod、鼠标、时间、日期、键盘值等。右上角还有 RGB 圆、色条、线段和噪声小块。它不是艺术场景，而是 Shadertoy 输入变量和绘图工具的可视化说明。

## 代码理解与教学拆解

### 当前代码阅读

这是教学/工具 shader。Image pass 用字体纹理打印数值，Buffer A 是拷贝示例，Cube A 是 cubemap 访问示例。`char`/`draw_char` 实现延迟字符绘制：先记录当前像素所在字符，再在末尾统一采样字体 atlas，避免每次打印都采样纹理。

`pInt` 和 `pFloat` 把整数/浮点拆成字符，宏 `C(...)` 用类似打字机的方式输出标签。键盘部分通过 keyboard texture 的三行读取 down/click/toggle 状态。`line`/`line0`、圆和 disc 示例展示抗锯齿线段/圆形绘制。`mainImage` 把 `iResolution`、`iChannelResolution`、`iTime`、`iFrame`、FPS、`iDate`、`iMouse` 和键值逐项打印出来。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试。难度 3，定位：参考样本。

学习说明：

一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。

学习要点：
- 这是 Shadertoy API 和调试 HUD 样本，核心价值在输入 uniform、channel metadata、字体打印和小型 UI 绘制。
- 延迟字符绘制先记录当前像素对应的字符，再统一采样字体 atlas，能减少调试文字的纹理采样次数。
- `pInt/pFloat` 把数值拆成字符，适合把 `iResolution/iTime/iFrame/iDate/iMouse` 等运行状态直接画到屏幕上。
- keyboard texture 的 down/click/toggle 三行语义可直接作为交互工具输入，而不是只看 `iMouse`。
- 抗锯齿线段、圆、disc 和颜色块示例可以作为 HUD、雷达、仪表盘和调试 overlay 的基础组件。

练习方向：
- 第一阶段实现最小字体打印。把字符采样、光标推进、换行、整数/浮点格式化拆成小函数，再输出 `iResolution/iTime/iFrame/FPS` 验证布局稳定。
- 第二阶段稳定数值排版。复刻 `pInt/pFloat` 时专门处理符号、小数位、补零和固定列宽，让 HUD 在帧率和鼠标坐标快速变化时不会左右抖动。
- 第三阶段读取 keyboard texture。把同一个键的 down、click、toggle 三行画成三种颜色，并用几帧截图标注持续按下、单帧点击、切换状态的时间差。
- 第四阶段加入输入与通道面板。显示 `iMouse`、`iDate`、`iChannelResolution`、`iChannelTime`、sample rate 和 video LOD，整理成“输入状态区”和“通道状态区”。
- 第五阶段复用 HUD 图形组件。用线段、圆形、矩形和抗锯齿 SDF 做仪表盘、色条和小图标，把数据采集、文本排版、图形绘制三层分开。
- 第六阶段做媒体输入测试。给 video、music、keyboard、cubemap 分别准备状态截图，说明它们作为教学对象，而不是艺术场景资源。
- 第七阶段写工具定位。把它作为 Shadertoy API / 调试 HUD / shader 内文字工具，不按普通视觉 shader 学习。
- 做输入状态矩阵：鼠标未按、按下、拖动；键盘 down/click/toggle；video 播放/暂停；music 有无数据四类状态分别截图。这个条目只有在状态变化中才完整。
- 建立字符绘制性能对照：每次打印都采样字体 atlas、延迟字符绘制、只打印数字三种方式比较采样次数和布局限制。延迟绘制是它最值得复用的工具技巧。
- 增加固定列宽排版测试：不同位数的 FPS、时间、日期、鼠标坐标快速变化时，检查文本是否抖动或覆盖。调试 HUD 的可读性来自稳定排版。
- 把 Buffer A 和 Cube A 也纳入教学图：分别显示 texelFetch 拷贝和 cubemap face 访问。它不是单 Image 面板，而是 Shadertoy 多输入/多 pass API 样例。
- 前端学习页建议作为“API 工具箱”入口，提供源码跳转到字体打印、keyboard texture、channel metadata 和 AA 图形组件，而不是按艺术缩略图浏览。

### 学习拆解与前端展示补充

- 学习入口应是“Shadertoy API 工具箱”。这篇不是艺术场景，而是把 uniform、channel metadata、keyboard texture、字体打印、AA 线段/圆形和多 pass/cubemap 示例集中可视化。
- 前端应提供输入状态矩阵：mouse 未按/按下/拖动，keyboard down/click/toggle，video 播放时间，music texture，cubemap face，Buffer A 拷贝。静态截图之外要能模拟状态变化。
- 调试图建议包括字体 atlas、延迟字符绘制命中字符、固定列宽数字、`pInt/pFloat` 输出、iResolution/iTime/iFrame/iDate/iMouse、iChannelResolution、iChannelTime 和 AA 图形组件。
- 可交互参数建议包括脚本化鼠标/键盘输入、暂停/推进时间、切换 video/music/cubemap 状态、字体缩放、列宽和是否显示采样次数。它应作为其它 shader 调试 HUD 的模板入口。
- 前端展示建议：详情页做“API 仪表盘”而不是普通作品页，按字体打印、keyboard texture、channel metadata、2D HUD primitives、Buffer/Cube 示例五个卡片跳转源码和运行状态。

## 其他信息

### 可复用技巧

- 延迟字符绘制能减少字体纹理采样次数，适合 shader 内调试文字。
- 键盘 texture 的 down/click/toggle 三种行语义可以直接做交互工具。
- 抗锯齿线段/圆的距离函数适合构建 HUD、雷达、仪表盘等 2D UI。

### 局限

- 这是工具型 shader，不应按视觉风格或风景画面分类。
- 布局是手写坐标，换分辨率或字体时需要重新调。
- 教学价值高，但对“根据描述生成艺术 shader”的训练样本价值主要在 API/调试技能。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、video/music/keyboard/cubemap 多输入、Buffer/Cube 示例和交互 API 教学价值；需要把它标为工具面板而不是艺术 shader。
- Pass / 状态结构：Image 是主教学面板，ch0 字体 atlas，ch1 video，ch2 music，ch3 keyboard；`draw_char` 延迟字符绘制，`pInt/pFloat` 打印数值，`keyDown/keyClick/keyToggle` 读取 keyboard 三行状态，面板展示 `iResolution`、`iChannelResolution`、`iTime`、`iFrame`、FPS、`iDate`、`iMouse`、`iSampleRate`、video LOD 和 channel time。Buffer A 是 texture/texelFetch 拷贝示例，Cube A 是 cubemap 访问示例。
- 资源判断：没有模型资源；video、music、keyboard、texture、cubemap 都是 API 教学输入。当前查看器能显示静态面板，但完整价值在动态输入状态和媒体尺寸/时间读数。
- 预览边界：默认截图不能覆盖键盘按下/点击/切换、媒体加载状态、video LOD、music texture 和 cubemap 示例。
- 调试建议：为预览器增加 scripted key/mouse 和媒体时间推进，导出输入矩阵截图；知识库拆“shader 内文本打印”“Shadertoy keyboard texture 语义”“channel metadata/debug HUD”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应归为 Shadertoy API / 调试 HUD / shader 内文字工具，而不是艺术场景。缩略图和本地预览都正确显示黑底白字面板、RGB 圆、色条、线段和噪声块；静帧能说明布局，但不能覆盖交互输入状态变化。
- 技术定位：Image pass 用 `char()` / `draw_char()` 做延迟字体绘制，`pInt()` / `pFloat()` 打印数值，宏 `C()` 组织标签；`keyDown` / `keyClick` / `keyToggle` 读取 keyboard texture 三行语义；面板展示 `iResolution`、`iChannelResolution`、`iTime`、`iFrame`、FPS、`iDate`、`iMouse`、`iSampleRate`、video LOD 和 channel time。
- Pass / 输入判断：Image ch0 是字体 texture，ch1 是 video，ch2 是 music，ch3 是 keyboard；Buffer A 是 `texelFetch` 拷贝示例，Cube A 是 cubemap 访问示例。它没有模型资源，也不是依赖外部媒体完成画面的案例，媒体输入本身就是教学对象。
- 学习拆解建议：把它拆成三组小例子学习：shader 内数字/文本打印，keyboard texture 的 down/click/toggle 状态读取，channel metadata 与 texture/cubemap/video/music 的尺寸和时间调试。前端预览可补 scripted mouse/key 和媒体时间推进截图，作为输入系统章节素材。
