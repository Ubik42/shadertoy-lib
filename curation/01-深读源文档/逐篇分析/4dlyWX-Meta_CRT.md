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
```

## 简介

一个把复古屏幕内容、三维 CRT 电视材质和电影级后处理打包在 Shadertoy 里的系统案例。Buffer A 模拟 C64/BASIC 文本内存和命令行，Buffer B 生成低分辨率加载/程序画面，Buffer C 把画面贴到弧面 CRT 屏幕并渲染外壳、玻璃、scanline、RGB 子像素和环境反射，Buffer D 做带历史重投影和颜色夹取的 TAA，Image pass 再叠加景深、运动模糊、暗角和 tonemap。适合学习复杂 shader 如何拆成“内容、物体、时域、镜头”四层。

## 视觉理解

缩略图是一个低角度近距离拍摄的老式 CRT 屏幕。画面里能看到厚重的米色外壳、黑色屏幕边框、弧面玻璃、暗淡发光的屏幕内容、环境反射和景深虚化。它不是一个简单的 full-screen CRT filter，而是把一台电视/显示器当作三维物体放进镜头里，屏幕内容、玻璃、外壳、反射、TAA、DOF 和 motion blur 都参与最终质感。

本地样本为黑屏，不能代表原作。这个 shader 有 Buffer A/B/C/D + Image + Cube A + Common，依赖键盘输入、反馈历史、cubemap 预处理和相机状态存储；当前批量预览很可能没有完整跑通屏幕内容、CRT 场景和 TAA/后处理链路。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::昂贵场查询的预计算加速层
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::固定纹素结构化反馈状态表

fBufferBActiveScreen()
  当前只启用 SHADERTOY 宏；C64、SPECTRUM、ELITE、MANDELBROT 均为编译期关闭分支
  以 2 x 2 子像素做固定 4 次抗锯齿
  每 5 秒切换一组 UV 布局和表面风格，并在段首段尾淡入淡出
  用曲线、三角形和四边形生成 Shadertoy 字标
  Stamp/Wood 风格读取 iChannel2 纹理
  输出当前可见的屏幕内容；不读取 Buffer A [1]

fBufferAOptionalC64State()
  以自反馈纹理保存 40 x 20 字符显存和 y >= 30 的程序行
  前 3 帧初始化；每帧最多扫描 50 行程序、33 个 PRINT 字符和 64 个键位
  解析 LIST、RUN、GOTO、PRINT 和带行号程序
  输出字符/颜色/光标状态
  当前 SHADERTOY 分支不消费该输出 [2]

fCubeA()
  读取外部 LDR cubemap
  color = color * color
  color = -log2(1 - 0.999 * color)
  iFrame > 120 时 discard，保留预计算结果 [3]

fBufferCCRTScene(ray)
  构造桌面、底座、电视外壳、屏幕凹槽、弧面 CRT 和 chrome 球体
  距离、对象 id、局部 UVW 作为一个 SceneResult 同步做并、差运算
  最多执行 3 次反射：
    fTraceScene 最多 128 步
    abs(dist) < 0.0001 * t 或 t > 10 时停止
    命中后以 4 次场查询估算法线
    方向光和点光阴影各最多 16 步，AO 固定 5 次
    屏幕材质调用 fSampleScreen
  把首个命中的深度写 alpha
  将当前相机状态写入输出的 0..2 号 texel [4]

fSampleScreen(screenUVW)
  读取 Buffer B 的程序屏幕
  叠加 RGB Bayer 子像素矩阵、扫描线、逐行干扰、黑电平和 emissive
  仅在 CRT 局部 UV 边界内发光 [5]

fBufferDTAA()
  从 Buffer C 的 0..2 texel 读当前相机，从自身 0..2 texel 读上一帧相机
  去掉当前 jitter，按当前深度重建世界位置，并投影到历史 UV
  读取当前 3 x 3 邻域，在 tonemap 空间计算颜色 min/max
  历史颜色落在包围盒内时：0.9 * history + 0.1 * current
  否则只用 current；再加幅度 0.03 的时间噪声
  写回当前相机 0..2 与上一相机 3..5 [6]

fImage()
  读取 Buffer D 的当前/上一相机和中心颜色深度
  固定循环 64 taps：
    第 0 tap 为中心
    其余 63 tap 按 golden angle 分布
    由焦外 CoC 决定半径，并沿上一帧投影方向混入运动模糊
    仅累计 depth > 0 的 tap，权重为 max(0.001, CoC)
  加暗角并 tonemap [7]
```

