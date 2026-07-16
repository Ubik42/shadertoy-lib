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

输入
    当前像素：二维位置，像素空间
    屏幕尺寸、时间、帧号：运行条件
    鼠标与键盘：当前帧交互输入
    Buffer A_上一帧：相机状态与上一帧 G-buffer
    Buffer C_上一帧：上一帧累积辐亮度 RGB 与样本计数 A
    Buffer D_上一帧：上一帧 G-buffer 副本

输出
    最终颜色：RGBA，显示空间，alpha=1

核心数据
    相机状态：Buffer A 首行固定纹素，保存当前/上一帧位置与视线
    G-buffer：Buffer A；x=打包历史辐亮度/10，y=打包材质或 -1 发光面/-2 天空，z=打包世界法线，w=射线深度
    单帧入射光：Buffer B 的线性 RGB，来自当前帧屏幕空间地平线积分
    累积光照：Buffer C 的 RGBA；RGB=线性辐亮度，A=样本计数 1..64

Pass/模块依赖
    Buffer A_当前帧 <- Buffer A_上一帧 + Buffer C_上一帧 + 当前键盘鼠标
    Buffer B_当前帧 <- Buffer A_当前帧；声明的 Buffer B_上一帧未采样
    Buffer C_当前帧 <- Buffer A_当前帧 + Buffer B_当前帧 + Buffer C_上一帧 + Buffer D_上一帧
    Buffer D_当前帧 <- Buffer A_当前帧
    Image_当前帧 <- Buffer C_当前帧；声明的 Buffer A/Buffer B 输入未采样

顶层流程
    如果 当前像素位于 Buffer A 状态行:
        Buffer A_当前帧 = f更新相机状态纹素(Buffer A_上一帧, 鼠标, 键盘, 时间)
    否则:
        相机射线 = f由相机状态生成世界射线(Buffer A_上一帧, 当前像素)
        [1] 最近命中 = f解析求交场景一次(相机射线)；无步进循环，时间参数未使用
        如果 命中发光面: Buffer A_当前帧 = (打包辐亮度, -1, 打包法线, 深度)
        否则如果 命中普通面:
            世界点 = 射线起点 + 射线方向 * 深度 + 法线 * 0.0001
            历史辐亮度 = f从上一帧几何验证并重投影光照(世界点, 法线, Buffer A_上一帧, Buffer C_上一帧)
            Buffer A_当前帧 = (打包(有效历史辐亮度/10), 打包材质, 打包法线, 深度)
        否则: Buffer A_当前帧 = (0, -2, 0, 100000)

    如果 帧号 <= 1 或当前像素不在一像素内边框: Buffer B_当前帧 = 0
    否则如果 Buffer A_当前帧表示普通面:
        [2] Buffer B_当前帧 = f积分四向半地平线(Buffer A_当前帧, 当前像素, 帧号)
    否则: Buffer B_当前帧 = 解包(Buffer A_当前帧.x) * 10

    如果 帧号 <= 1 或当前像素越界: Buffer C_当前帧 = 0
    否则如果 当前 G-buffer 是天空或发光面:
        Buffer C_当前帧 = (解包(Buffer A_当前帧.x) * 10, 计数=1)
    否则:
        [3] 历史颜色计数 = f按上一帧几何重投影累积光(Buffer D_上一帧, Buffer C_上一帧, 当前世界点与法线)
        空间半径 = 历史颜色计数.a < 4 ? 2 : 1
        当前入射光 = f按平面与法线过滤邻域(Buffer A_当前帧, Buffer B_当前帧, 空间半径)
        [4] Buffer C_当前帧.rgb = (历史颜色计数.rgb * 历史颜色计数.a + 当前入射光 * 当前材质) / (历史颜色计数.a + 1)
        Buffer C_当前帧.a = min(64, 历史颜色计数.a + 1)

    Buffer D_当前帧 = Buffer A_当前帧
    最终颜色 = (pow(fACES(max(0, Buffer C_当前帧.rgb)), 0.45), 1)

关键子过程
    函数 f积分四向半地平线(G-buffer_当前帧, 当前像素, 帧号) -> 线性RGB:
        入射光 = 0
        对 4 个按像素相位与帧号抖动的屏幕方向:
            已遮挡角段 = 32位零掩码；屏幕距离 = 1
            最多循环 32 次:
                采样像素 = 当前像素 + 方向 * 屏幕距离
                屏幕距离 += max(1, 屏幕距离 * 随机系数)
                如果 采样像素越界: 结束当前方向
                如果 邻居是天空: 继续当前循环
                邻居点与法线 = f由深度重建视空间几何(邻居 G-buffer)
                新露出角段 = f量化角区间为32位掩码(当前点, 邻居点, 当前法线) 且 非已遮挡角段
                入射光 += f按新角覆盖和邻居朝向加权辐亮度(新露出角段, 邻居属性)
                已遮挡角段 |= 新露出角段
        返回 入射光；掩码全满不会提前停止，也不除以4个方向
```

### 逻辑梳理

一句话心智模型：先把可见表面和上一帧光照装进 G-buffer，再沿屏幕四向统计未被遮挡的角段，最后用几何重投影与空间滤波把单帧入射光变成可反馈的多帧间接光。

1. **维护相机与生成世界射线。** Buffer A 的首行从自身上一帧更新鼠标、视线和位置状态；画面区读取这些状态，为当前像素生成世界空间射线。太阳状态虽被维护，但场景求交和照明没有消费它，`Speed` 等局部量也不影响结果。
2. **编码当前可见表面。** 每个画面像素只调用一次解析 `Trace`，比较平面、盒面和程序裁剪面的最近交点，产出材质、法线和深度 G-buffer；它没有 SDF 步进或收敛条件，传入的时间也未使用。发光面和天空用负材质标记，使后续 Pass 能走不同路径。
3. **把旧光注入当前表面。** 普通面世界点投回上一帧相机，上一帧 A 的位置与法线验证四个邻居，再从上一帧 C 取得累积辐亮度。有效结果写入当前 A.x，供下一步把旧帧反弹光当作屏幕邻居光源；越界、低权重或非有限打包值都写零。
4. **积分当前帧半地平线。** Buffer B 消费当前 A，在视空间沿四个抖动屏幕方向各走最多 32 步，用 32 位掩码只累计新露出的角段，产出单帧入射光。路径越界会结束当前方向，天空会跳过，但掩码全满不会提前停止；直线屏幕路径也不等于真实世界地平线。
5. **重投影累积历史。** Buffer C 用上一帧 D 验证位置和法线，再从上一帧 C 读取颜色与计数，产出当前像素可接受的历史。投影越界或验证失败时历史归零，因此该像素从新样本重新开始，而不是用邻近世界点补洞。
6. **按历史成熟度过滤新光。** 历史少于 4 帧时，当前 A/B 在半径 2 的 5×5 邻域过滤；之后缩为半径 1 的 3×3 邻域。过滤判据消费平面距离和法线，产出较稳定的新入射光，但源码的邻域平面测试没有取绝对值，并非对称距离判断。
7. **形成反馈并显示。** 新入射光乘当前材质后与历史按计数平均，计数封顶 64；下一帧又经 C→A→B→C 链路继续传播，所以得到有限历史的多跳屏幕空间 GI，而不是路径追踪反弹循环。D 复制当前 A 供下一帧验证，Image 只读取当前 C 并做 ACES 与 0.45 次幂；前两帧 B/C 保持为零。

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
