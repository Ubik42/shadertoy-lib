# vt220 coding at night edition

```yaml
id: XdtfzX
name: vt220 coding at night edition
author: sprash3
source_url: https://www.shadertoy.com/view/XdtfzX
local_folder: assets/love-top-1000/000273-XdtfzX-vt220_coding_at_night_edition
render_sample: artifacts/render-samples/XdtfzX-vt220_coding_at_night_edition.png
deep_status: reviewed_visual_and_code_vt220_crt_terminal_dark_preview
```

## 简介

一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。

## 视觉理解

本地截图能看出复古 CRT/VT220 终端的外壳和深色屏幕，但当前帧内容偏暗，文字不明显。整体目标是夜间编码氛围：暗环境里的老式终端、曲面屏幕、微弱反射和绿色/冷色屏幕光。

## 代码理解与教学拆解

### 当前代码阅读

这是一个终端怀旧场景。Buffer B 负责生成屏幕内容：`vt220Font`、`textLines` 和 `somePlasma` 一类函数把字符、文本行和背景动态写到纹理里。Image pass 再把这张屏幕内容贴到一个曲面 CRT 表面上。

Image 里 `CurvedSurface` 和 `crtCurve` 负责屏幕弯曲，后续分层处理屏幕玻璃、边框、机身外壳、反光和 glow。它不是简单的 2D 文本 shader，而是先做终端内容，再通过几何/光学层把内容“装进”一台老显示器。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。

学习说明：

一个复古 VT220 夜间编码 shader。它先在缓冲里生成字符屏幕和动态内容，再在 Image pass 中把屏幕贴到弯曲 CRT 表面，并叠加外壳、反射、边缘和暗光，形成老式终端的实体感。

学习要点：
- 文字内容和显示器外观应拆成不同 pass，Buffer B 生成屏幕内容，Image 再把内容贴进 CRT 外壳。
- CRT 质感可由曲面坐标、屏幕边缘衰减、玻璃反射、mip blur 和轻微 phosphor glow 组合。
- 自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本，适合复古屏幕和内置代码文本。
- 低亮度场景要在本地预览时多采样不同时间点或裁切屏幕区域，避免把暗场误判为空画面。
- 这条适合学习“内容纹理”和“显示设备材质”的分离，而不是单纯文字渲染。

练习方向：
- 第一阶段只渲染 Buffer B 内容纹理。实现 bitmap font、若干行代码文本、光标、行距和微弱动态背景，用局部放大裁切确认字符 mask 清楚。
- 第二阶段调试字体和排版。输出字符网格、字符码、baseline、行间距和光标位置，先让终端内容像真实文本屏幕，而不是随机绿色噪声。
- 第三阶段在 Image pass 中实现曲面 UV。写 `crtCurve` 或等价曲面映射，把平面内容贴到弯曲屏幕上，输出原始 UV、曲面 UV 和屏幕边界 mask。
- 第四阶段加入 CRT 屏幕材质。叠加屏幕边缘衰减、玻璃反射、mip blur、轻微 phosphor glow 和扫描线，对比平面文本、弯曲屏幕、玻璃 CRT 三种阶段。
- 第五阶段加入外壳和暗场。增加边框、机身、暗光环境和周围反射，只让屏幕 glow 轻微影响机身边缘，控制夜间编码氛围。
- 第六阶段做曝光和可读性测试。固定三个时间点和一个屏幕局部裁切，分别输出 Buffer B 内容、Image 曲面合成和暗场整体，避免把低亮度时间点误判为空画面。
- 第七阶段整理 pass 职责。文档中明确 Buffer B 负责内容纹理，Image 负责显示设备材质；内容 pass 的文字可读性不应依赖 CRT 外壳调色补救。
- 第八阶段写应用边界。它是复古 CRT/终端实体场景，不是交互输入系统；适合学习 bitmap font、内容纹理、曲面玻璃、暗场磷光和显示器材质分离。

## 其他信息

### 可复用技巧

- 文字内容和显示器外观应拆成不同 pass，便于分别控制排版与材质。
- CRT 质感可由曲面坐标、屏幕边缘衰减、反射和轻微 glow 组合。
- 自定义 bitmap font 函数能在无字体资源的 shader 中生成终端文本。
- 低亮度场景要在本地预览时多采样不同时间点，避免误判为空画面。

### 局限

- 当前本地截图内容偏暗，文档对屏幕文字的判断主要来自源码结构。
- 作品围绕固定终端构图，不是通用终端模拟器。
- 字体和文本布局硬编码，扩展内容需要改 GLSL。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 `reviewed_code_preview_limited`、多 pass feedback 和 Top 200 复古终端/CRT 技术价值；预览偏暗，需要补足屏幕内容层和外壳层关系。
- Pass / 状态结构：Common 只提供少量常量；Buffer B 生成屏幕内容，`somePlasma` 做背景动态，`textLines` 决定行内容，`vt220Font` 把字符渲染成 phosphor 颜色；Image 读取 Buffer B，`CurvedSurface`/`crtCurve` 分别处理 content、screen 和 enclosure 三层 UV，再叠加玻璃反射、外壳、屏幕 glow、mip blur 和最终终端实体感。
- 资源判断：没有模型、图片或音频资源；终端外壳、曲面屏幕、字体和代码文本全部由程序生成。唯一外部状态是 Buffer B 作为屏幕内容贴图。
- 预览边界：截图偏暗不是空画面；文字和 glow 可能需要不同时间点、曝光或更高分辨率才能清楚。
- 调试建议：增加固定时间抽帧和局部裁切，分别导出 Buffer B 终端内容、Image CRT 曲面合成；知识库拆“bitmap font 屏幕 pass”“CRT 曲面 UV”“暗场玻璃反射/磷光 glow”条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“复古 CRT/VT220 终端 / bitmap font 屏幕 pass / 曲面玻璃与暗场磷光”。这是程序生成的终端实体场景，不是普通 2D 文本工具，也不是交互输入 shader。
- 源码证据：Buffer B 负责屏幕内容，`somePlasma` 做暗背景动态，`textLines` 生成行内容，`vt220Font` 把字符 mask 映射为 `PHOSPHOR_COL`；Image pass 读取 Buffer B，`CurvedSurface` 和 `crtCurve` 分别处理 content、screen、enclosure 三层 UV，并叠加玻璃反射、mip blur 和 glow。
- 预览状态：本地样张不是失败，只是时间点偏暗，屏幕内容弱；缩略图证明正常时间点能看到绿色字符。后续改进应做固定时间抽帧或屏幕区域裁切，而不是继续当黑屏问题处理。
- 教学拆法：先看 Buffer B 的“字符内容纹理”，再看 Image 的“把内容贴进弯曲 CRT 玻璃”。它适合放在 UI/文字/显示器材质章节，重点是内容 pass 和外观 pass 的拆分。