### 逻辑梳理

1. 当前可见管线不是旧说明中的 C64/BASIC：Buffer B 顶部实际只定义 `SHADERTOY`，所以它独立生成 Shadertoy 字标；Buffer A 虽持续运行字符状态机，但默认 Buffer B 不读取它。
2. 默认依赖链为 `Buffer B 屏幕内容 + Cube A 环境 -> Buffer C 三维 CRT -> Buffer D TAA -> Image 景深/运动模糊`。Buffer D 自反馈保存历史，Buffer C/D 的保留 texel共同传递相机。
3. Buffer A 的 BASIC 分支仍是完整的可选系统：40 x 20 字符显存、程序区和两个状态 texel共享一张纹理；`GOTO` 识别条件重复检查 `c2` 且未检查 `c4`，因此源码实现会接受比注释预期更宽的 `GOT*`。
4. Buffer B 的 Spectrum、C64、Elite 和 Mandelbrot 均为编译期替代分支；其中 Mandelbrot 最多 512 次迭代、Elite 有 30 顶点线框，但默认运行时不承担这些成本。
5. Buffer C 把距离、对象 id 和局部 UVW 绑在 `SceneResult` 中传播，确保布尔组合选中几何时也选中对应材质坐标。它最多做 3 次反射，每次均可能触发 128 步主追踪、法线、双阴影和 AO。
6. Cube A 是有限帧预计算层：前 120 帧将 LDR 环境扩展为 HDR-like 数据，之后 `discard` 保持反馈结果，供玻璃、chrome 和背景反射采样。
7. Buffer D 通过世界位置重投影历史，并只在历史颜色落入当前 3 x 3 tonemap 包围盒时采用 0.9 历史权重；这降低鬼影，但保留相机状态的像素必须避开普通画面采样。
8. 消融时，将 Buffer B 宏改为 C64 才会使 Buffer A 进入可见链路；关闭 `SampleScreen` 的子像素/扫描线/干扰仍保留弧面 CRT；去掉 Buffer D 历史混合会暴露相机 jitter；去掉 Image 的其余 63 tap 会移除景深和运动模糊。

### 关键算法

**1. 编译期屏幕内容路由 [1]**

Buffer B 用互斥宏选择整个屏幕生成器，当前 `SHADERTOY` 分支以 2 x 2 固定 4 样本绘制程序字标，每 5 秒切换 UV 布局和材质风格。输入只有时间与纹理 iChannel2，输出是低分辨率屏幕内容；它与 Buffer A 没有运行时依赖。边界是切换宏会同时改变资源需求和最坏循环成本，不能把注释中的所有分支当作同帧执行。

**2. 反馈纹理中的字符机状态 [2]**

Buffer A 把字符、前景色、背景色、光标和程序行编码进 RGBA texel，并用固定坐标保存解释器状态，是[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)与二维字符显存共存的版本。每帧只扫描有限数量的程序行、字符串字符和键位，使解释器成本有界。输入是键盘与上一帧显存，输出是更新后的显存；边界包括至少 41 texel 的行宽、首帧初始化和固定地址冲突。默认作品不会显示它，只有启用 C64 分支才形成 `A -> B` 依赖。

**3. 有限帧环境预计算 [3]**

