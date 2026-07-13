# Screen Space Horizon GI

```yaml
id: dsGBzW
name: Screen Space Horizon GI
author: Mathis
source_url: https://www.shadertoy.com/view/dsGBzW
local_folder: assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI
thumbnail: assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI/thumbnail.jpg
render_sample: artifacts/render-samples/dsGBzW-Screen_Space_Horizon_GI.png
deep_status: reviewed_visual_and_code_screen_space_horizon_gi
```

## 简介

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。学习价值在于“如何从屏幕空间 G-buffer 近似可见性积分”，以及这种方法为什么快、为什么有屏幕外信息缺失。

## 视觉理解

缩略图是一个暗室内测试场景：橙色穿孔墙、绿色发光地板块、白色/黄色/蓝色发光竖窗、桌椅和墙面共同构成一个小型光照实验台。画面重点是彩色发光面在周围墙体和物体上的间接串色，不是建模复杂度。它更像 GI 算法验证房间，而不是最终美术场景。

## 代码理解与教学拆解

### 当前代码阅读

这是多 pass 屏幕空间 GI 实验。Common 中定义解析盒体求交、场景 `Trace`、颜色/法线打包、TBN 工具和室内测试场景；场景包括地板、窗、墙、桌子、盒子、发光平面、穿孔墙/地毯等。Buffer A 是 G-buffer 和相机状态，前几个 texel 保存 mouse、eye angles、eye vector、player position、sun direction、上一帧 eye/position；其他像素写材质/发光、法线和深度。

Buffer B 是核心 horizon tracing。它在屏幕空间沿 4 个 hemi-horizon 方向采样，每个方向走最多 32 步。对每个样本，它根据当前点与样本点在 view space 中的相对高度/切向距离计算一个角度区间，把这个区间编码成 32 bit bitmask；只有 `SBitMask & (~BitMask)` 代表的新可见角度才贡献入射光。这样同一方向上被前景遮住的更远样本不会重复贡献。

Buffer C 做 temporal accumulation 和空间 denoise。它把当前点重投影到上一帧 G-buffer，按位置、法线和深度给历史样本加权；再对当前 Buffer B 的 horizon GI 做自适应 3x3 邻域滤波；最后按累计帧数平均到最多 64 帧。Buffer D 只是复制 G-buffer 给下一帧重投影使用。Image pass 做 ACES/film tonemap 输出。

### 教学拆解

### 1. 它不是 ray tracing，也不是 LPV

Path tracing 需要发随机世界空间 ray；LPV 需要体素光照缓存。Screen Space Horizon GI 只看当前屏幕上的 G-buffer。它沿屏幕方向采样邻近像素，把这些像素看成可能贡献间接光的可见表面。可见性完全来自屏幕空间深度/法线，所以它很快，也天然看不到屏幕外物体。

### 2. G-buffer 是算法的世界

Buffer A 写每个像素的 material/emissive、normal、depth，还保存相机状态。后续 GI 不再访问原始解析场景，而是把 G-buffer 当作可见世界。若 G-buffer 暗、法线错或历史 state 错，后续 horizon 和 temporal 都会错。

### 3. Horizon bitmask 解决重复遮挡

沿某个屏幕方向采样时，近处样本可能已经遮住一段角度范围。源码用 32 个 bit 表示半个 horizon 的角度区间。新样本贡献前先计算 `SBitMask`，再和已有 `BitMask` 做差集；只有新露出的角度才加光。这个技巧让每个 texture fetch 都有机会贡献光，同时避免后面的样本反复累加同一段可见角。

### 4. 多反弹来自上一帧/当前累计结果

Buffer B 采样的是 G-buffer 里已编码的光照/材质信息，而 Buffer C 又把结果累积回历史。随着帧数增加，亮面反弹会被保留下来并继续参与后续采样，形成多反弹近似。它不是严格解 rendering equation，但能在室内测试场景中产生明显彩色串光。

### 5. Temporal denoise 是必需组件

每帧只采有限方向和有限步数，噪声很高。Buffer C 先根据上一帧相机重投影，验证位置/法线/深度，再结合当前帧空间邻域做 denoise。源码注释也指出动态场景需要更好的 denoiser，这说明算法的可见性积分只是半个系统，稳定输出还依赖重投影与滤波。

### 6. 适合对照学习的误差

它会漏掉屏幕外光源和遮挡，边缘/遮挡变化处容易 history 错配，薄物体和快速运动会闪。和 Path traced GI、LPV 对照看：它最依赖屏幕可见信息，最适合后处理式实时近似，但不是完整场景 GI。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。学习价值在于“如何从屏幕空间 G-buffer 近似可见性积分”，以及这种方法为什么快、为什么有屏幕外信息缺失。

学习要点：
- 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。
- G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。
- 重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。
- 暗场景加彩色发光面适合验证多次反弹是否生效。

