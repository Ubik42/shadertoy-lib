# LEGO Denoising

```yaml
id: msG3zG
name: LEGO Denoising
author: Mathis
source_url: https://www.shadertoy.com/view/msG3zG
local_folder: assets/love-top-1000/000188-msG3zG-LEGO_Denoising
thumbnail: assets/love-top-1000/000188-msG3zG-LEGO_Denoising/thumbnail.jpg
render_sample: artifacts/render-samples/msG3zG-LEGO_Denoising.png
draft_source: manual_code_visual_review
deep_status: reviewed_visual_and_code_sdf_volume_denoising_pipeline
```

## 视觉判断

缩略图是一个 LEGO 室内小场景：白色、橙色、绿色、蓝色半透明面板、门、墙、圆柱凸点和桌面构成一个积木房间。画面里有强阳光、软阴影、明亮白墙上的曝光、高光和略带 glossy 的反射。它不是普通 SDF still life，而是专门用 LEGO 几何来展示实时降噪：积木凸点、硬边、透明面板和室内间接光都在考验采样噪声、阴影边缘、反射和 TAA。

本地自动预览目前黑屏/只显示标签，原因很明确：它需要 cubemap SDF volume 构建、七帧 BuildFrames、四个 buffer 的历史反馈、键盘/鼠标状态和 TAA 历史。元数据里 cubemap 六面资源有部分 404，但代码本身会在 Cube A 中逐帧把 LEGO SDF 写进 cubemap volume；自动截图若没有跑完整构建阶段，后续 `SampleSDF` 就没有可用几何。

## 代码理解

这是一个完整的 SDF 体积加降噪渲染管线，pass 关系比普通 raymarch 复杂：

- Common：定义相机、采样、Fresnel、编码/解码、LEGO SDF primitive、brick 列表和颜色表。
- Cube A：构建 SDF volume，并把 TAA 历史也存进 cubemap。
- Buffer A：维护相机/太阳状态，做 primary ray、G-buffer、间接 diffuse 初始采样和历史重投影。
- Buffer B：追踪 noisy reflections 和 soft shadows，并做第一层 SVGF/大半径滤波。
- Buffer C：继续对反射、阴影和间接 diffuse 做 wavelet/SVGF 风格过滤。
- Buffer D：最后一层降噪与 composition，输出最终光照并更新 moments。
- Image：从 cubemap TAA 区域读取最终颜色，做 ACES filmic 和 gamma。

Common 的 LEGO 几何非常值得学习。`DFBrick` 不是一个简单 box：它包含圆形 stud、底部空洞、内部支撑线等细节；还有 `DFPanel`、`DFDoor`、`DFHandle`、`DFGrip`、`DFDisk`、斜坡、圆砖和墙板等部件。场景不是导入模型，而是 `BrickArray0/1` 中的 BRICK 数据驱动：每个 brick 有位置、方向、颜色索引和部件类型，Cube A 根据类型调用不同 SDF 函数。

Cube A 是性能关键。它把 3D 场景映射到 cubemap 的二维展开区域，按 `BuildFrames=7` 分批把 brick 注入 SDF volume。每一帧处理 32 个 brick，用 `MIN(Output.xy, vec2(distance, colorIndex))` 保存最近距离和颜色索引。后面还复制相邻层到 `Output.zw`，让 trilinear-like 采样只需要更少纹理读取。这样主渲染不必每条射线遍历所有 LEGO primitive，而是用 `SampleSDF` 查询预构建体积。

Buffer A 先在 y=0 的一行 texel 保存状态：鼠标、玩家视角、眼向量、玩家位置、太阳角和太阳方向，并保存上一帧/上上帧相机信息。WASD 和鼠标可移动视角，M/N 转太阳。渲染区里，它调用 `Trace(Pos, Dir)` 对 SDF volume 做 sphere tracing，输出距离、法线和材质颜色，同时对间接 diffuse 做一次随机半球采样。它还通过上一帧位置和法线做 weighted bilinear reprojection，把历史间接光混入当前帧，降低单样本噪声。

