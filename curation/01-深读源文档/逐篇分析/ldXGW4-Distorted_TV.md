# Distorted TV

```yaml
id: ldXGW4
name: Distorted TV
author: ehj1
source_url: https://www.shadertoy.com/view/ldXGW4
local_folder: assets/love-top-1000/000156-ldXGW4-Distorted_TV
render_sample: artifacts/render-samples/ldXGW4-Distorted_TV.png
deep_status: reviewed_visual_and_code
```

## 简介

一个电视故障后处理 shader。它用 2D simplex noise 驱动竖向滚动、突发跳帧、横向行抖动和静电噪声，再对 RGB 通道使用不同 x 偏移，并叠加高频 scanlines。

## 视觉理解

截图是暗色电视噪声/故障画面：整体偏黑，横向细线、底部静电、轻微竖向滚动和 RGB 偏移都很明显。这是后处理失真 shader，不是黑屏。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，描述也明确是 horizontal wiggle distortion、static、vertical movement、scanlines 和 RGB offset 的组合。开头一组 `vertJerkOpt`、`bottomStaticOpt`、`scalinesOpt` 等开关可以分别关闭效果。

噪声基础来自 Ashima 2D simplex noise。`staticV(uv)` 用多组 `snoise` 控制静电高度、强度和阈值，再对 x/y 和时间构造高频 noise，返回一条条随机静电亮度。主函数会在 `uv.y` 附近三个采样行累积 static，形成底部/局部横向雪花。

垂直失真由多个时间噪声触发：`vertMovementOn` 控制连续向上/向下滚动，`vertJerk` 与 `vertJerk2` 叠加突发跳帧，最终 `y=mod(uv.y+yOffset,1)`。水平失真由 `fuzzOffset` 和 `largeFuzzOffset` 组成，分别是细密水平抖动和大尺度行偏移。

最终分别采样红、绿、蓝三个通道：red 使用 `uv.x+xOffset-0.01`，green 居中，blue 使用 `uv.x+xOffset+0.01`，再加 static。最后用 `sin(uv.y*800)*0.04` 减掉扫描线亮度。

### 教学拆解建议

- 标签建议：TV glitch、static noise、vertical jerk、RGB offset、scanline、postprocess。
- 手册中建议逐层截图或说明：原图、x fuzz、y jerk、static、RGB split、scanline。
- 前端可标注“依赖 iChannel0 输入图像”，避免空输入时误判为黑屏。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM。难度 2，定位：核心样本。

学习说明：

一个电视故障后处理 shader。它用 2D simplex noise 驱动竖向滚动、突发跳帧、横向行抖动和静电噪声，再对 RGB 通道使用不同 x 偏移，并叠加高频 scanlines。

学习要点：
- TV glitch 可拆成可开关的 vertical jerk、movement、static、scanline、RGB offset 和 horizontal fuzz。
- RGB 分通道采样偏移是最直接的色散/老电视错位效果。
- 行级噪声适合用 snoise(time, uv.y*freq) 构造。
- 静电可对邻近几行加权采样，避免单行太薄。

练习方向：
- 第一阶段固定输入底图。使用一张稳定图片、一段视频和一张高对比文字图作为 `iChannel0`，先只实现按 `uv.y` 变化的水平行偏移。分别测试低频漂移、高频抖动和突发跳变，记录哪种输入最容易暴露边缘撕裂。
- 第二阶段把故障拆成独立模块。为 vertical movement、vertical jerk、horizontal fuzz、static snow、scanline、RGB split 建立开关和强度滑块，每次只开一层，截图说明它对应的是画面滚动、行同步错误、静电、扫描线还是色差信号。
- 第三阶段比较行噪声模型。把连续 snoise、分段随机块、稀疏突发条、周期扫描线和手写脉冲曲线放在同一底图上对比。重点区分模拟信号撕裂、数字压缩错块、老电视扫描线和通用 glitch 风格，而不是把所有故障都叫噪声。
- 第四阶段研究 RGB 错位。改变三通道采样偏移方向、幅度、时间响应和是否按亮度加权，观察它与玻璃色散、CRT 色差、视频信号错相之间的相同点和边界。强度过高时会从“电视故障”变成普通色散后期。
- 第五阶段加入静电与行聚合。用单像素随机、邻近多行加权、块状随机和时间保持四种方法生成雪花，比较薄噪点、成片雪花和信号衰减的观感。教学里应说明静电不是简单 `random(uv)`，时间相干性很影响真实感。
- 第六阶段测试输入依赖。对过暗、过亮、纯色、低对比人物、高对比文字和细密纹理分别测试，记录模块对亮度、局部频率和边缘数量的依赖。这个练习能帮助前端标注“需要有效 video/image 输入”。
- 第七阶段做 CRT 扩展边界。可以额外尝试屏幕曲面、边缘暗角、磷光拖尾、色罩和 scanline mask，但要与原案例区分：当前主线是 TV glitch/postprocess，不是完整显示器物理模型。
- 第八阶段整理为后处理模板。把每个模块写成独立函数和参数表，用同一套 debug UI 控制；未来可迁移到游戏受击干扰、录像回放、监控画面、赛博朋克界面和低保真 UI。

