# Meta CRT

```yaml
id: 4dlyWX
name: Meta CRT
author: P_Malin
source_url: https://www.shadertoy.com/view/4dlyWX
local_folder: assets/love-top-1000/000400-4dlyWX-Meta_CRT
thumbnail: assets/love-top-1000/000400-4dlyWX-Meta_CRT/thumbnail.jpg
render_sample: artifacts/render-samples/4dlyWX-Meta_CRT.png
deep_status: reviewed_visual_and_code_crt_screen_pipeline_preview_issue
draft_source: curation/generated/shaders/4dlyWX-Meta_CRT.md
```

## 视觉判断

缩略图是一个低角度近距离拍摄的老式 CRT 屏幕。画面里能看到厚重的米色外壳、黑色屏幕边框、弧面玻璃、暗淡发光的屏幕内容、环境反射和景深虚化。它不是一个简单的 full-screen CRT filter，而是把一台电视/显示器当作三维物体放进镜头里，屏幕内容、玻璃、外壳、反射、TAA、DOF 和 motion blur 都参与最终质感。

本地样本为黑屏，不能代表原作。这个 shader 有 Buffer A/B/C/D + Image + Cube A + Common，依赖键盘输入、反馈历史、cubemap 预处理和相机状态存储；当前批量预览很可能没有完整跑通屏幕内容、CRT 场景和 TAA/后处理链路。

## 代码理解

这是一个完整的“屏幕内容模拟 + 三维 CRT 渲染 + 摄影后处理”系统。它没有外部模型；电视外壳、屏幕曲率、玻璃边框、环境、显示像素结构和后处理都在 GLSL 中组合。外部资源主要是纹理、cubemap 和键盘输入。

Common 提供基础设施：Hash、固定 texel 数据存取、相机状态结构、相机加载/存储、世界到屏幕投影、深度编码/解码。这里的相机状态不是临时变量，而是被写进 buffer 的固定像素里，给 TAA 和 motion blur 使用。

Buffer A 是 C64/BASIC 风格的文本屏幕和命令行状态机。它把字符、前景色、背景色和 cursor 写进 RGBA texel，`init_screen` 生成开机文字，`screen_pos` 把 40 列文本坐标映射到线性位置，`print`、`list`、`parse`、`run`、`goto` 等函数模拟极简 BASIC 命令。键盘输入通过 keyboard texture 读取，回车触发解析，光标用高位字符值闪烁。学习上它展示了“shader buffer 可以像低端电脑内存一样工作”。

Buffer B 生成低分辨率屏幕内容。源码里能看到 Spectrum/C64 风格的多套实现和切换宏。当前主线包含 loading 阶段、像素地址 `PixelAddress`、属性地址 `AttributeAddress`、字符字节 `GetCharByte`、`GetCharPixel`、loading/program text 和最终运行时的 plasma/crosshatch 图案。也就是说屏幕上显示的不是一张贴图，而是由低分辨率像素坐标、字符 ROM、加载相位和程序图案实时生成的图像。

Buffer C 是三维 CRT 场景。`Scene_GetCRT` 构造有弧面深度的屏幕 SDF，`Scene_GetDistance` 组合桌面/底座、电视外壳、屏幕凹槽、屏幕面和一个 chrome 球体；`Scene_GetSurfaceInfo` 按材质 id 赋予外壳、黑色 trim、屏幕 emissive 和 chrome 反射。屏幕发光来自 `SampleScreen`：它采样 Buffer B 的低分辨率内容，再叠加 RGB pixel matrix、scanline、interference noise、黑电平和环境发光，最后把它作为屏幕材质的 emissive。

CRT 质感的关键在 `SampleScreen`，不是普通 scanline 一项。`GetPixelMatrix` 用 Bayer-like 子像素结构制造 RGB 元素，`GetScanline` 按像素 y 产生扫描线衰减，`GetInterference` 用逐扫描线噪声制造模拟信号干扰，屏幕 UV 还被离散到半分辨率网格，避免过于干净的连续采样。弧面屏幕 SDF 再让这些像素结构贴到一个真的曲面上。

