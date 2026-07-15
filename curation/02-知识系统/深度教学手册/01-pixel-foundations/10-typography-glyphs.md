# 1.10 字形寻址、位图数据与 Shader 排版

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。

## 学习定位

### 要掌握的概念

- 字形寻址、位图数据与 Shader 排版
- 理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。

### 练习目标

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #75 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_courseware_cc_by_nc_sa） | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加… | [doc](../../../01-深读源文档/逐篇分析/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| #344 SDF Texture Font / 高价值的 SDF 字体参考 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0） | 一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学… | [doc](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md) |
| #386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We... | 已深读，已有二次复查记录（reviewed_visual_and_code_quake_shader_engine_deep） | 一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态… | [doc](../../../01-深读源文档/逐篇分析/lsKfWd-Quake_Introduction.md) |
| #913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo... | 已深读，已有二次复查记录（reviewed_visual_and_code_c64_basic_keyboard） | 一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。 | [doc](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md) |
| #370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板 | 已深读，已有二次复查记录（reviewed_visual_and_code_input_debug_hud） | 一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。 | [doc](../../../01-深读源文档/逐篇分析/llySRh-iResolution_iMouse_iDate_etc.md) |
| #613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_bitpacked_font_8x12_deep） | 一个无纹理 8x12 位图字体 shader。它把每个 8x12 字符的 96 个像素位拆成四个 24-bit 整数，存入 vec4 常量；渲染时通过 extract_bit 从对应 chunk 取出字符像素，再用 char、print_… | [doc](../../../01-深读源文档/逐篇分析/Mt2GWD-96-bit_8x12_Font.md) |
| #252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架 | 已深读，建议二次审计（reviewed_visual_and_code_macro_text_framework_deep） | 一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 _A _b _0 _EXC 等宏，再用 makeStr 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image… | [doc](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md) |
| #418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | 已深读，建议二次审计（reviewed_visual_and_code_matrix_video_overlay） | Matrix Rain Shader 是一个视频驱动的绿色数字雨叠加效果。它用哈希生成伪字符块，按列滚动两层雨幕，再用输入视频亮度调制数字雨强度，让人物剪影隐藏在代码雨后。适合作为“Matrix 数字雨”“视频亮度遮罩”“程序字符方块”的… | [doc](../../../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md) |

### 横向比较顺序

- 交互状态、GUI 与 Shader 应用：13 个。先读 #302 Digital Rain / 最小 Matrix 数字雨 shader、#432 font morph / SDF 字体 morph 小品、#400 Ascii Art / 经典 bitmap-to-ASCII shader，比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。
- SDF 表面查询与光线步进：3 个。先读 #344 SDF Texture Font / 高价值的 SDF 字体参考、#135 TextCandy / 文字特效 shader、#949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 2D SDF、曲线与覆盖率：3 个。先读 #611 runes / 程序符文生成 shader、#863 Pangram / 无纹理的程序线段字体 shader、#132 Numbers / 无贴图数字打印和调试图表 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 反馈纹理与状态生命周期：1 个。先读 #75 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 屏幕空间过滤与后处理：1 个。先读 #859 vt220 coding at night edition / 复古 VT220 夜间编码 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #344 SDF Texture Font / 高价值的 SDF 字体参考 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0） | 一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学… | [doc](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md) |
| #418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果 | 已深读，建议二次审计（reviewed_visual_and_code_matrix_video_overlay） | Matrix Rain Shader 是一个视频驱动的绿色数字雨叠加效果。它用哈希生成伪字符块，按列滚动两层雨幕，再用输入视频亮度调制数字雨强度，让人物剪影隐藏在代码雨后。适合作为“Matrix 数字雨”“视频亮度遮罩”“程序字符方块”的… | [doc](../../../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md) |
| #252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架 | 已深读，建议二次审计（reviewed_visual_and_code_macro_text_framework_deep） | 一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 _A _b _0 _EXC 等宏，再用 makeStr 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image… | [doc](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md) |
| #973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader | 已深读，建议二次审计（reviewed_visual_and_code_encoded_sprite_text_sdf_deep） | 一个面向大块文本的编码式 SDF 字体渲染 shader。它把段落文本离线编码成 uint 表，每个整数存 4 个 ASCII 字符；运行时根据当前片元所属字符 cell 取出字符编号，再从 16x16 SDF 字体图集中采样一次距离值，… | [doc](../../../01-深读源文档/逐篇分析/XtfyRS-_Sprite_Sheet_Text_Rendering.md) |
| #432 font morph / SDF 字体 morph 小品 | 已深读，建议二次审计（reviewed_visual_and_code_sdf_font_morph_deep） | 一个 SDF 字体 morph 小品。它从 16x16 ASCII 字体图集中采样当前字符和下一个字符，对字体纹理返回值做线性插值，再用距离场阈值生成字形 mask，从而让字符随时间在 ASCII 表中连续变形。附加的 pInt 和手写字… | [doc](../../../01-深读源文档/逐篇分析/ltcXzs-font_morph.md) |
| #223 Decodering / 透视字体图集数据墙 shader | 已深读，建议二次审计（reviewed_visual_and_code_perspective_font_atlas_code_wall_deep） | 一个透视字体图集数据墙 shader。它把屏幕投影到倾斜平面，按 16x16 网格划分字符格；每个格子用 hash 选择字体图集中的字符，每列有独立的跳动式滚动速度；少量格子根据随机值变成高饱和色块，其余格子保持白色字符。textureL… | [doc](../../../01-深读源文档/逐篇分析/cdKBWG-Decodering.md) |

本章学习目标：理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。

## 本章技术分布

- Shader 数量：23
- 难度范围：1-5
- 角色结构：教程 8，案例 7，参考 5，核心 2，封顶 1
- 预览能力：完整可预览 19，视觉可预览 4
- 整理质量：初次深读 23，二次复查 16，二次审计候选 23

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Shaping、阈值、Mask 与图层混合 | 5 |
| 鼠标、键盘与交互状态 | 3 |
| CRT、Glitch、像素化与显示设备模拟 | 3 |
| Cubemap、视频、体纹理与外部数据解码 | 3 |
| Shader GUI、编辑器与可视化工具 | 3 |
| 二维 SDF 基元、布尔组合与轮廓 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 线段、Bezier、曲线距离与描边 | 2 |
| 小游戏、规则系统与状态机 | 2 |
| Buffer 管线、反馈初始化与状态生命周期 | 2 |
| Hash、伪随机与采样序列 | 2 |
| 火焰、等离子与燃烧密度场 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 交互状态、GUI 与 Shader 应用（13）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 Shaping、阈值、Mask 与图层混合、鼠标、键盘与交互状态、Shader GUI、编辑器与可视化工具。 本章目标仍然是：理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #302 Digital Rain / 最小 Matrix 数字雨 shader | 1 | 案例 | 数字雨可以拆成“字体遮罩”和“列亮度函数”。；用噪声纹理选择字体 tile，比手写字符生成更短。；每列独立速度和相位能快速避免同步感。；反比亮度衰减能做出亮头和尾巴。；先锁定 x… |
| #432 font morph / SDF 字体 morph 小品 | 1 | 案例 | SDF 字体可以在字形之间插值，得到比 bitmap crossfade 更有形变感的过渡。；textureGrad 适合图集采样和自定义坐标变换，能保留更可靠的纹理导数。；先混… |
| #400 Ascii Art / 经典 bitmap-to-ASCII shader | 2 | 教程 | 小字号字符可以用整数 bitmask 表示，比纹理字体更轻。；对源图先按字符块采样，可以让每个字符区域稳定对应一个灰度级。；鼠标切换彩色/黑白模式，是调试 ASCII 转换效果的… |
| #973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader | 1 | 教程 | 固定大段文本适合离线编码，避免在 shader 里维护冗长字符宏。；每个 uint 打包 4 个 ASCII 字符，是 shader 端文本存储的实用折中。；SDF 字体图集只需… |
| #346 A quine / 在黑底左上角显示一大块细小灰白文字 | 3 | 案例 | 小字体可把每个字符压缩成 bitfield，片元着色时按局部像素坐标取 bit。；Quine 类 shader 的难点不在视觉，而在源码文本、编码表和绘制逻辑互相一致。；固定字符… |
| #650 The Typist / 紧凑的字符散景 shader | 3 | 案例 | 字体纹理可以当作符号 atlas，通过随机偏移选择字符格。；多次旋转偏移采样能在单 pass 中模拟 bokeh/景深模糊。；RGB 通道微偏移和 LCD 正弦条纹能快速营造屏幕… |

### SDF 表面查询与光线步进（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 火焰、等离子与燃烧密度场、扭曲、弯曲、位移与非严格距离场、CSG、Smooth Blend 与距离布尔。 本章目标仍然是：理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #344 SDF Texture Font / 高价值的 SDF 字体参考 | 3 | 教程 | 字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。；用 SDF 与 box 求交可… |
| #135 TextCandy / 文字特效 shader | 4 | 核心 | 字母可用少量 SDF primitive 手写，适合 logo 和短词特效。；对 2D 字形 mask 做邻域差分可以得到伪法线，从而加立体光照。；把时间轴拆成阶段参数控制器，比… |
| #949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh... | 4 | 参考 | 字体 atlas 可转成近似距离场，直接参与 raymarch。；在相邻字母距离场之间插值，可以做连续字形变形。；背景符号可复用同一 glyph atlas，保持视觉语言一致。；… |

