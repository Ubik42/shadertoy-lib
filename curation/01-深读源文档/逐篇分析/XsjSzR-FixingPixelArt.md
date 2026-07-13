# FixingPixelArt

```yaml
id: XsjSzR
name: FixingPixelArt
author: TimothyLottes
source_url: https://www.shadertoy.com/view/XsjSzR
local_folder: assets/love-top-1000/000209-XsjSzR-FixingPixelArt
render_sample: artifacts/render-samples/XsjSzR-FixingPixelArt.png
deep_status: reviewed_visual_and_code
```

## 简介

一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。

## 视觉理解

截图分成三个竖向对比区域，内容是同一张像素图的不同显示方式。左侧更接近原始/硬采样，中间有扫描线和平滑，右侧加入 CRT 弯曲、阴影罩和 RGB mask，整体像街机显示器上的像素艺术后处理对照。

## 代码理解与教学拆解

### 当前代码阅读

源码直接声明为 public domain CRT styled scan-line shader。它把输入纹理视作较低的模拟分辨率 `res`，先在 sRGB/linear 之间转换，`Fetch` 按 emulated pixel grid 做采样。`Horz3`、`Horz5` 用高斯权重横向混合邻近 texel，`Tri` 再把上中下三条扫描线按 `Scan` 权重合成，实现像素内部平滑和扫描线亮度衰减。

`Warp` 做 CRT 屏幕弯曲，`Mask` 按屏幕位置生成 RGB shadow mask。`mainImage` 把画面分成三栏：左栏显示未处理采样，中栏关闭 shadow mask、调硬 scanline，右栏启用 warp 与 mask。两条竖向 `Bar` 画分隔线，方便直接比较。

### 教学拆解建议

- 标签建议：public domain、CRT 后处理、像素艺术、scanline、shadow mask、sRGB/linear、横向高斯滤波。
- 教学中应展示三栏对比，说明每个阶段分别解决什么视觉问题。
- 可与 FXAA、nearest/linear scaling、LCD 子像素 mask、复古游戏滤镜放在同一章节。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体。难度 3，定位：参考样本。

学习说明：

一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。

学习要点：
- 这条是公共领域 CRT 显示管线案例，不生成像素图，而是修复/模拟像素艺术的显示方式。
- `Fetch` 把采样锁到 emulated input resolution，先保留低分辨率像素网格的语义。
- `Horz3/Horz5` 做横向高斯扩散，`Scan` 与 `Tri` 合成上中下扫描线，模拟 CRT 像素内亮度分布。
- `Warp` 模拟曲面屏幕，`Mask` 按屏幕坐标生成 RGB shadow mask，显示设备结构和图像内容分层处理。
- 三栏对比未处理、扫描线/滤波、完整 CRT，让每个后处理阶段的贡献可以直接观察。

练习方向：
- 第一阶段用一张低分辨率像素图实现 nearest、linear、CRT 三种放大方式并排对比。并排视图是这个案例的核心教学形式，能直接看出每个显示模型对像素艺术的影响。
- 第二阶段单独实现 `Fetch` 的 emulated resolution 采样，确认颜色只来自低分辨率 texel 网格。这个步骤把“图像内容分辨率”和“屏幕输出分辨率”分开，是所有 CRT 滤波的基础。
- 第三阶段实现横向滤波和三线扫描线权重，分别输出无扫描线、硬扫描线和软扫描线结果。横向扩散模拟电子束在像素内的宽度，扫描线权重模拟行间亮度衰减。
- 第四阶段加入 CRT `Warp` 和 RGB shadow mask，记录曲面畸变与子像素遮罩对清晰度、色彩和边缘闪烁的影响。mask 需要按屏幕像素坐标生成，而不是贴在低分辨率图像坐标上。
- 第五阶段在线性空间与 sRGB 空间各做一版滤波，对比像素艺术颜色是否变脏。很多 CRT/模糊滤波的问题来自错误色彩空间，不是权重公式本身。
- 第六阶段加入强度滑条：扫描线强度、mask 强度、warp 强度、横向扩散半径分别调节。让学习者能从轻微修复过渡到重度街机 CRT。
- 第七阶段做输入分辨率实验：同一屏幕输出下切换 160x144、256x224、320x240 等模拟分辨率，观察像素大小、扫描线密度和 mask 是否协调。
- 第八阶段写成后处理模块接口：输入低分辨率纹理、模拟分辨率、扫描线强度、mask 强度、warp 强度。代码 public domain，但示例输入图像仍需单独确认授权。

## 其他信息

### 可复用技巧

- 像素艺术放大不能只做 blur；要把“低分辨率采样网格”和“显示器像素结构”分开模拟。
- CRT 效果核心组件是 scanline 权重、horizontal filter、screen warp、shadow mask。
- 并排对比是后处理教学 shader 的好形式，能直接展示算法带来的视觉差异。

### 局限

- 依赖一张输入像素图；不是生成图像本身。
- public domain 声明降低复用顾虑，但实际项目仍要确认输入图片的授权。

### 二次复查记录

这条应放在“后处理 / 像素艺术显示管线 / CRT 模拟”的教学章节。它的价值不是视觉怀旧，而是把像素艺术放大拆成几个明确阶段：先定义模拟输入分辨率 `res`，再把采样位置锁回低分辨率 texel 网格，随后在线性空间里做横向滤波、扫描线权重、屏幕弯曲和 shadow mask。

源码很适合讲“显示设备结构”和“图像内容”分离。`Fetch` 保证所有颜色来自 emulated pixel grid；`Horz3/Horz5` 负责横向像素扩散；`Scan` 给上中下三条扫描线加高斯权重；`Warp` 模拟 CRT 曲面；`Mask` 按屏幕坐标生成 RGB 子像素遮罩。`mainImage` 三栏对比原始、扫描线、完整 CRT，让教学效果非常直接。

需要强调的是它声明 public domain，但输入图像仍是另一个授权问题。工程里复用这种后处理思路风险较低，复用具体示例图则要单独确认。它也适合作为前端 shader 查看器里的“纹理后处理”样例。

### 质量审计记录

审计结论：这篇应归入 public-domain CRT display pipeline / pixel-art reconstruction filter / postprocess comparison shader。它不是生成像素图，而是展示低分辨率内容如何经过显示器模型被“修复”成可看的 CRT 风格。

教学手册中建议按阶段拆：`Fetch` 把采样锁定到 emulated input resolution，并在线性空间读取；`Horz3/Horz5` 横向高斯混合相邻 texel，`Scan` 给扫描线权重，`Tri` 合成上中下三条线；`Warp` 做曲面畸变，`Mask` 生成 RGB shadow mask；`mainImage` 三栏分别显示未处理、扫描线/滤波、完整 CRT 效果。它很适合解释“像素内容”和“显示设备结构”是两层问题。

质量边界：代码头部声明 public domain，复用后处理思路风险低；但输入像素图授权仍需单独确认。学习书中应把它放在后处理/显示模拟章节，而不是像素画生成或普通锐化滤镜。