Cube A 先平方近似线性化，再用 `-log2(1-0.999c)` 扩展高光动态范围。前 120 帧输出预处理 cubemap，之后丢弃写入以复用旧结果。输入是外部 LDR cubemap，输出是过滤环境；成本从持续采样降为初始化期成本。边界是反馈内容必须被宿主保留，重置时间或分辨率后需要重新预热。这是[昂贵场查询的预计算加速层](../公共逻辑/昂贵场查询的预计算加速层.md)在环境纹理上的有限帧版本。

**4. 几何与材质载荷同步的 CRT 场 [4]**

`SceneResult` 同时携带距离、对象 id 和局部 UVW；并集和差集决定哪个表面获胜时，整份载荷一起替换。输入是世界点，输出可直接进入材质分派和屏幕 UV 计算，避免命中后重新猜测对象。边界是每个组合算子都必须保留同一载荷语义，尤其差集翻转距离时不能丢失 id。该组织直接符合[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)的约束。

**5. 曲面 CRT 的显示微结构 [5]**

屏幕采样先从 Buffer B 取得内容，再乘 RGB 子像素矩阵和扫描线，并加入逐扫描线干扰与黑电平。CRT 局部 UVW 同时决定曲面位置和有效边界，因此发光内容贴合真实弧面而不是全屏滤镜。输入是局部屏幕坐标与内容纹理，输出是 emissive；边界是高频矩阵在低分辨率或远距离会混叠，依赖 TAA 和最终镜头采样稳定。

**6. 颜色包围盒约束的历史重投影 [6]**

当前深度经当前相机还原为世界点，再用上一帧相机得到历史 UV。当前 3 x 3 邻域在 tonemap 空间形成颜色包围盒；只有历史颜色位于盒内才以 0.9 权重复用，否则拒绝历史。输入为当前颜色/深度、历史颜色和两帧相机，输出为抗抖动颜色。边界是反遮挡、无效深度、越界 UV 和保留 texel；简单包围盒也可能在细线处过度拒绝历史。

**7. 同循环合并景深与运动模糊 [7]**

64 个 golden-angle tap 以 CoC 控制空间半径，同时把 UV 沿当前点到上一帧投影的方向偏移。这样同一批采样同时覆盖景深圆盘和相机运动轨迹，成本固定为中心加 63 次邻域读取。输入为颜色深度、焦距参数与前后相机，输出为镜头模糊颜色；边界是无效深度会被跳过，CoC 权重下限 `0.001` 防止零权重，但大模糊半径仍可能跨越前后景边缘。

### 难点效果怎样形成

- **内容层：** 默认 Buffer B 用解析字形、4-tap AA 和每 5 秒风格切换生成屏幕；Buffer A 的 BASIC 机是编译期备用内容。切换到 C64 宏可验证 A 到 B 的显存链路，默认画面则应在断开 A 后保持不变。
- **物体层：** 弧面 CRT、外壳凹槽、底座和 chrome 球由带 id/UVW 的场记录组合，屏幕 emissive 再叠子像素、扫描线和干扰。关闭微结构会留下完整电视白模和屏幕内容，便于区分几何错误与显示材质错误。
- **环境层：** Cube A 前 120 帧扩展 cubemap 动态范围，之后复用结果。替换为直接 LDR cubemap 不改变反射方向，却会压缩玻璃与 chrome 高光，可单独验证预计算贡献。
- **时域与镜头层：** Buffer D 的 3 x 3 clamp 稳定相机 jitter，Image 的 64 taps 再合并 CoC 和运动方向。先关闭 Image 模糊可检查 TAA，再关闭历史混合可暴露 jitter，按层消融才能定位黑屏、鬼影或过度模糊来自哪一段。
## 其他信息

### 可复用技巧

- CRT 效果要分成内容纹理、屏幕曲面、子像素/扫描线、玻璃/外壳、环境反射和摄影后处理，而不是只加一层 scanline。
- 反馈 buffer 可以作为字符显存、命令行状态和相机历史，多种“内存”可以共存在不同 pass。
- 屏幕材质适合用 emissive 驱动，但仍要保留黑电平、环境亮度和干扰噪声。
- TAA 中使用当前邻域的颜色 min/max clamp，可以减少历史重投影鬼影。
- DOF 和 motion blur 可以在同一个 golden angle tap loop 中统一采样，节省结构复杂度。
- Cubemap 预处理成 HDR-like 环境能显著提升玻璃、chrome 和屏幕外壳的反射可信度。