### 2D SDF、曲线与覆盖率（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓、线段、Bezier、曲线距离与描边、CRT、Glitch、像素化与显示设备模拟。 本章目标仍然是：理解字形编码、字符寻址、覆盖率和低分辨率逻辑画布。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #611 runes / 程序符文生成 shader | 2 | 案例 | 伪文字可以用随机线段加端点约束生成。；端点吸附到小网格，可以让随机符号更像人造字形。；线段函数返回导数，能直接用于凹刻/浮雕光照。；隔行显示可以让密集符号墙更有排版呼吸。；使用纹… |
| #863 Pangram / 无纹理的程序线段字体 shader | 2 | 教程 | 程序文字可以用网格点加线段距离实现，不依赖字体贴图。；字母宏虽然手工，但非常直观，适合小文本和 demo 标题。；caret 变量可以构成最小排版系统：字母、空格、换行。；用笔画… |
| #132 Numbers / 无贴图数字打印和调试图表 shader | 2 | 教程 | 无贴图数字可以用矩形组合实现，适合调试和小型 HUD。；XOR 矩形能用很少形状得到中空数字，比逐笔画开关更紧凑。；打印 float 时应显式控制最大整数位和小数位，避免文本占位… |

## 案例详解

### #75 [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程

- 原站：https://www.shadertoy.com/view/4dSfRc
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dSfRc-_SH17C_Raymarching_tutorial.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 教程，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarching_courseware_cc_by_nc_sa）
- 技术标签：Sphere Tracing、命中条件与法线估计、Buffer 管线、反馈初始化与状态生命周期、GGX 微表面、PBR 与环境光照
- Pass/Input：pass buffer 4，image 1；input buffer 11，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。

**做法拆解**

### 当前代码阅读 多 pass 结构很像小型课件引擎。Buffer A 保存 slide 状态、相机、当前页和用户交互；createSlideData 定义每张幻灯片的标题、正文、代码范围、相机和场景模式。Buffer B 渲染三维场景和教程示意：map_0 到 map_6 逐步加入 ray origin、screen、intersection、march steps、normal 等教学元素，softshadow、calcAO、render 组成最终示例。 Buffer D 用字体纹理手写 drawStr 渲染标题、正文和代码，Image pass 将上一页、当前三维图和字体层按 slide fade 混合。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。 学习说明： 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。 学习要点： - 这篇本身是一个 Shadertoy 课件引擎：Buffer A 管 slide 状态，Buffer B 渲染教学场景，Buffer D 画标题、正文和代码片段。 - createSlideData 把标题、正文、代码…

**独特亮点**

Shader 也可以做课件：状态 buffer + 字体 pass + 场景 pass。；教学可视化最好把同一个场景拆成多个 mode，逐步暴露概念。；交互幻灯片的状态可以存在几个 texel 寄存器里。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#400 Ascii Art / 经典 bitmap-to-ASCII shader、#913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...、#135 TextCandy / 文字特效 shader、#949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh...

**边界与注意**

- 批量截图只能停留在第一页，无法代表完整教程内容。
- 需要键盘输入翻页；后续自动分析可考虑模拟按键录制多个页。
- 许可证为 CC BY-NC-SA 4.0，后续复用要注意。

### #344 SDF Texture Font / 高价值的 SDF 字体参考

- 原站：https://www.shadertoy.com/view/llcXRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/llcXRl-SDF_Texture_Font.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_texture_font_cc0）
- 技术标签：Cubemap、视频、体纹理与外部数据解码
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学习样例。

**做法拆解**

### 当前代码阅读 这是单 Image pass。iChannel0 是字体纹理，iChannel1 是 cubemap 反射环境。源码注释明确说明字体纹理通道含义：R 是普通抗锯齿字体，G/B 是距离场梯度，A 是 distance field。 核心路径是 SampleFontTex()、DistanceToObject() 和 RayTrace()。SampleFontTex() 把局部字符格坐标映射到 16x16 字体 atlas，并特殊替换中间一行字符来拼出 TexFont。DistanceToObject() 读取 alpha 距离场，并与一个厚度 box 做 matmax 交集，形成可 raymarch 的挤出文字。RayTrace() 建立绕场景缓慢摆动的相机，最多 march 160 步；命中后用 SDF 差分法估 normal，但在字体边缘会改用纹理 G/B 梯度来获得更平滑的侧面法线。 材质很直接：普通字体是偏蓝灰色，中间 TexFont 字样是黄色；反射来自 cubemap，最后 sqrt() 做近似 gamma。作者还在注释里说明，因为每个字符格之间的距离场不连续，斜视角下边缘可能有瑕疵，要彻底修复需要在字符边界暂停 raymarch。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b90…

**独特亮点**

字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。；用 SDF 与 box 求交可以快速得到有厚度的挤出文字。；对字体边缘用纹理梯度替代空间差分 normal，可以减少低精度距离场带来的毛边。；第一秒展示 atlas，随后展示三维效果，是很适合教学/调试的呈现节奏。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#650 The Typist / 紧凑的字符散景 shader、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架

**边界与注意**

- 字符格之间的距离场不连续，斜角观察时会出现边缘伪影。
- 示例固定为 16x16 atlas 和 Latin-1/常用符号集合，换字体资源时要同步调整索引。
- 授权为 CC0，适合复用代码思想和本地实验，但仍应保留来源记录。

### #386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...

- 原站：https://www.shadertoy.com/view/lsKfWd
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsKfWd-Quake_Introduction.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_quake_shader_engine_deep）
- 技术标签：小游戏、规则系统与状态机、Shader GUI、编辑器与可视化工具、鼠标、键盘与交互状态、CRT、Glitch、像素化与显示设备模拟、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12，texture 3，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy 中重建 Quake 起始区的完整 WebGL2 shader 工程。它用多 buffer 模拟小型游戏引擎：Common 提供资源表和状态编码，Buffer A 管理程序纹理、mipmap、输入、碰撞和玩家状态，Buffer B ray trace brush 世界并输出 GBuffer/lightmap，Buffer C 累积 lightmap 与字体/UI 资源，Buffer D 做材质采样、动态效果和体积光，Image pass 合成控制台、HUD、菜单、motion blur、CRT 和最终第一人称画面。 在学习地图里，它不适合当初学者第一个“游戏 shader”，而应作为工程上限案例：当单个 shader 已经需要资源管线、状态机、碰撞、渲染管线和 UI 体系时，多 pass 的职责边界比某个单独函数更重要。

**做法拆解**

### 当前代码阅读 这是本库里最适合当“多 pass shader 工程课”的条目之一。源码要求 WebGL2，分为 Common、Buffer A、Buffer B、Buffer C、Buffer D 和 Image。它不是把一个 raymarch 场景拆成几个后处理 pass，而是把资源生成、输入状态、玩家物理、地图追踪、lightmap、材质映射、粒子、UI 和最终 present 都塞进 Shadertoy 的 buffer 体系。 Common 是全局定义层。这里能看到材质编号、atlas 尺寸、mipmap 布局、Quake 风格材质标志、液体/天空材质判断、投影和编码工具。get_tile 通过压缩整数解出 atlas tile 信息，说明作者把“资源表”也当作 shader 数据结构来维护。Common 后半还定义了大量状态结构和 pack/unpack 逻辑，让 buffer 像内存地址空间一样使用。 Buffer A 是持久状态和资源初始化层。文件开头直接写明它负责 procedural texture generation、mipmap generation、player input/physics、partial map data serialization 和 perf stats。这里有键盘映射、鼠标滤波、Quake 风格移动参数、跳跃、重力、地面摩擦、后坐力和菜单控制。slide_move 一类函数用 collision brush plane 做碰撞和滑动，解决玩家在台阶、斜面和墙面上的移动状态。它还会生成材质 atlas 和 mip chain，并把地图/状态写入固定地址。 Bu…

**独特亮点**

大型 Shadertoy 游戏可把资源生成、持久状态、几何/GBuffer、光照贴图、后处理 UI 分层到不同 pass。；传统 BSP/brush 思路可以转成 plane 数据和 ray tracing，在无模型数据下重建关卡。；程序 atlas/font/lightmap 能绕过外部纹理限制，但需要大量编码和初始化状态。；Buffer 可以被当作小型数据库：固定地址存状态、历史、选项、性能统计和烘焙资源。；复杂交互 shader 要把“渲染帧”和“游戏状态帧”分开思考，菜单暂停、输入滤波、低分辨率加载都属于状态系统问题。；自动预览器应兼容 Shadertoy 常用 uniform；本批新增的 iFrameRate 补丁就是为了这类大型旧 shader。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#863 Pangram / 无纹理的程序线段字体 shader

**边界与注意**

- 这是对 Quake 的 tribute/recreation，版权和商用复用边界要单独审查；本地文档只作为技术理解。
- 代码规模非常大，单篇报告只能概括架构，后续应拆出“brush ray tracing”“lightmap baking”“程序纹理/字体”“Quake 物理”独立文档。
- 自动截图仍只是启动区静态帧，不能覆盖菜单、战斗、不同 skill hall 和调试视图。

### #913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...