Buffer C 同时负责相机动画。`GetCameraPosition` 定义一组固定镜头，主函数按 5 秒段落在镜头之间平滑过渡；鼠标按下时可以改成 orbit 相机。启用 `ENABLE_TAA_JITTER` 后，相机会加入每帧 jitter，并把当前相机状态写进输出 buffer。

Buffer D 是 TAA pass。它读取当前 Buffer C 和上一帧历史，解码当前深度，用当前相机重建 world position，再用上一帧相机投影到历史 UV。为了避免鬼影，它把当前 3 x 3 邻域在 tonemap 后颜色空间中求 min/max，只有历史颜色落在这个包围盒内才以 0.9 权重混合。最后还加一点时间噪声，并把当前/上一帧相机状态继续存进 buffer。

Image pass 做摄影后处理：读取 Buffer D 的颜色和深度，计算当前像素 world position，投影到上一帧得到 motion blur 方向；用 `GetCoC` 根据焦平面计算景深 circle of confusion；用 64 个 golden angle tap 同时采样 DOF 和 motion blur；最后加 vignette 和自定义 tonemap。缩略图里那种真实镜头拍摄感，主要来自这个最终 pass。

Cube A 把 Shadertoy LDR cubemap 预处理成 HDR-like 过滤环境：读取 cubemap，平方转线性，再用 `-log2(1.0 - color * exposure)` 扩展动态范围。它给 CRT 外壳、chrome 和背景反射提供环境光。

## 重写简介

一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB 子像素和环境反射，Buffer D 做带历史重投影和颜色夹取的 TAA，Image pass 再叠加景深、运动模糊、暗角和 tonemap。适合学习复杂 shader 如何拆成“内容、物体、时域、镜头”四层。

## 教学拆解

建议按六层学习：

1. 先读 Common 的相机状态存储。TAA 和 motion blur 依赖当前/上一帧相机，理解固定 texel 里的 camera data 是入口。
2. 再读 Buffer A。它把 texel 当字符显存和 BASIC 内存，说明 shader 不只可以做图像，也能做小型状态机。
3. 再读 Buffer B。这里把字符、loading 相位、像素地址和程序图案转换成一张低分辨率屏幕纹理，是 CRT 屏幕的“内容层”。
4. 再读 Buffer C 的 `Scene_GetCRT` 和 `SampleScreen`。前者给屏幕真实弧面和外壳，后者给屏幕 scanline、RGB 元素、干扰和发光。
5. 再读 Buffer D 的 TAA。历史重投影和颜色包围盒裁剪解决的是 jitter 后的稳定性与鬼影取舍。
6. 最后读 Image pass。DOF、motion blur、vignette、tonemap 把技术 demo 包装成像真实镜头拍摄的 CRT 物体。

练习时可以先让 Buffer B 输出纯色格子，确认屏幕内容链路；再单独渲染 Buffer C 并关闭 TAA/DOF，看 CRT 几何和材质；然后打开 `GetPixelMatrix` / `GetScanline`，比较屏幕微结构；最后恢复 Buffer D 和 Image，观察时域稳定、景深和运动模糊怎样改变“真实感”。

## 可复用技巧

- CRT 效果要分成内容纹理、屏幕曲面、子像素/扫描线、玻璃/外壳、环境反射和摄影后处理，而不是只加一层 scanline。
- 反馈 buffer 可以作为字符显存、命令行状态和相机历史，多种“内存”可以共存在不同 pass。
- 屏幕材质适合用 emissive 驱动，但仍要保留黑电平、环境亮度和干扰噪声。
- TAA 中使用当前邻域的颜色 min/max clamp，可以减少历史重投影鬼影。
- DOF 和 motion blur 可以在同一个 golden angle tap loop 中统一采样，节省结构复杂度。
- Cubemap 预处理成 HDR-like 环境能显著提升玻璃、chrome 和屏幕外壳的反射可信度。