Buffer B 负责两个 noisy 量：软阴影和 glossy reflection。阴影不是硬 shadow ray，而是在太阳方向附近用 `SunCR` 抖动采样，得到遮挡距离 `ShadowLen`；反射方向用 Schlick/Fresnel 相关的 cone radius `RefCR` 抖动，得到反射颜色和距离。随后它使用 G-buffer 的深度、法线、颜色差和 moments/variance 做 SVGF 过滤，避免跨边界糊掉。

Buffer C 和 Buffer D 是 wavelet 式多级过滤。C 使用更大半径（如反射/阴影半径最大到 32）收集邻域，D 使用较小半径继续收敛并最终 composition。两者都会用法线一致性、深度平面距离、反射锥/太阳锥的几何关系来判断邻居是否可信。D 最后把直接光、间接 diffuse 和反射按 Schlick Fresnel 混合，写出压缩后的颜色和 moments。

Image pass 的注释直接说明了设计取舍：透明蓝面板本应透明，但为了编译时间没有完整实现；SDF volume 提升性能但降低几何质量并去掉 LEGO logo；SVGF 有三 pass，反射和阴影使用 wavelet filters；屏幕空间二次反弹默认开启，宏 `SecondBounce` 可切换成真正第二次射线。Image 自身只负责读取 Cube A 中 TAA 累积的最终颜色，并做 ACES 输出。

## 重写简介

这是一个把“LEGO SDF 场景”和“实时路径追踪降噪管线”结合起来的高级案例。它先把由程序 primitive 和 brick 列表描述的 LEGO 房间注入 cubemap SDF volume，再用 primary ray 生成 G-buffer、间接光、阴影和反射的 noisy 估计，之后通过历史重投影、SVGF、wavelet filter、TAA 和 ACES tone mapping 输出干净画面。它的学习价值在于完整展示：复杂几何加速、采样噪声来源、几何感知滤波和最终合成如何在 Shadertoy 多 pass 里协作。

## 教学拆解

### 1. 为什么用 LEGO 做降噪样本

LEGO 场景有大量硬边、凸点、重复小圆柱、彩色材质和室内遮挡。软阴影会被 stud 和墙体切碎，反射会在 glossy 表面产生噪声，间接光会在彩色积木之间互相染色。相比一个简单球体房间，它能更清楚地暴露 denoiser 是否跨边界、是否糊掉硬边、是否造成 ghosting。

### 2. SDF volume 解决什么问题

如果每条 ray 都直接遍历上百个 brick primitive，编译和运行都会很重。Cube A 用若干帧把所有 brick 的距离写进体积纹理，主渲染时 `SampleSDF` 只查 volume。代价是几何精度下降、颜色索引会在体素点插值导致 color bleeding，LEGO logo 等细节被牺牲。这个取舍非常典型：复杂程序几何可以先烘焙成加速结构，再让实时路径使用。

### 3. G-buffer 在 shader denoising 中的角色

Buffer A 输出的不只是颜色，而是距离、法线、材质/光照编码和历史相机状态。后面的滤波需要这些属性判断“邻居像素是不是同一个表面”。如果只按颜色模糊，stud 边缘、墙角和门框都会被抹掉；有了深度和法线，SVGF/wavelet 才能沿同一平面扩散噪声，而不是跨几何边界扩散。

### 4. 历史重投影如何降低采样噪声

间接光每帧只有少量随机样本，单帧必然很吵。Buffer A 把当前表面点投回上一帧屏幕空间，用 weighted bilinear 取历史光照，再按 confidence 混合。Cube A/Image 还保存最终 TAA 历史，用 Catmull-Rom 或 nearest 取上一帧并做 neighborhood clamp。重投影的本质是“把时间当作更多采样”，但代价是 disocclusion 和错误匹配会产生白色 ghosting，源码注释也明确承认这个问题。

### 5. SVGF 和 wavelet 的分工

SVGF 的关键是 moments 和 variance：高方差区域少信任邻域，低方差区域可以更大胆地滤波。Buffer B/C/D 对 indirect diffuse 使用法线、深度、颜色差和 variance 权重；对 reflection/shadow 使用更专门的 cone radius 和 hit distance 来决定滤波半径。也就是说，它不是一个统一 blur，而是给不同噪声来源定制不同的滤波规则。

