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

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f缓冲区A(像素, 上一帧A, 上一帧C, 键盘鼠标):
    如果 像素属于状态行: 返回 f更新相机当前状态与上一帧状态(上一帧A, 键盘鼠标)
    相机射线 = f生成世界空间射线(f读取相机状态(上一帧A), 像素); [1] 命中 = f解析场景最近求交(相机射线)
    如果 命中为发光面: 返回 (f打包辐亮度(f去除发光标记(命中颜色) / 10), -1, f打包法线(命中法线), 射线深度)
    如果 命中为普通面: 当前点与属性 = f重建世界点并打包材质法线深度(命中)
    如果 普通面可投回上一帧屏幕: 历史辐亮度, 权重 = f四点验证采样(上一帧A, 上一帧C)
    普通面.x = 权重有效 ? f打包辐亮度(历史辐亮度 / 10) : 0
    如果 未命中: 返回 (0, -2, 0, 100000)
函数 f缓冲区B(像素, 当前帧A):
    如果 帧号 <= 1 或像素在一像素边框外: 返回 0
    属性 = f读取(当前帧A, 像素)
    如果 属性为普通面:
        对 4 个按帧抖动的屏幕方向:
            可见角掩码 = 0; 屏幕步距 = 1
            最多循环 32 次:
                采样点 = 像素 + 屏幕方向 * 屏幕步距; 屏幕步距 += f最大值(1, 屏幕步距 * 随机步长系数)
                如果采样点越界: 结束当前方向
                邻居属性 = f读取(当前帧A, 采样点)
                如果邻居是天空: 继续循环
                邻居点与邻居法线 = f从深度重建视空间几何(邻居属性)
                [2] 样本角段 = f量化半地平线角段(当前点, 邻居点, 当前法线, 32)
                新可见角 = 样本角段 且 非 可见角掩码
                入射光 += f角覆盖加权(新可见角, 邻居属性.x, 邻居法线)
                可见角掩码 = 可见角掩码 或 样本角段
    否则: 入射光 = f解包辐亮度(属性.x) * 10
函数 f缓冲区C(像素, 当前帧A, 当前帧B, 上一帧C, 上一帧D):
    如果 帧号 <= 1 或像素越界: 返回 0
    属性 = f读取(当前帧A, 像素)
    如果 属性.y <= -0.5: 返回 (f解包辐亮度(属性.x) * 10, 计数1)
    当前几何 = f从A重建世界点法线材质()
    [3] 历史颜色与计数 = f重投影四点验证(上一帧D, 上一帧C, 当前几何)
    半径 = 历史计数 < 4 ? 2 : 1; 新入射光 = f双边邻域过滤(当前帧A, 当前帧B, 半径)
    [4] 返回 ((历史颜色 * 历史计数 + 新入射光 * 当前材质) / (历史计数 + 1), f最小值(64, 历史计数 + 1))