### 学习拆解与前端展示补充

- 学习入口应是“模块化信号故障后处理”。这篇最适合教用户把一个复杂 glitch 拆成若干简单层：垂直滚动、突发跳帧、水平行抖动、底部静电、RGB 错位和 scanline，而不是把效果笼统称为噪声。
- 前端需要强制提供有效 `iChannel0` 输入预览。建议用同一张高对比测试图、视频帧和纯色图三种底图切换，帮助用户理解后处理依赖输入内容；过暗输入会导致最终画面看起来像黑屏。
- 分层调试图建议包括原图、yOffset 后的图、x fuzz 后的图、static mask、RGB split、scanline mask 和 final。每层旁边显示当前强度和时间噪声曲线，可以把“行同步错误”的概念讲清楚。
- 可交互参数建议包括 vertical movement、vertical jerk、large fuzz、fine fuzz、static height、static strength、RGB offset、scanline frequency 和 scanline strength。最重要的教学按钮是“solo layer”，一次只看一类失真。
- 前端展示建议：详情页增加“故障层栈”面板，左侧显示最终 TV 画面，右侧按顺序列出六个处理层并允许开关；点击某层时在源码区跳到对应函数或常量，形成从画面现象到代码模块的映射。

## 其他信息

### 可复用技巧

- TV glitch 可拆成可开关的 vertical jerk、movement、static、scanline、RGB offset 和 horizontal fuzz。
- RGB 分通道采样偏移是最直接的色散/老电视错位效果。
- 行级噪声适合用 `snoise(time, uv.y*freq)` 构造。
- 静电可对邻近几行加权采样，避免单行太薄。

### 局限

- 依赖 `iChannel0` 输入；输入本身暗时输出也会偏暗。
- 没有模拟 CRT 曲面、磷光衰减或真实模拟信号链。
- 参数全是硬编码 float，缺少运行时 UI。

### 二次复查记录

这条应放进“图像后处理故障：TV static、vertical jerk、RGB offset 与 scanline”章节。它是模块化后处理，不是场景 shader。开头一组 `vertJerkOpt`、`vertMovementOpt`、`bottomStaticOpt`、`scalinesOpt` 等开关让每个故障层可以单独启停，适合教学拆解。

`staticV` 使用 Ashima simplex noise 生成静电高度、强度和阈值，主函数在当前 uv.y 附近多行累积静电，形成横向雪花。垂直方向由 `vertMovementOn`、`vertJerk`、`vertJerk2` 决定 `yOffset`，再 `mod` 到 0..1；水平方向由行相关 `fuzzOffset` 和 `largeFuzzOffset` 共同生成。

最后的老电视感来自分通道采样：red/green/blue 用不同 x 偏移读取 `iChannel0`，再减去 `sin(uv.y*800)` scanline。手册中应把它作为“故障后处理由多个简单偏移/噪声层叠成”的案例，而不是 CRT 物理模拟。

### 质量审计记录

审计结论：这是一个 video 输入依赖的 TV glitch 后处理案例，源码没有明确统一许可证。它的价值在模块化分解老电视故障，而不是模拟完整 CRT 信号链。

教学拆解应逐层讲开关：vertical movement/jerk 改 yOffset，horizontal fuzz 做行偏移，staticV 生成横向雪花，RGB 三通道错位采样制造色散，scanline 再压暗高频横线。每层都可以单独观察，适合做后处理拆解。

质量边界：依赖有效 `iChannel0` 视频/图像；没有曲面 CRT、磷光衰减或模拟电路模型。手册中应把它放在 image/video postprocess，而不是场景渲染。