### 局限

- 本地黑屏说明当前 viewer 还需要单独调试初始化、cubemap 链路和多 pass 历史；单帧截图不能评价作品质量。
- 代码体量很大，教学时应拆成屏幕内存、屏幕内容、CRT 材质、TAA 和后处理五个小课题。
- Buffer B 中包含多套屏幕/demo 逻辑和条件编译分支，阅读时要先确定当前启用路径。
- 它是完整小系统，不适合作为“快速 CRT 滤镜”直接复制。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；它是 top 1000 中少见的 CRT 材质、复古屏幕模拟和电影后处理综合案例，适合补入“复杂场景组织 / 屏幕材质 / TAA 与镜头效果”章节。
- 视觉复查：低角度 CRT 电视近景，厚外壳、弧面屏幕、暗部反射、景深虚化和屏幕噪声构成真实拍摄感。
- Pass / 状态结构：Common 存相机/工具；Buffer A 模拟 C64/BASIC 字符显存；Buffer B 生成低分辨率屏幕内容；Buffer C 渲染三维 CRT 场景和屏幕材质；Buffer D 做 TAA；Image 做 DOF、motion blur、vignette、tonemap；Cube A 预处理环境 cubemap。
- 源码关键点：`init_screen` / `parse` / `print` / `list` 文本状态机，`PixelAddress` / `AttributeAddress` / `GetCharPixel` 屏幕内容生成，`Scene_GetCRT` 弧面屏幕 SDF，`SampleScreen` RGB matrix + scanline + interference，Buffer D history reprojection + color clamp，Image 64 tap DOF/motion blur。
- 资源判断：没有模型资源；几何和屏幕效果来自程序。外部资源包括 keyboard、texture、cubemap，其中当前元数据存在部分 previz cubemap 404 记录，仍需 viewer 链路核对。
- 后续可扩展笔记：拆成“shader 文本显存与 BASIC 状态机”“CRT 子像素/scanline 材质”“复杂 shader 的 TAA 历史重投影”“DOF 与 motion blur 后处理”四个教学条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“程序化屏幕内容 / 三维 CRT 电视物体 / 屏幕材质 / TAA 历史重投影 / 摄影后处理”。它不是流体模拟，也不是单层 CRT 滤镜；重点是把屏幕内容、电视外壳、曲面玻璃、历史缓冲和镜头效果拆成完整渲染管线。
- 内容层证据：Buffer A 的 `init_screen`、`parse`、`print`、`list` 把 texel 当字符显存和 BASIC 命令状态；Buffer B 的 `PixelAddress`、`AttributeAddress`、`GetCharPixel` 生成低分辨率屏幕内容。屏幕里显示的内容是程序生成的，不是贴一张图片。
- 物体与材质证据：Buffer C 的 `Scene_GetCRT` 建 CRT 曲面屏幕和外壳，`SampleScreen` 叠加 RGB pixel matrix、scanline、interference、黑电平和 emissive；Cube A 预处理 cubemap 供玻璃、chrome 和环境反射使用。
- 时域与镜头证据：Buffer D 做当前/历史相机重投影和颜色包围盒 clamp；Image pass 用 `GetCoC`、golden angle taps、motion vector、vignette 和 tonemap 形成缩略图里的景深与运动模糊。
- 预览状态：当前本地样张仍是近黑屏，不能代表原作；读者应优先看缩略图、源码分层和中间 pass 说明。前端展示时应把它标成“多 pass 初始化/历史链路受限”的案例，重点提示 cubemap 预处理、屏幕初始化和 TAA 历史链路。
- 教学拆法：按“字符显存 -> 屏幕内容 -> CRT 几何/材质 -> TAA -> DOF/motion blur”五层拆课，避免把它简化成 scanline 后处理。