练习方向：
- 第一阶段只实现 Buffer A G-buffer。分别预览 packed material/emissive、normal、depth、position reconstruction 和相机状态 texel，确认 GI 后续 pass 读到的是稳定屏幕空间数据。
- 第二阶段在 Buffer B 只开一个屏幕方向的 horizon trace。用颜色显示每个样本的屏幕位置、深度差、遮挡角度区间和 32-bit `BitMask` 的新增可见部分，先理解 bitmask 如何避免重复累加同一角度。
- 第三阶段扩展到 4 个方向、32 步。比较“bitmask 去重遮挡”和“朴素累加所有样本”的漏光、过亮、边缘噪声和性能差异，记录 horizon 近似对墙角、薄物体和洞口的行为。
- 第四阶段实现 Buffer C 的上一帧重投影。按 position、normal、depth 做 history rejection，再叠加 3x3 bilateral denoise；分别输出 history weight、rejection mask、单帧 GI 和累积 GI，定位拖影和错配。
- 第五阶段搭测试场景。用暗室、彩色发光面、穿孔墙、薄物体、移动相机和屏幕外光源测试，专门观察屏幕外信息缺失、边缘 history 错配、间接光串色和薄片漏光。
- 最后与 path tracing 对照：本例速度来自只看屏幕已有 G-buffer 和历史帧，代价是屏幕外光源、遮挡和历史错误不可避免。教学页应同时展示 Buffer B 单帧噪声、Buffer C 累积降噪和最终 Image。

### 学习拆解与前端展示补充

- 增加 G-buffer world panel。分屏显示 material/emissive、normal、depth、reconstructed position、camera state texels 和上一帧重投影坐标，明确后续 GI 只依赖屏幕可见数据。
- 做 horizon-bitmask visualizer。沿一个屏幕方向展开 32 步采样，逐步显示 sample depth、horizon angle interval、`SBitMask`、已有 `BitMask`、新增可见 bit 和累计入射光。
- 建 temporal-denoise lab。输出 single-frame horizon GI、history reprojection、position/normal/depth rejection mask、3x3 bilateral filter、frame count 和 64 帧累计结果。
- 做 failure-case gallery。用屏幕外光源、薄物体、穿孔墙、快速相机、遮挡边缘和暗室彩色发光面展示漏光、缺失、拖影和过度累积。
- 前端展示建议：提供 BufferA/B/C/D/Image pass split、direct-only vs horizon-GI toggle、bitmask step scrubber、history rejection overlay、accumulation frame slider、path-tracing comparison note、keyboard/mouse interaction badge 和“屏幕空间 GI 快速近似非完整世界空间全局光照”提示。

## 其他信息

### 可复用技巧

- 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。
- G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。
- 重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。
- 暗场景加彩色发光面适合验证多次反弹是否生效。
- 用穿孔墙、彩色发光面和薄物体可以快速暴露屏幕空间 GI 的漏光、遮挡和 history 问题。

### 局限

- 屏幕空间方法看不到屏幕外几何，遮挡和间接光有天然缺失。
- 注释也说明动态场景需要更好的 denoiser，当前只是简单时域累积。
- 本地截图偏暗，适合作为算法验证，不适合作为最终视觉风格样本。
- Horizon 在屏幕空间按直线采样，真实世界中的 horizon 形状可能更复杂。
- 依赖 G-buffer 精度和法线/深度打包，压缩误差会直接影响 GI 稳定性。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 200 深读、keyboard/mouse 交互、screen-space GI、多 pass 反馈和暗预览；需要补 G-buffer/horizon/temporal pass 的精确分工。
- Pass / 状态结构：Common 定义解析 scene、TBN、颜色/法线/深度打包和 `Trace`。Buffer A 是 G-buffer 与相机状态，前几个 texel 存 mouse/eye/position/sun direction/angles，读取 keyboard 控制 speed 和参数，其他像素写 material、normal、depth，并做上一帧 camera state reproject。Buffer B 对 G-buffer 做 horizon tracing，沿多个屏幕方向采样，用 32-bit bitmask 表示可见 horizon 区间，只对新增可见角累加入射光。Buffer C 从 Buffer D 读取上一帧 history，按位置/法线/深度权重做 temporal accumulation 和 3x3 bilateral denoise。Buffer D 复制 G-buffer；Image 读取 GI 结果做输出。
- 资源判断：没有模型、贴图或音频资源；所有几何和光源都是程序测试场。真实依赖是 keyboard/mouse 状态、多个 feedback buffer 和稳定的历史帧。
- 预览边界：默认截图偏暗且不覆盖交互相机/参数；要看算法效果，应比较 direct-only、horizon trace、temporal accumulation 的分阶段输出。
- 教学定位：放入“屏幕空间 GI / Horizon Integral / Bitmask Visibility / Temporal Denoise”章节；后续导出 Buffer A/B/C/Image 对比和 keyboard 参数切换样例。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“屏幕空间 GI / G-buffer / horizon visibility bitmask / temporal denoise / keyboard-mouse interaction”。不归入 path tracing；它虽然做 global illumination 近似，但没有世界空间随机路径采样、Monte Carlo bounce 或 progressive path tracer 结构。
- 源码证据：Common 的 `Trace` 只服务于程序测试场和 G-buffer 生成；GI 主体在 Buffer B 读取 Buffer A 的屏幕空间属性，沿屏幕方向走样本，把样本遮挡角度写入 32-bit `BitMask`，用 `CountBits(SBitMask & (~BitMask))` 只累加新可见 horizon 区间。
- 多 pass 重点：Buffer A 写材质/发光、法线、深度和相机状态；Buffer B 做 horizon light gathering；Buffer C 做上一帧重投影、空间 denoise 和最多 64 帧累积；Buffer D 保存上一帧 G-buffer；Image 只做 ACES/gamma 输出。
- 运行与预览：不依赖外部媒体资源。默认静帧偏暗会低估间接光效果，教学截图应同时展示 Buffer B 的单帧噪声、Buffer C 的累积降噪和最终 Image。
- 学习拆法：先解释 G-buffer 里存的 packed color/normal/depth，再解释 horizon bitmask 如何近似遮挡，最后对比 path tracing 的差异：本例速度来自“只看屏幕已有信息”，代价是屏幕外光源、遮挡和历史错配不可避免。