### 6. 反射和软阴影为什么单独处理

Glossy reflection 的模糊范围与反射锥和 hit distance 有关；软阴影的模糊范围与太阳角半径和遮挡距离有关。两者都不能只按屏幕固定半径滤波。代码把这些几何量转换成屏幕空间半径，再在邻域里验证 hit point 是否落在同一反射/阴影 cone 内。这个思路很值得复用：滤波半径应来自采样分布本身，而不是拍脑袋定一个像素值。

### 7. 为什么最终 Image 很薄

大型渲染 pipeline 的最终 pass 应该尽量只做 display。这里 Image 只从 cubemap 中读取 TAA 后颜色，做 ACES filmic 和 gamma。这样前面的 buffer 可以被分别调试：先看 SDF volume，再看 G-buffer，再看 noisy lighting，再看 denoised lighting，最后看 tone mapped image。

## 可复用技巧

- 复杂程序 SDF 可以先写入 volume/cubemap，加速后续 sphere tracing。
- 用固定 texel 保存相机、太阳和历史相机状态，能支撑重投影和交互移动。
- Denoiser 必须依赖 G-buffer 属性：深度、法线、材质/颜色和 motion/reprojection。
- 间接光适合 SVGF/moments/variance，反射和软阴影适合按 cone/hit distance 的 wavelet filter。
- TAA 需要 neighborhood clamp，否则重投影历史容易在遮挡变化处拖影。
- 把 Image pass 保持为 tone mapping，有助于逐层调试复杂 pipeline。

## 局限

- 当前本地预览失败，需要跑完 Cube A BuildFrames、cubemap 兼容和多 buffer 历史才能验证最终画面。
- SDF volume 是近似加速结构，带来几何质量下降、颜色 bleeding 和 LEGO logo 缺失。
- 透明窗没有完整实现，蓝色面板并非真正物理透明。
- 这是降噪架构学习样本，不适合直接当作高保真 LEGO 模型资源。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：路径追踪/降噪主题的高价值样本；自动预览未完成 cubemap volume 构建。
- Pass / 状态结构：Common 定义 LEGO SDF 和采样工具；Cube A 构建 SDF volume 与 TAA 历史；Buffer A 做状态、primary ray、G-buffer 和间接光重投影；Buffer B/C/D 做反射、阴影、SVGF/wavelet 降噪和合成；Image 做 ACES/gamma。
- 资源判断：没有 mesh 模型；cubemap 是 SDF volume / TAA 存储和 previz 输入，主体几何由程序 primitive 与 brick 数组生成。
- 当前预览问题：cubemap 六面资源有部分 404，且自动截图未完整跑 BuildFrames 和历史反馈，黑屏不代表源码无效。
- 教学定位：放入“路径追踪降噪 / SDF 加速结构 / TAA 与 SVGF / shader 渲染管线工程”章节。

## 质量审计记录

审计结论：这篇应归入 multi-pass SDF-volume rendering pipeline / LEGO procedural geometry / TAA-SVGF-wavelet denoising capstone。它是管线工程教材，不是普通静态 SDF 小场景。

教学手册中建议按数据流讲：Common 定义 LEGO primitive、brick 数组、颜色表和采样工具；Cube A 在 `BuildFrames=7` 内分批把 brick 注入 cubemap SDF volume，并把后续 TAA 历史也存进 cubemap；Buffer A 维护相机/太阳状态，做 primary ray、G-buffer、间接 diffuse 单样本和历史重投影；Buffer B/C/D 分别对反射、软阴影和 indirect diffuse 做 SVGF/moments/wavelet 过滤；Image pass 只读取 TAA 后颜色并做 ACES/gamma。最重要的学习点是：G-buffer 属性、历史重投影和几何感知滤波如何合作保边降噪。

质量边界：源码未见明确许可证。metadata 中 cubemap 既是预览输入也是 SDF volume/TAA 存储通道，keyboard 参与相机和太阳交互；主体不是 mesh 模型，而是程序 primitive 和 brick list。蓝色面板在源码注释中明确没有完整透明实现，本地截图必须跑完 cubemap 构建和多帧历史才有代表性。