函数 f缓冲区D(像素, 当前帧A): 返回 f读取(当前帧A, 像素)
函数 f图像输出(像素, 当前帧C): 返回 f伽马校正(fACES(f最大值(0, f读取(当前帧C, 像素).rgb)))
```

### 逻辑梳理

1. Buffer A 的状态行从自身上一帧读取鼠标、视线和位置，并把当前/上一帧相机状态保存在前 9 个纹素；画面区则为每个像素生成世界空间射线。
2. Buffer A 每像素只调用一次 Common 的解析 `Trace`，把最近平面、盒体或程序裁剪平面编码为 G-buffer：普通面是历史辐亮度、材质、世界法线、射线深度，发光面与天空分别用 `.y=-1`、`.y=-2` 标记。
3. 普通面的世界点会投回上一帧相机；Buffer A 用上一帧 A 验证位置/法线，再从上一帧 C 取得已累积光，写回当前 A 的 `.x`，因此后续 horizon 能再次采到旧帧反弹光。
4. Buffer B 读取当前 A，在视空间中沿 4 个屏幕方向各走最多 32 步；每个邻居深度重建为视空间点，32 位掩码只让此前未覆盖的半地平线角段贡献辐亮度。
5. Buffer C 同时读取当前 A、当前 B、上一帧 C 和上一帧 D：D 提供上一帧几何验证，C 提供上一帧颜色与计数；重投影失败或越界时该像素从零历史重新开始。
6. Buffer C 对单帧 GI 做几何感知空间过滤：历史计数 0 到 3 时用半径 2 的 5×5 窗，之后用半径 1 的 3×3 窗，再乘当前材质并按计数平均，计数最多 64。
7. Buffer D 在本帧末复制当前 A，供下一帧 C 使用；Image 只采当前 C 的 RGB，做 ACES 与指数 0.45 的显示变换。前两帧 B/C 为零，屏幕外或历史无效的数据不会回填世界空间信息。

### 关键算法

**1. 解析场景 G-buffer 与历史辐亮度注入。** [`buffer_a.glsl`](../../../assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI/buffer_a.glsl) 对画面像素调用一次 [`Trace`](../../../assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI/common.glsl)。它不是 [公共逻辑::SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的 sphere tracing：`Trace(P,D,Time)` 直接比较平面、解析盒面和程序裁剪平面的最近正交点，唯一循环是 5 组地板条，既没有命中阈值，也没有最大步数或收敛条件；参数 `Time` 实际未读取。普通面通道为 `(packed 上一帧累积辐亮度/10, packed albedo, packed world normal, ray depth)`；发光面先用 `C.x>1` 识别，再把红通道减去标记 1，写成 `(packed ((C.x-1,C.y,C.z)/10),-1,packed normal,depth)`；天空为 `(0,-2,0,100000)`。有效重投影调用一次 `ManualBilinear`，内部 4 次 `SampleMB` 各读上一帧 A 的几何和上一帧 C 的颜色，共 8 次纹理读取；平面距离需小于 `0.01`、法线点积需大于 `0.9`，混合权重低于 `0.01` 或打包结果非有限时写零。状态行还保存当前与上一帧视线/位置，但维护的太阳状态没有进入 `Trace`；`Speed`、多个 `CurrentFrame/SSOffset` 也是无效果变量。

**2. 32 位半地平线可见角积分。** [`buffer_b.glsl`](../../../assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI/buffer_b.glsl) 先把当前点、法线和邻居点都变换到视空间，再计算

```text
高度 = dot(n_v, s - p) - 0.001
切向距离 = length((s - p) - 高度 * n_v)
a1 = atan(高度, 切向距离)
a2 = atan(高度 - 0.03 * max(1, 0.07 * d), 切向距离)
```

其中 `p,s` 是当前与邻居视空间位置，`n_v` 是当前视空间法线，`d` 是更新后的屏幕步距；`[a2,a1]` 被量化到半球的 32 个 bit。`SBitMask & (~BitMask)` 只保留新露出的角段，贡献还乘邻居 `.x` 辐亮度、余弦平方角积分差和邻居法线朝向的平方根。四个方向的起始角由 4×4 像素相位和帧号抖动；每方向固定预算 32，步距系数在约 `0.15..0.30`，只在屏幕越界时提前停止，不会因掩码已满停止。完整上限是 4×32=128 次邻居 G-buffer 读取，加位置、视线和中心属性 3 次，共 131 次 Buffer A 读取；结果没有除以方向数。天空样本跳过，发光面和普通面都可供光。

**3. 几何验证的时间重投影与自适应空间滤波。** [`buffer_c.glsl`](../../../assets/love-top-1000/000268-dsGBzW-Screen_Space_Horizon_GI/buffer_c.glsl) 用当前世界点投到上一帧相机，再以 4 个上一帧 D 样本验证几何、4 个上一帧 C 样本取历史颜色；另读 D 的上一帧位置和视线，所以有效重投影是 6 次 D 与 4 次历史 C 读取。越界或总权重低于 `0.01` 时 `LastPixel=0`，没有屏幕外替代值。注释称“bilateral 3x3”，实现却在历史计数小于 4 时令 `NewRadius=2`，实际遍历 5×5：最多读 25 次当前 A，并在跳过中心后读 24 次当前 B，另有 1 次中心 B；稳定后则是 9 次 A、8 次邻居 B 和 1 次中心 B。连同当前状态/属性，几何像素在有效历史下的整 Pass 上限约为低历史 63 次、稳定历史 31 次纹理读取。邻域位置判据使用带符号的 `dot(...)<0.01`，不同于重投影的 `abs(dot(...))<0.01`，因此它不是严格对称的平面距离测试。

**4. 有限历史平均形成“多反弹”反馈。** 当前单帧入射光先乘当前材质，再按

```text
C_t = (C_(t-1) * w_(t-1) + L_t * rho_t) / (w_(t-1) + 1)
w_t = min(64, w_(t-1) + 1)
```

写入 Buffer C；`C_(t-1)` 是重投影历史，`w` 是样本计数，`L_t` 是 Buffer B 的 horizon 入射光，`rho_t` 是当前 packed 材质解码值。下一帧 A 又把 `C_t` 注入普通面的 `.x`，于是链路是“上一帧 C → 当前 A → 当前 B → 当前 C”，屏幕可见表面能递归传播更多跳光。它不是每像素随机路径积分：每像素每帧只有一组四方向 horizon 估计，没有 bounce 循环、Russian roulette 或路径吞吐量；64 只是时间平均计数。相机运动没有全局清空，位置/法线拒绝按像素局部重置；前两帧、越界和拒绝历史均从零开始。Buffer D 每像素固定 1 次 A 读取，Image 固定 1 次 C 读取；Buffer B 元数据声明的自反馈通道 1 和 Image 声明的 A/B 通道都未被 GLSL 采样。

### 难点效果怎样形成

彩色间接光来自四层接线，而不是一次“GI 采样”：解析 G-buffer 提供可重建的几何；半地平线 bitmask 让近处遮挡角覆盖远处重复角；上一帧 C 注入 A 使已着色表面继续成为后续辐亮度来源；重投影与 5×5/3×3 过滤压低每帧方向抖动。稳定性依赖上一帧 D 的几何验证，但所有信息仍限于当前或历史中曾经可见的屏幕表面，屏幕外光源、背面和新显露区域没有世界空间补偿。

可执行删层验证有三条。把 `SBitMask & (~BitMask)` 改成 `SBitMask`，房间和洞口仍会被照亮，但远处样本会重复累计已被近处覆盖的角段，结果明显过亮并在薄墙处漏光；把 Buffer A 普通面的 `Output.x` 固定为零，发光窗到表面的首跳串色仍在，多帧表面再发光形成的后续反弹会消失；禁用 Buffer C 的上一帧 C/D，只保留当前 B，几何与彩色光源仍在，但四方向相位随帧变化会产生强烈闪烁，暗部最明显。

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

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个基于屏幕空间 horizon integral 的多反弹 GI shader。它先生成 G-buffer，再沿屏幕方向用 32-bit bitmask 累积可见 horizon 角度贡献，最后通过重投影、双边/自适应空间滤波和时域累积降噪，在动态室内场景中展示彩色间接光。读者应把它放在 `Screen Space Horizon GI -> Radiance Cascades 3D -> Light Propagation Volume -> Path traced GI` 的对照线上：同样追求间接光，但数据可见性、缓存位置和误差边界完全不同。

学习要点：
- 屏幕空间 GI 可以把 horizon 可见性压缩成 bitmask，降低重复遮挡计算。
- G-buffer、horizon trace、temporal accumulation、display 的 pass 分工很清晰。
- 重投影采样需要同时比较深度/位置和法线，避免把旧帧混错。
- 暗场景加彩色发光面适合验证多次反弹是否生效。
- `Output.w` 作为历史样本数控制 denoise 半径，说明 temporal accumulation 不只是颜色混合，还会改变后续滤波策略。
- 它的边界来自屏幕空间：看不见的表面不会参与 horizon，屏幕外光源和遮挡缺失是算法性质，不是实现 bug。

练习方向：
- 第一阶段只实现 Buffer A G-buffer。分别预览 packed material/emissive、normal、depth、position reconstruction 和相机状态 texel，确认 GI 后续 pass 读到的是稳定屏幕空间数据。
- 第二阶段在 Buffer B 只开一个屏幕方向的 horizon trace。用颜色显示每个样本的屏幕位置、深度差、遮挡角度区间和 32-bit `BitMask` 的新增可见部分，先理解 bitmask 如何避免重复累加同一角度。
- 第三阶段扩展到 4 个方向、32 步。比较“bitmask 去重遮挡”和“朴素累加所有样本”的漏光、过亮、边缘噪声和性能差异，记录 horizon 近似对墙角、薄物体和洞口的行为。
- 第四阶段实现 Buffer C 的上一帧重投影。按 position、normal、depth 做 history rejection，再叠加 3x3 bilateral denoise；分别输出 history weight、rejection mask、单帧 GI 和累积 GI，定位拖影和错配。
- 第五阶段搭测试场景。用暗室、彩色发光面、穿孔墙、薄物体、移动相机和屏幕外光源测试，专门观察屏幕外信息缺失、边缘 history 错配、间接光串色和薄片漏光。
- 最后与 path tracing 对照：本例速度来自只看屏幕已有 G-buffer 和历史帧，代价是屏幕外光源、遮挡和历史错误不可避免。教学页应同时展示 Buffer B 单帧噪声、Buffer C 累积降噪和最终 Image。

前端展示建议：
- 增加 G-buffer world panel。分屏显示 material/emissive、normal、depth、reconstructed position、camera state texels 和上一帧重投影坐标，明确后续 GI 只依赖屏幕可见数据。
- 做 horizon-bitmask visualizer。沿一个屏幕方向展开 32 步采样，逐步显示 sample depth、horizon angle interval、`SBitMask`、已有 `BitMask`、新增可见 bit 和累计入射光。
- 建 temporal-denoise lab。输出 single-frame horizon GI、history reprojection、position/normal/depth rejection mask、3x3 bilateral filter、frame count 和 64 帧累计结果。
- 做 failure-case gallery。用屏幕外光源、薄物体、穿孔墙、快速相机、遮挡边缘和暗室彩色发光面展示漏光、缺失、拖影和过度累积。
- 提供 BufferA/B/C/D/Image pass split、direct-only vs horizon-GI toggle、bitmask step scrubber、history rejection overlay、accumulation frame slider、path-tracing comparison note、keyboard/mouse interaction badge 和“屏幕空间 GI 快速近似非完整世界空间全局光照”提示。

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