- 原站：https://www.shadertoy.com/view/Xs3XW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs3XW4-Commodore_64.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_c64_basic_keyboard）
- 技术标签：鼠标、键盘与交互状态、状态纹理布局、寻址与紧凑数据结构、小游戏、规则系统与状态机、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个在 Shadertoy buffer 中实现的简化 Commodore 64 BASIC。Buffer A 同时保存字符屏幕、光标、程序行、解析状态和键盘输入；Image pass 用内置 8x8 字模和 C64 调色板渲染蓝底终端。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的键盘交互模拟器。Buffer A 是核心状态机和字符显存。每个屏幕字符 texel 存 vec4(char, fg, bg, extra)；第 0 行 40 以后的位置存 CURSOR 和 STATE 等元数据。init_screen() 初始化 C64 标题和 RAM 文本；putc()、NL()、copy()、memcpy() 管理字符写入、换行、滚动和复制。 解析器支持极简 BASIC：parse() 识别 LIST、RUN、GOTO、PRINT、行号存储、空行删除和语法错误。STATE_LISTING 逐行输出存储程序；STATE_RUNNING 逐行执行并支持 ESC break；普通 ready 状态读取 keyboard texture，把按键转为 C64 字符，Enter 后解析当前行，Backspace 做行内删除。Buffer A 还处理光标闪烁和滚动。 Image pass 是显示层。font2() 把 0..126 字符的 8x8 bitmap 写成十六进制字模，font() 支持反色字符，colors() 给出 C64 palette。mainImage() 把屏幕映射成 40x20 字符网格，再按当前像素所在的 8x8 字模位选择前景/背景色。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buf…

**独特亮点**

shader buffer 可以当字符显存和状态内存使用，不只是图像历史。；小型解释器可拆成显存、输入、解析、状态机和渲染 pass。；将 8x8 字模硬编码为 bitfield，可不依赖字体纹理。；用同一 buffer 存屏幕区和 metadata 区，是 Shadertoy 小系统常见模式。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#859 vt220 coding at night edition / 复古 VT220 夜间编码 shader、#124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

**边界与注意**

- BASIC 解析非常有限，只覆盖 LIST/RUN/GOTO/PRINT/行号等少量命令。
- 强依赖 keyboard texture，本地预览需要键盘输入支持。
- 没有真实 C64 CPU/内存/硬件模拟，重点是交互终端和怀旧视觉。

### #370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板