## 局限

- 本地黑屏说明当前 viewer 还需要单独调试初始化、cubemap 链路和多 pass 历史；单帧截图不能评价作品质量。
- 代码体量很大，教学时应拆成屏幕内存、屏幕内容、CRT 材质、TAA 和后处理五个小课题。
- Buffer B 中包含多套屏幕/demo 逻辑和条件编译分支，阅读时要先确定当前启用路径。
- 它是完整小系统，不适合作为“快速 CRT 滤镜”直接复制。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：P1；它是 top 1000 中少见的 CRT 材质、复古屏幕模拟和电影后处理综合案例，适合补入“复杂场景组织 / 屏幕材质 / TAA 与镜头效果”章节。
- 视觉复查：低角度 CRT 电视近景，厚外壳、弧面屏幕、暗部反射、景深虚化和屏幕噪声构成真实拍摄感。
- Pass / 状态结构：Common 存相机/工具；Buffer A 模拟 C64/BASIC 字符显存；Buffer B 生成低分辨率屏幕内容；Buffer C 渲染三维 CRT 场景和屏幕材质；Buffer D 做 TAA；Image 做 DOF、motion blur、vignette、tonemap；Cube A 预处理环境 cubemap。
- 源码关键点：`init_screen` / `parse` / `print` / `list` 文本状态机，`PixelAddress` / `AttributeAddress` / `GetCharPixel` 屏幕内容生成，`Scene_GetCRT` 弧面屏幕 SDF，`SampleScreen` RGB matrix + scanline + interference，Buffer D history reprojection + color clamp，Image 64 tap DOF/motion blur。
- 资源判断：没有模型资源；几何和屏幕效果来自程序。外部资源包括 keyboard、texture、cubemap，其中当前元数据存在部分 previz cubemap 404 记录，仍需 viewer 链路核对。
- 后续可扩展笔记：拆成“shader 文本显存与 BASIC 状态机”“CRT 子像素/scanline 材质”“复杂 shader 的 TAA 历史重投影”“DOF 与 motion blur 后处理”四个教学条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“程序化屏幕内容 / 三维 CRT 电视物体 / 屏幕材质 / TAA 历史重投影 / 摄影后处理”。它不是流体模拟，也不是单层 CRT 滤镜；重点是把屏幕内容、电视外壳、曲面玻璃、历史缓冲和镜头效果拆成完整渲染管线。
- 内容层证据：Buffer A 的 `init_screen`、`parse`、`print`、`list` 把 texel 当字符显存和 BASIC 命令状态；Buffer B 的 `PixelAddress`、`AttributeAddress`、`GetCharPixel` 生成低分辨率屏幕内容。屏幕里显示的内容是程序生成的，不是贴一张图片。
- 物体与材质证据：Buffer C 的 `Scene_GetCRT` 建 CRT 曲面屏幕和外壳，`SampleScreen` 叠加 RGB pixel matrix、scanline、interference、黑电平和 emissive；Cube A 预处理 cubemap 供玻璃、chrome 和环境反射使用。
- 时域与镜头证据：Buffer D 做当前/历史相机重投影和颜色包围盒 clamp；Image pass 用 `GetCoC`、golden angle taps、motion vector、vignette 和 tonemap 形成缩略图里的景深与运动模糊。
- 预览状态：当前本地 render sample 仍是近黑屏，不能代表原作；保留 `preview_issue`，后续需要单独调试 cubemap 预处理、屏幕初始化和 TAA 历史链路。
- 教学拆法：按“字符显存 -> 屏幕内容 -> CRT 几何/材质 -> TAA -> DOF/motion blur”五层拆课，避免把它简化成 scanline 后处理。