- 原站：https://www.shadertoy.com/view/llySRh
- 深读：[doc](../../../01-深读源文档/逐篇分析/llySRh-iResolution_iMouse_iDate_etc.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_input_debug_hud）
- 技术标签：Shader GUI、编辑器与可视化工具、Cubemap、视频、体纹理与外部数据解码、屏幕导数、像素覆盖率与抗锯齿、鼠标、键盘与交互状态
- Pass/Input：pass buffer 1，cubemap 1，image 1；input keyboard 1，music 1，texture 1，video 1；预览 视觉可预览

**为什么读它**

一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。

**做法拆解**

### 当前代码阅读 这是教学/工具 shader。Image pass 用字体纹理打印数值，Buffer A 是拷贝示例，Cube A 是 cubemap 访问示例。char/draw_char 实现延迟字符绘制：先记录当前像素所在字符，再在末尾统一采样字体 atlas，避免每次打印都采样纹理。 pInt 和 pFloat 把整数/浮点拆成字符，宏 C(...) 用类似打字机的方式输出标签。键盘部分通过 keyboard texture 的三行读取 down/click/toggle 状态。line/line0、圆和 disc 示例展示抗锯齿线段/圆形绘制。mainImage 把 iResolution、iChannelResolution、iTime、iFrame、FPS、iDate、iMouse 和键值逐项打印出来。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：音频、鼠标、键盘与交互控制、2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试。难度 3，定位：参考样本。 学习说明： 一个 Shadertoy 调试与工具面板。它用字体纹理打印分辨率、鼠标、时间、日期、音频、键盘和通道尺寸，并附带抗锯齿线段、圆形、颜色和纹理访问示例，适合作为 shader 输入变量和小型 UI 绘制的参考。 学习要点： - 这是 Shadertoy API 和调试 HUD 样本，核心价值在输入 uniform、channel metadata、字体打印和小型 UI 绘制。 - 延迟字符绘制先记录当前像素…

**独特亮点**

延迟字符绘制能减少字体纹理采样次数，适合 shader 内调试文字。；键盘 texture 的 down/click/toggle 三种行语义可以直接做交互工具。；抗锯齿线段/圆的距离函数适合构建 HUD、雷达、仪表盘等 2D UI。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#650 The Typist / 紧凑的字符散景 shader、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...

**边界与注意**

- 这是工具型 shader，不应按视觉风格或风景画面分类。
- 布局是手写坐标，换分辨率或字体时需要重新调。
- 教学价值高，但对“根据描述生成艺术 shader”的训练样本价值主要在 API/调试技能。

### #613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader

- 原站：https://www.shadertoy.com/view/Mt2GWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mt2GWD-96-bit_8x12_Font.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bitpacked_font_8x12_deep）
- 技术标签：Shader GUI、编辑器与可视化工具
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无纹理 8x12 位图字体 shader。它把每个 8x12 字符的 96 个像素位拆成四个 24-bit 整数，存入 vec4 常量；渲染时通过 extract_bit 从对应 chunk 取出字符像素，再用 char、print_integer、print_number 和 text 组成字符串、日期、时间和分辨率。整个系统不依赖外部字体贴图，非常适合 Shadertoy 里的调试文本、HUD 和复古像素 UI。 在学习地图里，它应该作为“shader 内文字系统”基础案例。很多复杂项目会先缺一个可靠的文本层；这个 shader 说明即便没有纹理和 CPU 字体 API，也可以在 GLSL 里维护一套可复用字形表。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，但包含一整套位图字体系统。开头定义 CHAR_SIZE vec2(8, 12) 和 CHAR_SPACING vec2(8, 12)，表示每个字符是 8x12 像素，共 96 bit。由于一个浮点分量可靠保存 24 bit 整数，作者把一个字符拆成四个 24-bit chunk，存进一个 vec4。 源码注释用 & 字符举例：先写出 8x12 的 0/1 图案，再每 3 行合成 24 bit，最后得到： 后面大量 ch_A、ch_B、ch_0、ch_exc 等常量就是这样的字形表。它们来自一个 8x12 font sheet，被自动转换成 GLSL 常量。 核心取位函数是： 它通过 floor(n / pow(2.0, b)) 右移，再用 mod(..., 2.0) 取最低位。sprite(vec4 spr, vec2 size, vec2 uv) 会先把当前局部像素坐标转成 bit index：bit = (size.x-uv.x-1.0) + uv.y * size.x，然后分别从 spr.x/y/z/w 中提取对应位。因为四个分量分别保存 24 bit，所以取位时使用 bit - 72、bit - 48、bit - 24、bit - 0 的偏移。 char(vec4 ch, vec2 uv) 是字符打印函数。它读取当前 TEXT_MODE，支持三种模式： - NORMAL：直接显示字形。 - INVERT：用 pow(2.0,24.0)-1.0-ch 反转每个 24-bit chunk。 - UNDERLINE：把底部一行的 8 bit 强制设为 1。 打…

**独特亮点**

每个 8x12 字符可压缩成四个 24-bit 数字，避免外部字体纹理。；extract_bit + sprite 是很多无纹理像素图标系统的基础模式。；把 char 设计成会推进 print_pos，可以用很少代码写顺序文本。；TEXT_MODE 这种全局模式适合快速实现反色、下划线、强调状态。；日期、时间和分辨率输出展示了 shader 调试 HUD 的基本组件。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#346 A quine / 在黑底左上角显示一大块细小灰白文字

**边界与注意**

- 源码未看到明确许可声明，且字形表来源链接需要单独审查授权。
- 字符集是固定的 8x12 ASCII 风格，不适合中文或复杂排版。
- 字形查表使用大量 if 和常量，扩展字符集会让源码变长。

### #252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架

- 原站：https://www.shadertoy.com/view/dsGXDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/dsGXDt-Easy_Text_in_Shaders.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：2 / 教程，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_macro_text_framework_deep）
- 技术标签：本章核心技术
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个面向 shader 调试和 UI 的宏式文本框架。它把 ASCII 字符图集采样封装成 _A _b _0 _EXC 等宏，再用 makeStr 生成可调用的字符串函数；动态数字、动态字符和小数打印通过参数化宏进入字符串定义。Image pass 展示了静态文本、动态数字、特殊字符和彩色/缩放文本的用法。 在学习地图里，它是“如何在 GLSL 没有字符串的环境里构造可维护文字系统”的案例。它的价值不在画面炫丽，而在工程表达：把难读的字符编号转换成可读的 shader 端 DSL。

**做法拆解**

### 当前代码阅读 Common pass 里最核心的是一套预处理宏。makeStr(func_name) 会展开成一个函数声明： 写在源码里的： 会被宏系统展开成一个返回灰度 mask 的函数 printStr1(uv)。每个 _A、_b、_0 之类的宏最终都会调用 _char，并把当前 u.x 向左推进一个 CHAR_SPACING。__ 代表空格，只移动光标不采样字符。 字符采样函数很短： 它把 ASCII id 映射到 16x16 字体图集中的格子。id%16 是列，15 - floor(id/16) 是行；(u+p)/16 把局部字符坐标变成整张字体图集的 UV；step(abs(u-.5), vec2(.5)) 用来裁掉字符格子外的像素。最终返回字体纹理红色通道的值。 框架还提供了参数化字符串版本。makeStr1i 能生成带一个 int 参数的文字函数，makeStr1f 能生成带 float 参数的函数，makeStr2f 能带两个 float 参数。动态数字通过 _dig(i) 把参数转成 48+int(i)，动态大写字母通过 _ch(i) 把参数转成 65+int(i)。 浮点打印 _decimal 是最重的部分。它先处理负号，再通过循环估算小数点前的位数，然后逐位计算 pow(10., ...)、floor 和余数，最后再打印小数点后的若干位。作者也在注释里说明它偏调试用途，性能和舍入都不是最优。 Image pass 的主函数只负责展示：先把 fragCoord / iResolution.y 转成以屏幕高度归一化的坐标，再乘 font_size 控制字高；每打印一行就调整 uv.y，并用…

**独特亮点**

用宏把字符 id 包装成可读 token，可以显著提升 shader 文本的可维护性。；字符函数返回 mask，颜色、位置、缩放都留给调用方处理，复用性更好。；通过调用前变换 uv 做排版，比在字体函数内部塞位置参数更简单。；动态字符可以通过 ASCII 编号偏移实现，不需要真正的字符串类型。；小数打印适合调试，但应控制位数和调用次数，避免性能开销失控。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#344 SDF Texture Font / 高价值的 SDF 字体参考、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader

**边界与注意**

- 依赖 ASCII 字体纹理，前端预览和本地渲染必须正确绑定 iChannel0。
- 宏 DSL 可读性比数字数组强，但仍然不是普通字符串，编辑长文会比较笨重。
- _decimal 使用循环、pow 和逐位计算，适合少量调试文本，不适合大量实时表格。

### #418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果

- 原站：https://www.shadertoy.com/view/lsXSDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsXSDn-Matrix_Rain_Shader.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_matrix_video_overlay）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

Matrix Rain Shader 是一个视频驱动的绿色数字雨叠加效果。它用哈希生成伪字符块，按列滚动两层雨幕，再用输入视频亮度调制数字雨强度，让人物剪影隐藏在代码雨后。适合作为“Matrix 数字雨”“视频亮度遮罩”“程序字符方块”的基础参考。

**做法拆解**

### 当前代码阅读 代码只有 Image pass，输入是视频 iChannel0。RAIN_SPEED 控制下落速度，DROP_SIZE 控制字符块尺度。rand(co) 是基于 dot-sin 的哈希，rchar(outer, inner, globalTime) 根据列、字符内部坐标和时间决定某个小格是否发亮。 主函数把屏幕分成纵向列。第一层雨通过 rx、mx 和 ry 计算列号、字符内部 x/y 与滚动位置，mod(ry,15.0) 决定是否落在字符单元内。col = max(mod(-y,24.0)-4.0,0.0)/20.0 让每列头部更亮，颜色从绿色过渡到白色。随后把 position.x += 0.05 再做第二层雨，形成错位叠加。 最后，数字雨强度乘以 length(texture(iChannel0,uv).rgb)，并额外叠加视频的绿色通道 0.22 * vec4(0., texture(...).g, 0., 1.)。因此背景视频越亮，数字雨越明显，人物剪影能影响雨幕密度。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: video e81e...303.webm | - | ### 教学拆解建议 - 可作为 video runtime 和 Matrix rain 查询的代表样本。 - 如果要做人类学习页，建议补一张列/字符单元划分示意。 - 本地预览重点确认视频输入播放后人物轮廓能调制雨幕。 ### 学习拆解与改写 主学习章…

**独特亮点**

不使用字体纹理时，也可以用小格随机点阵模拟字符。；每列单独随机速度和相位，数字雨会更自然。；用视频亮度调制雨幕强度，可以把人物/物体轮廓嵌进效果里。；叠两层略微错位的雨幕，比单层更有密度。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#400 Ascii Art / 经典 bitmap-to-ASCII shader、#302 Digital Rain / 最小 Matrix 数字雨 shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#650 The Typist / 紧凑的字符散景 shader

**边界与注意**

- 伪字符不是实际字形，近看会暴露为随机小块。
- 没有 feedback 或 trailing buffer，拖尾依靠列亮度渐变近似。
- metadata 里没有显式 output id，但作为 Image pass 最终画面可正常显示。

### #859 vt220 coding at night edition / 复古 VT220 夜间编码 shader

- 原站：https://www.shadertoy.com/view/XdtfzX
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdtfzX-vt220_coding_at_night_edition.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：4 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_vt220_crt_terminal_dark_preview）
- 技术标签：卷积、模糊、Bloom 与邻域核、CRT、Glitch、像素化与显示设备模拟、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。

**做法拆解**

### 当前代码阅读 这是一个终端怀旧场景。Buffer B 负责生成屏幕内容：vt220Font、textLines 和 somePlasma 一类函数把字符、文本行和背景动态写到纹理里。Image pass 再把这张屏幕内容贴到一个曲面 CRT 表面上。 Image 里 CurvedSurface 和 crtCurve 负责屏幕弯曲，后续分层处理屏幕玻璃、边框、机身外壳、反光和 glow。它不是简单的 2D 文本 shader，而是先做终端内容，再通过几何/光学层把内容“装进”一台老显示器。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。 学习说明： 一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。 学习要点： - 文字内容和显示器外观应拆成不同 pass，Buffer B 生成屏幕内容，Image 再把内容贴进 CRT 外壳。 - CRT 质感可由曲面坐标、屏幕边缘衰减、玻璃反射、mip blur 和轻微 phosphor glow 组合。 - 自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本，适合复古屏幕和内置代码文本。 - 低亮度场景要在本地预览时多采样不同时间点或裁切屏幕区域，避免把暗场误判为空画面。…

**独特亮点**

文字内容和显示器外观应拆成不同 pass，便于分别控制排版与材质。；CRT 质感可由曲面坐标、屏幕边缘衰减、反射和轻微 glow 组合。；自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本。；低亮度场景要在本地预览时多采样不同时间点，避免误判为空画面。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#135 TextCandy / 文字特效 shader、#863 Pangram / 无纹理的程序线段字体 shader、#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...

**边界与注意**

- 当前本地截图内容偏暗，文档对屏幕文字的判断主要来自源码结构。
- 作品围绕固定终端构图，不是通用终端模拟器。
- 字体和文本布局硬编码，扩展内容需要改 GLSL。

### #124 Shadertext proportional spacing / 无纹理比例间距 SDF 字体 shader

- 原站：https://www.shadertoy.com/view/4s3XDn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4s3XDn-Shadertext_proportional_spacing.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_proportional_shadertext_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无纹理比例间距 SDF 字体 shader。它把每个字符写成返回笔画距离的函数，用宏把字符函数串成多行文本，并通过每个字符独立的 advance width 实现 proportional spacing；内联宏可切换粗体、斜体和 RGB 强调。渲染时当前像素只测试附近字符，把最近距离送入 smoothstep 得到抗锯齿笔画，鼠标按住时可查看距离场调试效果。 在学习地图里，它是“shader 内文本系统”的进阶案例：相比 bit-packed bitmap font，它更适合学习矢量字形、距离场笔画、排版光标和样式状态。

**做法拆解**

### 当前代码阅读 源码开头用宏定义六行文本： 每个 a_、B_、_dot 都是宏，展开后调用对应字符距离函数并推进当前光标。BOLD、ITAL、RED、GREEN、BLUE 是内联 markup，会修改当前样式状态。 底层字形由大量函数组成，如 aa、bb、AA、_11、question 等。每个函数接收局部坐标 uv，返回到该字形笔画的距离。笔画主要由几类 primitive 组合： - line(uv,a,b)：直线段。 - _o、_u、_i、_j：复用的曲线/竖线/弯钩组件。 - length(vec2(...)) 与 min：组合多个笔画。 - atan 条件：裁剪部分圆弧，形成 S、C、问号等开放曲线。 比例间距由 ch(l,w) 和 hit 实现： cp 是当前光标位置，w 是字符 advance width。比如 i_、l_ 宽度 0.33，m_ 宽度 0.9，普通字母多为 0.7。hit 还能跳过离当前像素太远的字符函数，减少无意义计算。clc 把当前像素坐标转换到字符局部空间，并加入 uv.y*ital 形成斜体倾斜。 mainImage 根据鼠标状态实现缩放/平移预览：按住鼠标时 ms=1，会改变 scale 和 mouseOffs。然后把屏幕坐标转成文本坐标，按行号 lnr 选择展开 line1 到 line6。最终 x 是当前像素到最近字形笔画的距离，us 保存命中的样式颜色和粗细。 文字渲染使用： 其中 weight 受 us.w 控制，BOLD 会改变粗细；us.rgb 控制颜色。按住鼠标时还会显示距离场条纹，用于调试字形距离。 ### 教学拆解 建议按六步读： 1. 先读 line…

**独特亮点**

每个字符可以是一个距离函数，避免字体贴图和位图数据。；字符 advance width 独立控制，就能做 proportional spacing。；文本宏可以承载简单 markup，如颜色、粗体、斜体。；hit 先判断像素是否靠近当前字符，可减少长文本的计算成本。；鼠标触发距离场调试视图，是检查字形 SDF 的实用方法。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh...、#913 Commodore 64 / 在 Shadertoy buffer 中实现的简化 Commo...

**边界与注意**

- 源码展示文字中写了 feel free to use it，但没有看到正式许可证声明，复用仍需谨慎。
- 字符函数很多，扩展到完整字体或中文不可行，适合作为小型 ASCII/debug 字体。
- 宏式排版可读性强但工程化有限，动态字符串需要完全不同的数据路径。

### #132 Numbers / 无贴图数字打印和调试图表 shader

- 原站：https://www.shadertoy.com/view/4sf3RN
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sf3RN-Numbers.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_number_debug_deep）
- 技术标签：线段、Bezier、曲线距离与描边
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无贴图数字打印和调试图表 shader。它用矩形 XOR 或 4x5 位图程序生成数字字符，通过 PrintValue 把 float 拆成符号、整数位、小数点和小数位，再把数值直接绘制到片元画面上。示例场景用正弦曲线、鼠标点、时间、日期和曲线值展示了 shader 内调试文本的实际用途。 在学习地图里，它是“shader 没有 console 时怎么办”的基础案例。它不追求字体美观，而追求零资源依赖、可直接复制、能显示关键数值。

**做法拆解**

### 当前代码阅读 数字字符有两套实现。默认实现使用矩形组合，备用的 BITMAP_VERSION 使用 4x5 位图编码。默认 SampleDigit 先把字符格子分成 4 列 5 行，再为每个数字设置最多三个矩形： 0 的写法很典型：先画一个大实心矩形，再画内部小矩形，最后用 mod(fResult, 2.0) 做 XOR，得到中空数字。8、6、9 等也通过几个矩形相加再取奇偶来挖洞。小数点和负号则是非常小的矩形块。 备用 BITMAP_VERSION 则把每个 4x5 字符打包进一个 float。代码根据 vPixel = floor(vUV * vec2(4.0, 5.0)) 得到像素索引，再用 floor(fDigitBinary / pow(2.0, fIndex)) 取出某一位。这种版本更像传统像素字体，形状更硬，但逻辑更直接。 PrintValue 是数值到字符的转换器。它先计算绝对值和当前像素所在字符格： 然后根据当前字符位置决定要显示空白、负号、小数点还是某一位数字。整数位和小数位都通过 pow(10.0, fDigitIndex)、floor、mod 算出来。注释里提到逐位独立处理会有精度误差，后来用 floor(0.0001+fDigitValue) 做了一个偏移修正。 主函数先画背景图表：水平中线、红色正弦曲线、鼠标点和曲线上的对应点。曲线距离使用了带导数的距离公式： 这样比只比较 y 差更接近曲线真实屏幕距离，线宽在斜率较大的地方不会变得太粗。 后半段才是文字用途展示。它在固定像素位置打印 iTime、iDate 的年月日和时分秒；当鼠标有输入时，在鼠标附近打印归一化 x/y 坐标；还…

**独特亮点**

无贴图数字可以用矩形组合实现，适合调试和小型 HUD。；XOR 矩形能用很少形状得到中空数字，比逐笔画开关更紧凑。；打印 float 时应显式控制最大整数位和小数位，避免文本占位不可控。；屏幕空间调试文本最好用像素坐标定位，避免分辨率变化影响读数。；曲线可视化搭配数值打印，是调试函数、噪声、缓动曲线的好方法。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#863 Pangram / 无纹理的程序线段字体 shader、#223 Decodering / 透视字体图集数据墙 shader、#302 Digital Rain / 最小 Matrix 数字雨 shader、#344 SDF Texture Font / 高价值的 SDF 字体参考

**边界与注意**

- 只支持数字、小数点、负号和空白，不适合一般文字排版。
- 默认矩形字体没有抗锯齿，缩放到非整数像素尺寸时会显得粗糙。
- 浮点逐位打印存在精度和舍入问题，源码也明确提醒“values are not always accurate”。

### #135 TextCandy / 文字特效 shader

- 原站：https://www.shadertoy.com/view/4sfGRH
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sfGRH-TextCandy.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、CSG、Smooth Blend 与距离布尔、火焰、等离子与燃烧密度场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个文字特效 shader。它用圆角矩形布尔组合画出 CPU 字样，再通过关键帧参数、噪声纹理、法线差分和体积循环做出糖果、火焰与扭曲过渡。

**做法拆解**

### 当前代码阅读 单 Image pass。cpu(p) 用三个字符格绘制 C/P/U：r 是矩形距离，rr 是圆角矩形距离，通过 min/max 布尔组合得到三个字母。dp 和 pw 控制边缘硬度与厚度。 main_ 是 55 秒循环的关键帧控制器，把 vr1..vr10 和颜色 co 在多个 5 秒阶段之间插值。它控制缩放、透视、颜色、火焰显隐、体积背景和字形边缘参数。flx 用 3D value noise fBm 和调色向量生成流动纹理；sk 给文字做水平折线扭曲。 主函数先加入微小镜头抖动和镜头透视缩放，再调用 cpu 得到字形 mask；通过邻域差分估计字形法线，做简单光照和边缘高光。随后用字形法线扰动后的坐标采样 flx，形成糖果/火焰质感。末尾还有 64 步体积循环，沿视线穿过噪声球壳，按时间参数叠加橙蓝火焰或烟雾背景。 ### 教学拆解建议 - 标签建议：text SDF、logo shader、rounded rectangle、pseudo normal、timeline control、volumetric flame。 - 手册中建议把 cpu mask -> normal -> flx material -> volume background 画成层级图。 - 前端可提示“只支持 CPU 字样”，避免被误解成任意中文/英文字体系统。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：2D 形状函数、mask 与抗锯齿、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照。难度…

**独特亮点**

字母可用少量 SDF primitive 手写，适合 logo 和短词特效。；对 2D 字形 mask 做邻域差分可以得到伪法线，从而加立体光照。；把时间轴拆成阶段参数控制器，比在主绘制逻辑里到处写时间分支更清晰。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#859 vt220 coding at night edition / 复古 VT220 夜间编码 shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#650 The Typist / 紧凑的字符散景 shader、#863 Pangram / 无纹理的程序线段字体 shader

**边界与注意**

- 字体只手写了 CPU 三个字母，复用到任意文本需要重建字形系统。
- 时间阶段很多，单张截图只能代表某一瞬间效果。

### #400 Ascii Art / 经典 bitmap-to-ASCII shader

- 原站：https://www.shadertoy.com/view/lssGDj
- 深读：[doc](../../../01-深读源文档/逐篇分析/lssGDj-Ascii_Art.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue_video_ascii_quality）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input video 1；预览 完整可预览

**为什么读它**

一个经典 bitmap-to-ASCII shader。它把输入视频按 8 像素块降采样，根据灰度选择整数编码的 5x5 字符，再用字符 mask 决定输出彩色或黑白像素。

**做法拆解**

### 当前代码阅读 单 Image pass。character(n, p) 把一个整数 n 当作 5x5 字符位图，先把局部坐标量化到 0..4，再通过 bit shift 测某一位是否为 1。这样一个字符只需一个整数常量。 主函数按 8 像素块采样输入视频：floor(pix/8.0)*8.0/iResolution.xy 让同一字符块使用同一个源颜色。灰度用标准近似权重 0.3R + 0.59G + 0.11B，再通过阈值选择 :、*、o、&、8、@、# 等有限字符。源码里还保留了更完整的 A-Z/0-9 字符表阈值，但被注释掉。 局部字符坐标 mod(pix/4.0, 2.0)-1.0 决定当前像素在字形内部的位置。鼠标按下时输出黑白字符，不按时输出源颜色乘以字符 mask，形成彩色 ASCII。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。 学习说明： 一个经典 bitmap-to-ASCII shader。它把输入视频按 8 像素块降采样，根据灰度选择整数编码的 5x5 字符，再用字符 mask 决定输出彩色或黑白像素。 学习要点： - ASCII 后处理的核心是“块采样源图 -> 灰度选字符 -> 字符 bitmask 输出像素”，不是普通像素化滤镜。 - 5x5 小字号字符可以用整数 bitmask 表示，按位测试比采样字体纹理更轻、更适合 shader 内部演示。 - 源图要先按字…

**独特亮点**

小字号字符可以用整数 bitmask 表示，比纹理字体更轻。；对源图先按字符块采样，可以让每个字符区域稳定对应一个灰度级。；鼠标切换彩色/黑白模式，是调试 ASCII 转换效果的简单交互。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#302 Digital Rain / 最小 Matrix 数字雨 shader、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#344 SDF Texture Font / 高价值的 SDF 字体参考、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader

**边界与注意**

- 历史本地预览依赖视频输入，缺失时会接近黑屏；前端展示应提供输入帧与 ASCII 输出对照。
- 字符块大小和灰度阈值都是固定值，不同分辨率或字体需要重调。
- 有限字符集会保留强风格，但亮度层级比完整字符集少。

### #949 glyphspinner / 基于 glyph atlas 距离采样的 3D 字体旋转 sh...

- 原站：https://www.shadertoy.com/view/XsVcDy
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsVcDy-glyphspinner.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：4 / 参考，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场，在字母之间随时间插值，并用高饱和轮廓色和符号背景做成复古 glyph spinner。

**做法拆解**

### 当前代码阅读 这个 shader 把字体纹理当作距离场来做 3D 化。font_from_screen 把局部屏幕坐标映射到 16x16 glyph atlas，sample_dist_gaussian 从纹理中采样近似字体距离。approx_font_dist 用 glyph atlas 和一个矩形外框估计字符距离，map 会在当前字母和相邻字母之间根据时间插值，形成从 A 到 Z 的旋转/切换。 castRay 是 IQ 风格的距离 marcher，用 map(ro+rd*t) 追踪字形表面。shade 对命中处上色，scribble 则生成背景手绘符号/涂鸦纹理。鼠标可沿字母表 zig-zag，左下点击回到自动动画。 ### 教学拆解建议 - 教学书中和 text/glyph atlas、SDF font、distance-field typography 放在同一小节。 - 可补“两个正交 2D 字形距离场求交得到 3D 字母”的示意。 - 前端标签建议补 glyph-distance-field、typography-raymarch、atlas-texture-input、cc-by-nc-sa。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching。难度 4，定位：参考样本。 学习说明： 一个基于 glyph atlas 距离采样的 3D 字体旋转 shader。它把 2D 字形近似成可 raymarch 的距离场…

**独特亮点**

字体 atlas 可转成近似距离场，直接参与 raymarch。；在相邻字母距离场之间插值，可以做连续字形变形。；背景符号可复用同一 glyph atlas，保持视觉语言一致。；鼠标路径映射字母索引，适合做可玩 typography toy。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#346 A quine / 在黑底左上角显示一大块细小灰白文字、#650 The Typist / 紧凑的字符散景 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 依赖外部字体/符号纹理，字体来源也需要追踪。
- 近似字体距离不等于高质量 SDF 字体，边缘在极端视角下可能不稳定。

### #973 Sprite Sheet" Text Rendering / 面向大块文本的编码式 SDF 字体渲染 shader

- 原站：https://www.shadertoy.com/view/XtfyRS
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtfyRS-_Sprite_Sheet_Text_Rendering.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：1 / 教程，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_encoded_sprite_text_sdf_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个面向大块文本的编码式 SDF 字体渲染 shader。它把段落文本离线编码成 uint 表，每个整数存 4 个 ASCII 字符；运行时根据当前片元所属字符 cell 取出字符编号，再从 16x16 SDF 字体图集中采样一次距离值，用 smoothstep 绘制平滑字形。 在学习地图里，它是“shader 端长文本怎么存、怎么取、怎么画”的案例。它牺牲源码可读性，但比逐字符宏调用更适合大段固定文本。

**做法拆解**

### 当前代码阅读 GlyphSDF 负责从 16x16 字体图集中取某个 ASCII 字符的距离值： p 是当前字符格内的 0..1 坐标；char 是 ASCII 编号；fract(vec2(char, 15-floor(char/16))/16) 算出字符在图集中的格子偏移。采样 .w 通道并减去 127/255，说明字体纹理的 alpha 通道存的是 signed distance field 中心值。乘 2 后把距离范围放大，便于后面做边缘 smoothstep。 Text 函数先定义字符比例和格子大小： t 是当前像素落在哪个字符 cell。接下来大量 v = t.y == ... ? ... : v; 代码就是编码后的文本数据。每一行根据 t.y 选择段落行，再根据 t.x 的范围选择某个 uint。注释说明每个 uint 存 4 个字符，因此这是一个把二维文本表压缩到 shader 代码里的方案。 取字符时使用： 概念上这是从选中的 uint 里按 byte offset 取出一个 ASCII 编号。更可移植的写法通常会显式使用当前 4 字符块内的局部索引；这个示例来自编码器输出，依赖目标环境对整数移位的行为，移植到不同 GLSL/HLSL 管线时要重新检查。 拿到 char 后，代码把当前像素转换到字符 cell 内： 因为 glyphRatio 为 2，x 坐标要向中心压缩，避免字符横向过宽。GlyphSDF(posInCell, char) 得到距离值后，smoothstep(-.04, +.04, sdf) 用来抗锯齿混合背景和文字颜色。空字符 char == 0 时不绘制。 主函数只是构…

**独特亮点**

固定大段文本适合离线编码，避免在 shader 里维护冗长字符宏。；每个 uint 打包 4 个 ASCII 字符，是 shader 端文本存储的实用折中。；SDF 字体图集只需一次纹理采样，就能在不同缩放下保持较好边缘。；用字符 cell 坐标组织排版，可以让长文本定位和换行更稳定。；背景、文字颜色和 SDF mask 分离后，文字渲染可以很容易套不同主题。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#344 SDF Texture Font / 高价值的 SDF 字体参考、#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader

**边界与注意**

- 文本内容在源码里变成编码整数，人工编辑不方便，最好配套离线编码器。
- 每个 glyph 必须同尺寸，适合等宽大块文本，不适合复杂排版和比例字体。
- 依赖 SDF 字体纹理，本地渲染必须正确绑定 iChannel0。

### #863 Pangram / 无纹理的程序线段字体 shader

- 原站：https://www.shadertoy.com/view/XdXGRB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdXGRB-Pangram.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_segment_font_pangram_deep）
- 技术标签：线段、Bezier、曲线距离与描边、二维 SDF 基元、布尔组合与轮廓、CRT、Glitch、像素化与显示设备模拟
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无纹理的程序线段字体 shader。它用 3x7 网格点定义字母骨架，用点到线段距离生成笔画和 glow，通过宏为 A-Z 编码字母，通过 caret 位置手工排版 pangram，并用笔画计数加时间门控实现打字式出现。最后叠加绿色背景、扫描线和暗角，形成 CRT 文本显示效果。 在学习地图里，它是“想在 shader 里直接写可读文字时”的基础案例。它展示了程序字体最核心的三件事：字母骨架、局部坐标排版、距离场笔画。

**做法拆解**

### 当前代码阅读 字母基于 3 列 x 7 行的点阵网格。源码先把一批网格点命名为 A_、B_、C_、G_、H_ 等： grid(vec2 letterspace) 把这些网格点映射到字母局部空间。字母笔画由 t(from,to,p) 画线段，实际距离计算在 minimum_distance 和 textColor 中。 minimum_distance(vec2 v, vec2 w, vec2 p) 是标准点到线段距离。它先把点投影到线段所在直线，再 clamp 到线段范围内，最后返回距离。textColor 用距离生成两层墨迹： 第一层是较实的笔画，第二层是更宽的 glow。这样线段字体天然带发光边。 每个字母是宏。例如 A(p) 由五条线段组成，画完后 caret.x += 1.0，让后续字母向右移动： 这种写法很手工，但好处是每个字母的结构清晰。_( ) 用于空格，newline() 把 caret 重置到行首并向下移动。 r() 根据当前 coord、分辨率和 caret 位置计算当前字母的局部坐标： 主函数每一帧都从 caret_origin 开始，按顺序调用字母宏： 因此这不是字符串解析器，而是手工排版的函数调用序列。 打字动画来自全局 count 和 gtime。每调用一次 t，count++；如果当前笔画编号大于 gtime*20.0，就返回 0： 这意味着时间越往后，越多笔画被允许显示。time=mod(iTime,11.0) 让整段文字循环出现。 最终 d 被横向 sin 调制，再加到背景绿色上。暗角由 xy.x*xy.y*(1-xy.x)*(1-xy.y) 形成，背景里还有随 y 和时间…

**独特亮点**

程序文字可以用网格点加线段距离实现，不依赖字体贴图。；字母宏虽然手工，但非常直观，适合小文本和 demo 标题。；caret 变量可以构成最小排版系统：字母、空格、换行。；用笔画计数做时间门控，可以实现逐笔出现动画。；线段字体配合 glow、扫描线和暗角，很容易形成 CRT 风格。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#611 runes / 程序符文生成 shader、#132 Numbers / 无贴图数字打印和调试图表 shader、#386 Quake / Introduction / 在 Shadertoy 中重建 Quake 起始区的完整 We...、#859 vt220 coding at night edition / 复古 VT220 夜间编码 shader

**边界与注意**

- 没有通用字符串解析，文本需要在源码里手工调用字母宏。
- 字体只覆盖当前定义的拉丁字母和少量符号，扩展成本高。
- 宏里修改 caret，可读性和调试性都不如数据驱动字库。

### #228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道

- 原站：https://www.shadertoy.com/view/cl3XRX
- 深读：[doc](../../../01-深读源文档/逐篇分析/cl3XRX-Enter_The_Matrix_399_chars_.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：性能预算、压缩表达与 Demoscene、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 399 字符 Matrix 隧道。它把 3D 空间折叠成推进中的离散字符网格，用纹理 alpha 作为字形遮罩，再沿射线累积绿色发光字符。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是极短代码压缩。片元坐标先经旋转矩阵和时间驱动的正弦角度变换成射线方向，p.z += T 让采样空间持续向前推进，p.y = abs(abs(p.y)-1.) 把空间折叠成上下对称的通道。 主循环 R++ < 66. 负责沿射线累积颜色。每一步用 ceil(p*4.) 取得离散格点，再通过 fract(dot(..., sin(...)) + X) 构造伪随机值。X.g += 4. 把颜色压到绿色字符主题上。 字符形状来自纹理 alpha：texture(iChannel0, (p.xz+ceil(T+X.x))/4.).a 被 smoothstep 和高次幂放大成 glyph mask。变量 M 同时影响距离步进和亮度分母；当采样点靠近字符笔画时，I += ... / M/M / exp(A*.1) 会产生强烈的荧光累积。 原作注释里还保留了 499 字符的展开版，方便看出它是随机格点、纹理字符、指数雾化和短 raymarch 的组合，而不是复杂场景建模。 ### 教学拆解建议 - 标签建议：code golf、Matrix tunnel、glyph texture、discrete grid、short raymarch、emissive accumulation。 - 手册中建议把 399 字符版和注释中的 499 字符展开版一起讲。 - 前端可标注“依赖 iChannel0 字符纹理”，用于解释本地预览差异。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助…

**独特亮点**

短代码 shader 可以用 ceil 离散空间，再用 hash 为每个格点分配字符和颜色。；字体或符号类视觉可以直接复用纹理 alpha，不必在 shader 中手写字形。；把步进距离、遮罩和亮度绑定在同一个变量上，可以用很少代码得到“越靠近字符越亮”的体积感。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#302 Digital Rain / 最小 Matrix 数字雨 shader、#650 The Typist / 紧凑的字符散景 shader、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#400 Ascii Art / 经典 bitmap-to-ASCII shader

**边界与注意**

- 可读性为压缩让路，变量复用较重，不适合作为工程代码模板。
- 字符细节依赖输入纹理，本地渲染如果缺少对应纹理会退化成抽象网格光效。

### #346 A quine / 在黑底左上角显示一大块细小灰白文字

- 原站：https://www.shadertoy.com/view/llcyD2
- 深读：[doc](../../../01-深读源文档/逐篇分析/llcyD2-A_quine.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 shader quine。它把字符字形和源码文本压缩进 uint 数组，再用位提取和固定字符网格把自己的源码画到屏幕上。

**做法拆解**

### 当前代码阅读 单 Image pass，代码被压缩到很短。核心数据是 uint[] c，前半存 5x8 字符字形或字形索引，后半存被编码后的源码文本。全局 d 是当前像素在字形内部的局部坐标，y 是由屏幕坐标映射出的字符/源码位置。 e(b) 从 c[b] 中按 d.x*6+d.y 取一个 bit，判断当前像素是否属于字形。v(a,b,f) 用于从编码表中取某段文字或字符，n() 则负责中间长源码区域的布局：按 12 列模式输出标点、空白和编码数据。mainImage 翻转 y 后，把屏幕切成 5x8 字符格，只在左侧 480 像素范围内绘制 v(0,35,56)+n()+v(1847,431,64) 的组合。 ### 教学拆解建议 - 标签建议：quine、bitfield font、uint packing、code golf、fixed grid text、self-referential program。 - 手册中建议作为技巧附录，而不是放进材质或几何主线章节。 - 前端可标注“视觉弱、概念强”，帮助学习者理解它为什么值得收录。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：读 ShaderToy 工程、拆函数与调试、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个 shader quine。它把字符字形和源码文本压缩进 uint 数组，再用位提取和固定字符网格把自己的源码画到屏幕上。 学习要点： - 小像素字体可把 5x8 字形压缩成…

**独特亮点**

小字体可把每个字符压缩成 bitfield，片元着色时按局部像素坐标取 bit。；Quine 类 shader 的难点不在视觉，而在源码文本、编码表和绘制逻辑互相一致。；固定字符网格比 SDF 字体更适合极短代码和自打印实验。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#613 96-bit 8x12 Font / 无纹理 8x12 位图字体 shader、#650 The Typist / 紧凑的字符散景 shader、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架、#400 Ascii Art / 经典 bitmap-to-ASCII shader

**边界与注意**

- 可读性极低，源码主要是压缩编码，适合作为技巧收藏而不是通用文本渲染模板。
- 本地截图受分辨率影响，文字较小，人工阅读不方便。

### #611 runes / 程序符文生成 shader

- 原站：https://www.shadertoy.com/view/MsXSRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsXSRn-runes.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_procedural_rune_line_font_deep）
- 技术标签：Hash、伪随机与采样序列、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个程序符文生成 shader。它把屏幕划成字符格，每格根据纹理随机种子生成 4 条吸附到 2x3 网格的线段，并强制线段触碰字符盒四边之一，使随机符号仍然像文字。线段函数同时返回灰度和局部导数，最终用灰度压暗背景、用导数制造刻痕高光，形成刻在旧金属/石板上的符文行。 在学习地图里，它是“伪文字系统”的好案例。它不需要完整字库，却能生成大量风格一致、看起来有语言感的符号。

**做法拆解**

### 当前代码阅读 ThickLine 是基础笔画函数。它计算点 uv 到线段 posA-posB 的最近距离，并用 radiusInv 转成线宽遮罩： 函数返回 vec3(finalGray, derivative * finalGray)。x 是线条灰度，yz 是到线段投影点的方向导数，后面用于制造刻痕光照。也就是说它不仅告诉你“哪里有线”，还保留了线边缘的局部方向。 Rune(vec2 uv, vec2 seed) 每个字符画 4 条笔画。每条笔画从纹理中取两个随机端点： 为了让符文像字而不是杂线，代码做了三件约束： 1. 把随机端点 fract(pos*128) 扩散到 0..1。 2. 第 0/1/2/3 条线分别强制端点触碰下、右、左、上边界。 3. 把端点吸附到 2x3 网格中心。 这套规则保证每个字符格大概率有上下左右的结构支撑，视觉上更像古文字。每条线调用 ThickLine，并保留灰度最高的那条线： 主函数里先采样背景纹理并平方做 gamma/对比调整。随后采样 iChannel0 噪声，让 uv 轻微扰动，使符文不那么机械。字符网格为 uv*=16.0; uv.y*=0.8，seed 是 floor(uv)。mod(newSeed.y,2.0) 会杀掉隔行符文，形成更有节奏的行距。 最终刻痕感来自： finalLine.x 把笔画区域压暗，finalLine.z 的负方向被放大成高光，形成凹刻线条一侧亮、一侧暗的假法线效果。最后 sqrt(finalColor) 做输出 gamma。 ### 教学拆解 建议按六步读： 1. 先读 ThickLine。点到线段距离是所有笔画的基础。 2. 再读…

**独特亮点**

伪文字可以用随机线段加端点约束生成。；端点吸附到小网格，可以让随机符号更像人造字形。；线段函数返回导数，能直接用于凹刻/浮雕光照。；隔行显示可以让密集符号墙更有排版呼吸。；使用纹理随机数能减少不同 GPU 对 hash 的差异。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#863 Pangram / 无纹理的程序线段字体 shader、#223 Decodering / 透视字体图集数据墙 shader、#650 The Typist / 紧凑的字符散景 shader、#400 Ascii Art / 经典 bitmap-to-ASCII shader

**边界与注意**

- 符文没有真实语义，只是视觉伪文字。
- 随机数依赖纹理采样，作者也提示跨 GPU 稳定性不是绝对保证。
- 字形只由直线段构成，不适合曲线书法或复杂字体。

### #650 The Typist / 紧凑的字符散景 shader

- 原站：https://www.shadertoy.com/view/sd3czM
- 深读：[doc](../../../01-深读源文档/逐篇分析/sd3czM-The_Typist.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_typist_bokeh_font_texture）
- 技术标签：Cubemap、视频、体纹理与外部数据解码、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass common 1，image 1；input texture 2；预览 完整可预览

**为什么读它**

一个紧凑的字符散景 shader。它用字体纹理和噪声纹理随机化字符，在单个 Image pass 中做大量旋转采样、色散和 LCD 条纹调制，生成失焦发光屏幕上的打字字符效果。

**做法拆解**

### 当前代码阅读 实际效果在单 Image pass 中完成。Common 里保留了旧版两 pass 写法，但当前主要代码是一个紧凑的一页版本。输入 0 是字体纹理，输入 1 是蓝噪声/随机纹理。 Image pass 用宏 T 采样字体纹理。主循环从 i=1. 开始，以 i += 1./i 递增，形成约两百多次采样；每次用旋转矩阵更新 bokeh 偏移 b，相当于围绕像素做一圈近似随机的散景采样。坐标经过透视、旋转、滚动和随机字符偏移后，从 font texture 中取字符形状。 色彩部分同时做 chromatic aberration 和 LCD 子像素调制：RGB 通道采样位置略有偏移，并叠加 sin 条纹，最后用幂次和 gamma 压出高亮彩色字符。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Common | common | common.glsl | archived older implementation notes | - | | Image | image | image.glsl | 0:texture font atlas; 1:texture blue/noise texture | 0:4dfGRr | ### 教学拆解建议 - 在前端查看器里确认字体 atlas 和噪声纹理路径都能正确加载。 - 拆出“随机字符选择”“散景采样”“LCD 色散”三个可学习片段。 - 记录 Common 中旧版两 pass 写法是否还有文档价值。 ### 学习拆解与改写 主学习章节：状态系…

**独特亮点**

字体纹理可以当作符号 atlas，通过随机偏移选择字符格。；多次旋转偏移采样能在单 pass 中模拟 bokeh/景深模糊。；RGB 通道微偏移和 LCD 正弦条纹能快速营造屏幕近摄质感。；极简代码可作为 shader golf 参考，但知识库应额外补结构化解释。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#344 SDF Texture Font / 高价值的 SDF 字体参考、#370 iResolution, iMouse, iDate, etc / Shadertoy 调试与工具面板、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#611 runes / 程序符文生成 shader

**边界与注意**

- 依赖字体纹理和噪声纹理，本地资源缺失时视觉会直接失效。
- 代码高度压缩，变量语义不直观，不适合作为初学者直接改造的版本。
- 源码中未看到明确授权；字体/噪声资源也要单独确认复用范围。

### #432 font morph / SDF 字体 morph 小品

- 原站：https://www.shadertoy.com/view/ltcXzs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltcXzs-font_morph.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：1 / 案例，优先级 85
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_sdf_font_morph_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 SDF 字体 morph 小品。它从 16x16 ASCII 字体图集中采样当前字符和下一个字符，对字体纹理返回值做线性插值，再用距离场阈值生成字形 mask，从而让字符随时间在 ASCII 表中连续变形。附加的 pInt 和手写字符采样用于显示当前编号和标题。 在学习地图里，它是“距离场不只用于清晰文字，也能用于形状过渡”的案例。它用很少代码说明 SDF 的一个重要特性：插值距离，再做阈值，往往比插值颜色更像几何 morph。

**做法拆解**

### 当前代码阅读 char(vec2 p, int C) 是核心函数。它先判断 p 是否在 0..1 的字符局部坐标内，越界就返回一个带大距离值的空结果。有效区域内使用： 和常见字体图集一样，C 是 ASCII 编号，图集被看作 16x16 网格。这里特意使用 textureGrad 并传入 dFdx/dFdy，目的是在手动拼接图集 UV 时仍然保留合理的导数信息，减少缩放和 morph 时的采样模糊或错误 mip 选择。 主函数先把屏幕坐标按高度归一化： 随后采样当前字符和下一个字符： 这里的 ++t 会让第二次采样使用下一个 ASCII 编号，同时 fract(t) 作为两个字符之间的插值权重。注意插值发生在字体纹理返回的多通道值上，其中 .w 被当作距离场使用。后面： 通过反向 smoothstep 把距离场转成字形 mask。因为边界阈值是 .5 附近，.w 小于阈值的区域会显示出来；乘上 O.yzww 则把字体纹理的其他通道也带进颜色，形成缩略图里带一点彩边的 morph 字形。 pInt 是一个小型整数显示函数。它循环 4 位数字，把当前 ASCII 编号显示在左下角。逻辑很直接：如果负数先画负号，然后从高位到低位用 char 采样数字字符。主函数后半段把 U *= 8.，显示编号；再不断 U.x -= .5，手动采样字符 M o r p h i n g，把标题显示在右下角。 这个 shader 的美感来自距离场插值本身。两个字母的 SDF 混合后再阈值化，中间形态会产生断裂、收缩、彩色残影和有机碎片感，看起来不像普通文本，而像形状正在被重拓扑。 ### 教学拆解 建议按五步读： 1. 先读 cha…

**独特亮点**

SDF 字体可以在字形之间插值，得到比 bitmap crossfade 更有形变感的过渡。；textureGrad 适合图集采样和自定义坐标变换，能保留更可靠的纹理导数。；先混合距离场、再阈值化，是许多 SDF morph 和 boolean 动画的通用思路。；同一个字符采样函数可以同时服务主视觉、数字显示和标题文字。；反向 smoothstep 可以直接把距离场中心值转成清晰 mask。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#302 Digital Rain / 最小 Matrix 数字雨 shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#400 Ascii Art / 经典 bitmap-to-ASCII shader、#252 Easy Text in Shaders / 面向 shader 调试和 UI 的宏式文本框架

**边界与注意**

- 字形 morph 只是距离场插值，不保证拓扑合理；中间形态会出现断裂和残影。
- 依赖特定字体图集及其通道约定，换字体纹理后阈值和颜色可能都要重调。
- 当前示例只演示单字符区域和少量手写标题，不是完整文本排版系统。

### #223 Decodering / 透视字体图集数据墙 shader

- 原站：https://www.shadertoy.com/view/cdKBWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/cdKBWG-Decodering.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_perspective_font_atlas_code_wall_deep）
- 技术标签：纹理坐标、过滤、LOD 与重采样、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个透视字体图集数据墙 shader。它把屏幕投影到倾斜平面，按 16x16 网格划分字符格；每个格子用 hash 选择字体图集中的字符，每列有独立的跳动式滚动速度；少量格子根据随机值变成高饱和色块，其余格子保持白色字符。textureLod 使用透视深度控制 mip，帮助远处字符保持稳定。 在学习地图里，它是“字体图集驱动 UI 视觉”的案例。重点不是如何画字母，而是如何把字符格组织成有空间感、节奏感和信息密度的界面。

**做法拆解**

### 当前代码阅读 坐标先从像素变成以屏幕中心为原点的归一化平面： 然后把它升成 vec3 q=vec3(p,1)，用 erot 绕 (1,1,1) 轴旋转，再做透视除法： 这一步把普通二维字符平面变成倾斜空间面。q.z 后面还用于 textureLod，让远处/近处选择不同 mip 层，避免透视下字符过度闪烁。 网格大小固定为 16： cell 是当前字符格坐标。画面整体向上滚动： 每一列还有独立动画。hash11(cell.x) 决定这一列是否启用滚动遮罩，speed=40.*hash11(cell.x+75.) 决定列速度： 这样不同列会以不同节奏跳动，避免整面墙同步滚动。 字符选择使用 hash22(cell)。rng.x 和时间相乘后转成整数，再映射到图集中 145..194 这一段字符： 当前格子内部 uv 用 mod(p,1./grid) 得到，再加上图集偏移： 最后有两种着色。普通格子直接输出 map.r 的灰度。彩色格子由 rng.y 和时间决定，颜色来自余弦调色板，再乘 1.0-map.r，因此在彩色块里字形和背景形成反相关系。 ### 教学拆解 建议按五步读： 1. 先读 erot 和 p=q.xy/q.z。理解二维网格如何被倾斜成透视平面。 2. 再读 floor(p*grid)。字符墙的基本单位是 cell。 3. 再读列滚动。每列用 hash 得到独立速度和开关。 4. 再读字体图集采样。字符 id 被换算成图集偏移。 5. 最后读配色。彩色块不是随机噪点，而是和字符格绑定的强调层。 练习时可以把 grid 改成 8 或 32，观察信息密度；把 erot 关闭，比较平面墙和透视墙；也可…

**独特亮点**

字体图集适合做高密度信息墙，shader 只负责选择和排布字符。；用 cell 坐标 hash 可以让每列或每格有稳定随机行为。；透视变换后的 q.z 可用于控制 textureLod，降低远处闪烁。；高饱和色块和白色字符混排，能快速建立数据界面节奏。；字符动画可用离散跳动而不是连续滑动，更像屏幕刷新。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#611 runes / 程序符文生成 shader、#650 The Typist / 紧凑的字符散景 shader、#302 Digital Rain / 最小 Matrix 数字雨 shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道

**边界与注意**

- 字形依赖外部图集，换资源会改变可用字符范围。
- 字符选择不是语义文本，只是随机符号墙。
- 透视是单平面投影，没有真实 3D 几何或遮挡。

### #302 Digital Rain / 最小 Matrix 数字雨 shader

- 原站：https://www.shadertoy.com/view/ldccW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldccW4-Digital_Rain.md)
- 学习位置：01 片元语言与二维构造 / 字形寻址、位图数据与 Shader 排版
- 难度与角色：1 / 案例，优先级 84
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_matrix_font_atlas_rain_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个最小 Matrix 数字雨 shader。它用 16 像素网格采样字体图集，每个字符格从噪声纹理中选择随机字形；同时按列计算独立速度、相位和纵向亮度衰减。字体遮罩与绿色雨列亮度相乘，形成黑底上不断下落的字符雨。 在学习地图里，它是“文本图集 + 列动画”的入门案例。读懂这份代码后，学习者可以把同样结构扩展到更复杂的字符雨：亮头、尾迹、列深度、随机闪烁、颜色分层和后处理 glow。

**做法拆解**

### 当前代码阅读 text(vec2 fragCoord) 先把屏幕像素划成 16x16 的字符格： uv 是当前像素在字符格内部的 0..1 坐标，block 是格子位置。uv = uv*.8+.1 会把字符放大一点并留出边距，让每个字符不完全贴满格子。 字符随机选择来自 iChannel1： 随机纹理输出的 xy 被乘 16 再 floor，得到字体图集中某个 16x16 tile 的坐标。加到格内 uv 后再乘 .0625，就变成图集采样坐标。uv.x=-uv.x 用来水平翻转字形，匹配图集朝向或营造镜像字符感。 rain(vec2 fragCoord) 只关心列。先把 x 锁到 16 像素列宽： 每列的相位和速度都来自 x 的 sin/cos： y 是这一列当前像素在下落周期中的位置。颜色为： 当 y 很小，亮度很高，形成雨滴头部；随着 y 增大，亮度按反比衰减，形成尾迹。最终： 字符笔画遮罩乘绿色列亮度，就得到数字雨。 ### 教学拆解 建议按四步读： 1. 先读 text 里的 16 像素格。字符显示就是格内 uv 加图集 tile 偏移。 2. 再读随机纹理。它为每个 block 提供稳定但随时间慢变的字符 id。 3. 再读 rain。列相位、列速度和 1/y 亮度衰减制造下落。 4. 最后读乘法合成。字符形状和雨列亮度是两个独立控制层。 练习时可以把字符格从 16 改成 12 或 24，观察密度；把 1/(y*20) 改成 exp(-y*8)，比较尾迹；也可以给不同列加入深度权重，让背景列更暗。 ### 学习拆解与改写 主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shade…

**独特亮点**

数字雨可以拆成“字体遮罩”和“列亮度函数”。；用噪声纹理选择字体 tile，比手写字符生成更短。；每列独立速度和相位能快速避免同步感。；反比亮度衰减能做出亮头和尾巴。；先锁定 x 到列宽，再计算动画，是列式 UI 效果的常见模式。

**学习动作**

- 在源码中定位“字形寻址、位图数据与 Shader 排版”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#400 Ascii Art / 经典 bitmap-to-ASCII shader、#228 Enter The Matrix [399 chars] / 399 字符 Matrix 隧道、#418 Matrix Rain Shader / 视频驱动的绿色数字雨叠加效果、#432 font morph / SDF 字体 morph 小品

**边界与注意**

- 字符完全依赖字体图集和随机纹理。
- 没有多层景深、模糊、bloom 或屏幕后处理。
- 亮度函数在 y 接近 0 时可能非常亮，依赖显示范围裁剪。
