# Jupiter and Io

```yaml
id: XXjSRc
name: Jupiter and Io
author: edziewanowski
source_url: https://www.shadertoy.com/view/XXjSRc
local_folder: assets/love-top-1000/000199-XXjSRc-Jupiter_and_Io
render_sample: artifacts/render-samples/XXjSRc-Jupiter_and_Io.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。

## 视觉理解

截图是红橙色的 Jupiter 占据大半画面，右上有小卫星 Io 经过边缘，背后是红色星尘和暗星空。Jupiter 表面有流动的云带和漩涡，光照来自右上，星球边缘有暖色大气辉光。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::单位方向的球面经纬映射
引用 公共逻辑::规则球体的表面边缘与背景分流
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒
    当前帧号：整数，首帧为0
    Buffer A 上一帧：采样器，RGB=历史云图，A=分辨率种子
    重复噪声纹理：外部采样器，Buffer A 通道0
    Buffer A 通道2纹理：外部采样器，已绑定但源码未读取
    Io、星点、星云纹理：外部采样器，Image 通道2、1、3
输出
    Buffer A 当前帧：RGBA 状态，RGB=反馈云图，A=当前分辨率种子
    Buffer B 当前帧：RGBA 瞬时锐化云图，A=1
    最终颜色：RGBA，广告牌木星、Io、背景与暖色覆盖层，A=1
核心数据
    木星反馈状态：Buffer A 跨帧读写；首帧或种子变化时重置
    方形循环坐标：二维位置，按屏幕短边归一化后 fract，范围0..1
    反馈速度：二维偏移，纹理坐标/帧，由两组旋转噪声梯度和纬向漂移组成
    木星/Io 圆盘记录：xyz=屏幕圆盘恢复的近似球面或球外 halo 坐标，w=内外遮罩
Pass/模块依赖
    Common：内嵌两张16x16木星调色表，并提供 simplex noise 与坐标扰动函数
    Buffer A 当前帧读取噪声纹理和 Buffer A 上一帧；通道2虽绑定但未使用
    Buffer B 当前帧读取 Buffer A 当前帧，不读取上一帧
    Image 当前帧读取 Buffer B 当前帧及 Io、星点、星云三张外部纹理
    本地目录未包含四张外部媒体文件，原始纹理内容无法离线完整复现

函数 f生成木星源色(方形循环坐标：二维位置<纹理空间>, 当前时间：标量<秒>) -> RGB颜色:
    源噪声 = 采样重复噪声纹理(方形循环坐标 + (-0.03*当前时间,0)).r
    噪声遮罩 = clamp((源噪声 - 0.5) * 10 + 0.5, 0, 1)
    调色A = f平滑读取内嵌16x16调色表A(方形循环坐标)
    调色B = f平滑读取内嵌16x16调色表B(方形循环坐标)
    [1] 返回 mix(调色A, 调色B, 噪声遮罩)

函数 f推进一帧木星反馈(历史云图：采样器<上一帧>, 当前像素：二维位置<像素空间>) -> RGBA状态:
    当前种子 = 屏幕尺寸.x - 屏幕尺寸.y; 上一帧种子 = 采样历史云图((0,0)).a
    方形循环坐标 = fract(当前像素 / min(屏幕尺寸.x,屏幕尺寸.y) - 0.5)
    源颜色 = f生成木星源色(方形循环坐标, 当前时间)
    如果 当前帧号 == 0 或 上一帧种子 != 当前种子: 返回 (源颜色, 当前种子)
    涡流A = f把simplex噪声屏幕导数旋转90度(f扰动坐标A(方形循环坐标, 当前时间))
    涡流B = f把纹理噪声屏幕导数旋转90度(f扰动坐标B(方形循环坐标, 当前时间))
    纬向漂移 = (sin(方形循环坐标.y * 40) + 1.5, 0) * 0.0006
    反馈速度 = 涡流A * 0.015 + 涡流B * 0.004 + 纬向漂移
    上一帧颜色 = 采样历史云图(f按宽高比换算上一帧坐标(当前像素) + 反馈速度).rgb
    注入权重 = max(两组扰动噪声样本的5.5次幂) * 0.04
    [2] 返回 (mix(上一帧颜色, 源颜色, 注入权重), 当前种子)

函数 f锐化当前云图(当前云图：采样器<当前帧Buffer A>, 当前像素：二维位置<像素空间>) -> RGB颜色:
    中心、上、下、左、右 = 采样当前云图的中心与四邻域，共5次纹理读取
    锐化量 = clamp((4*中心 - 上 - 下 - 左 - 右) * 5, -0.02, 0.02)
    [3] 返回 clamp(中心 + 锐化量, 0, 1)

顶层流程
    Buffer A 当前帧 = f推进一帧木星反馈(Buffer A 上一帧, 当前像素)
    Buffer B 当前帧 = (f锐化当前云图(Buffer A 当前帧, 当前像素), 1)
    屏幕坐标 = f按屏幕短边建立居中坐标(当前像素, 屏幕尺寸)
    木星圆盘 = f从屏幕圆盘恢复近似球面和内外遮罩(屏幕坐标 + (0.2,0.15), 半径=0.6)
    木星球面 = f按俯仰-0.2与滚转0.3旋转(木星圆盘.xyz * 木星圆盘.w)
    [4] 木星颜色 = 采样(Buffer B 当前帧, f由球面经纬坐标加时间自转并按宽高比循环(木星球面, 当前时间*0.02))
    Io圆盘 = f从屏幕圆盘恢复近似球面和内外遮罩(屏幕坐标 + (-0.32,-0.2), 半径=0.07)
    Io颜色 = f采样并反相强化Io纹理(f由球面经纬坐标加反向自转(Io圆盘, -当前时间*0.05))
    背景颜色 = f由星点纹理25次幂和扰动星云纹理生成背景(屏幕坐标, 当前时间)
    画面颜色 = f按遮罩依次合成背景木星表面木星大气Io表面和Io大气(背景颜色, 木星圆盘, Io圆盘)
    [5] 最终颜色 = (f按屏幕位置混入暖橙覆盖层(画面颜色), 1)
```

### 逻辑梳理

一句话心智模型：先让一张木星云带纹理跨帧沿噪声速度场回采样，再锐化并投到屏幕圆盘恢复的球面上，最后叠加 Io、星云和艺术化大气。

1. **先生成稳定的木星源色。** Common 内嵌两张 `16x16` 调色表，Buffer A 用重复噪声的高对比遮罩在两表之间混合。该 RGB 是重置时的完整云图，也是正常反馈帧的稀疏注入源。
2. **决定重置还是继承历史。** Buffer A 从上一帧 alpha 读取分辨率种子，并和 `width-height` 比较；首帧或不等时直接输出源色。该种子不能区分差值相同的两组分辨率，所以某些尺寸变化不会触发重置；已绑定的通道2纹理完全未使用。
3. **每帧只推进一次云带反馈。** 两组噪声的屏幕导数旋转成局部涡流，再加纬向正漂移，产出当前纹理坐标偏移。它从上一帧偏移位置取色并按最高约 `0.04` 的亮点权重混回源色，随后立即写回；没有内部收敛循环，持续运动来自逐帧重复。
4. **用五点高通恢复细节。** 当前帧 Buffer A 的中心和四邻域产生受限锐化量，Buffer B 把每通道增量钳在 `[-0.02,0.02]` 后再钳颜色。该同帧结果交给 Image，反馈状态本身仍保留在未锐化的 Buffer A。
5. **从屏幕圆盘恢复广告牌球面。** Image 为木星和 Io 分别计算圆盘内近似 z 与遮罩，旋转后转成经纬 UV；木星读取当前 Buffer B，Io 读取外部纹理。经纬函数在精确极点令 `sqrt(1-y²)` 为零并继续做除法，存在像素级未定义风险；这仍是固定镜头 billboard，不是解析射线球。
6. **按固定层次合成背景与大气。** 星点纹理高次幂和扰动星云先形成背景，随后依次覆盖木星表面、木星大气、Io 表面和 Io 大气。大气只用圆盘边缘 Fresnel、球外 halo 距离和方向光，没有光学厚度或体积积分。
7. **用暖色覆盖层统一镜头。** 最后按屏幕 y 位置混入橙红色，得到 alpha 为1的当前图像。噪声、Io、星点和星云四张外部媒体均未随本地目录保存，因此缺失资源时可复现 Pass 协议和程序结构，但无法忠实恢复原始纹理内容。

### 关键算法

**1. 两张小调色表与噪声遮罩生成可持续注入的源纹理。** `sampleJupiterASmoothstepFilter` 和 `sampleJupiterBSmoothstepFilter` 各自从内嵌的 256 个颜色中取四格，再用 smoothstep 权重双线性混合；`sourceNoise` 经 `(x-0.5)*10+0.5` 放大成近似二值遮罩。每个像素每帧都计算这份源颜色，但只有重置或亮点注入时明显进入反馈状态。Buffer A 总计读取通道 0 四次，分别用于源遮罩、两组 `dots` 和 `turbulenceNoiseB`，另算一次 simplex noise 与两张内嵌表格的四点读取。

**2. 上一帧反向回采样形成单步反馈平流。** `combinedVelocity` 是 simplex 导数旋转场、纹理噪声导数旋转场和纬向正速度之和；源码在 `previousUV + combinedVelocity` 读取 Buffer A 上一帧，再按 `dots*0.04` 混回当前源颜色。每帧只做一次反馈更新，没有残差或稳定阈值；首帧及 `resolution.x-resolution.y` 改变时直接重置。这个种子不能唯一标识所有分辨率，例如等差相同的两组尺寸不会触发重置。

**3. 五点高通受限恢复反馈软化的细节。** Buffer B 的 `4*center-north-south-east-west` 是离散高通，再乘 `5.0` 并钳在 `[-0.02,0.02]` 后加回中心。固定 5 个纹理 tap，常量区域输出不变；钳制限制振铃，但也会让强边缘的锐化幅度饱和。

**4. 屏幕圆盘恢复球面，而不是解析射线求交。** `generateSphereSurfaceWithMask` 在圆盘内令 `z=sqrt(r^2-dot(uv,uv))`，旋转后接入[单位方向的球面经纬映射](../公共逻辑/单位方向的球面经纬映射.md)的 `asin` 经纬变体；圆盘外另造一个正 `z` 距离给大气 halo。木星 UV 额外乘 `2.2`、平移并 `fract`，所以它是固定镜头的 billboard 投影，不支持自由绕行或正确背面遮挡。

**5. 遮罩顺序与艺术化大气建立完整镜头。** 本例是[规则球体的表面、边缘与背景分流](../公共逻辑/规则球体的表面边缘与背景分流.md)的屏幕圆盘变体：背景先由星点纹理高次幂和受扰动星云纹理形成，再依次混入木星表面、木星大气、Io 表面和 Io 大气，最后用随屏幕位置变化的橙色 overlay 再混一次。`atmosphere` 用边缘 Fresnel、球外 halo 和方向光幂次着色，没有光学厚度、相函数或多次散射。

### 难点效果怎样形成

- **云带既稳定又在流动：** 两张低分辨率颜色表锁定木星的纬向色带，速度场只搬运上一帧，稀疏 `dots` 再补回源纹理，避免纯反馈逐渐耗散成模糊色块。
- **圆盘看起来像球：** 圆盘内恢复的 `z` 同时驱动法线光照、经纬投影和边缘 Fresnel；固定俯仰/滚转打破正视图的平板感。
- **远景空间层次：** 木星、Io、两层外部背景、大气 halo 和屏幕暖色覆盖按固定顺序叠加，主体材质与镜头氛围各自承担不同层次。
- **删层验证：** 删除 `[2]` 的上一帧读取并始终输出 `sourceColor`，木星条带与颜色仍存在，但持续卷动和历史拖曳消失；关闭 `[3]` 的 Buffer B 锐化，构图不变而云纹会更软；把 `[4]` 的球面 UV 替换为屏幕 UV，圆盘仍在但纹理不再沿球面压缩，球体读感明显下降。

## 其他信息

### 可复用技巧

- 远景行星不一定要真 3D 几何，屏幕圆盘恢复球面法线就足够。
- 行星云带可用上一帧反馈加噪声导数速度场产生缓慢流动。
- 内嵌小调色表配合 smoothstep filtering，可以避免依赖大贴图。

### 局限

- 是固定构图的 billboard 插画，不适合近距离绕行星飞行。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 历史教学内容

#### 当前代码阅读

这是 Common + Buffer A/B + Image 的 billboard planet 技法演示。Common 中内嵌两张 16x16 Jupiter 调色表，并提供 smoothstep 过滤采样、simplex noise 和 Quake 风格 lava UV 扰动。Buffer A 生成 Jupiter 动态纹理：用噪声 mask 在两张 Jupiter 调色表之间混合，再叠加两组由噪声导数构造的旋涡速度场，把上一帧纹理按 `combinedVelocity` 回采样，形成行星云层的反馈流动。

Buffer B 是 sharpen pass，用中心减四邻域的方式增强纹理细节。Image pass 不是 raymarch 真球，而是用 `generateSphereSurfaceWithMask` 从屏幕圆盘恢复球面法线，再 `generateSphericalUV` 把 Buffer A/B 的 Jupiter 动态纹理投影到球面上。Io 使用静态纹理，星空和 nebula 使用外部 texture。大气层由 Fresnel/halo 计算，最后叠加红橙色 overlay。

#### 教学拆解建议

- 与真实 planet atmosphere、ray-sphere 大气散射条目做层级区分。
- 可抽取“上一帧纹理 advect 行星云带”的技术页。
- 检查外部 Io/star/nebula 纹理在本地 viewer 的媒体状态。

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个 billboard 行星渲染示例。它先在 buffer 中用低分辨率调色表、噪声 mask 和 curl-like 速度场生成会流动的 Jupiter 云带，再把该纹理投影到屏幕圆盘恢复的球面上，同时渲染 Io、星空、星云和大气辉光。

学习要点：
- 远景行星不一定要真实 3D 球体；从屏幕圆盘恢复球面法线和经纬 UV，就能支撑大多数固定镜头行星插画。
- Buffer A 先用内嵌小调色表和噪声 mask 生成 Jupiter 云带，再用上一帧反馈与导数速度场让云纹持续平流。
- `combinedVelocity` 同时包含纬向漂移和局部涡流，适合学习“行星条带”如何在稳定结构上加入活性。
- Buffer B 的 sharpen pass 说明动态纹理也可以后续增强细节，不必在生成阶段把云带频率堆得过高。
- `atmosphere()` 的 Fresnel/halo、Io 小球、星云背景一起服务远景构图；它的重点是 billboard 行星完整镜头，而不是单个球面材质。

练习方向：
- 先实现一个屏幕圆盘恢复球面法线的行星，不接反馈，只用程序条带纹理验证经纬 UV、球面 mask、昼夜光照和边缘 Fresnel。远景行星不一定需要真实 3D 球体网格；只要从圆盘坐标恢复球面位置和法线，就能支撑固定镜头插画。
- 用两张小调色表或两组程序色带生成 Jupiter 基础云层，并用噪声 mask 混合，先得到稳定的红橙云带。木星识别度首先来自纬向条带和颜色层次，动态涡流只是增强。先做静态云带，可以把调色和后续反馈运动分开调。
- 给条带纹理加入上一帧 advect：沿纬线方向漂移，再叠加由噪声导数构造的局部涡流，观察云带如何从静态色带变成持续流动。纬向漂移提供大尺度行星自转感，局部 curl-like 速度提供云团活性；二者合成后更像动态气态行星表面。
- 单独实现 sharpen buffer，对比 sharpen 前后的云纹细节、噪声放大和边缘振铃，理解动态纹理为什么常在生成后再增强。反馈 advect 会让纹理逐渐变软，sharpen 可以恢复云带细节，但过强会放大噪声和产生 halo。
- 为球面边缘添加 Fresnel halo，并放入 Io 小球、星云背景和暖色 overlay，练习远景行星镜头的层级合成，而不是追求近距离真实大气。这个案例的目标是完整的 billboard 行星构图：动态木星纹理、圆盘球面、边缘辉光、卫星和宇宙背景一起服务画面。
- 增加 Buffer A 云层状态视图。分别显示 source color、previous frame、combinedVelocity、advected color、new source mix 和最终写回纹理，帮助学习者理解反馈云带不是每帧独立噪声。
- 做速度场分解。把纬向漂移、噪声导数涡流、QuakeLavaUV 扰动和总速度分别用方向色显示，观察哪些负责大尺度条带移动，哪些负责局部旋涡。
- 做 billboard 球面误差测试。比较圆盘恢复球面法线、真实 ray-sphere 求交和简单 UV 圆盘贴图三版，说明远景够用技巧的适用范围。
- 做 Io/背景依赖表。分别关闭 Io、星云、星点、暖色 overlay 和 atmosphere halo，记录远景行星镜头的叙事层级，而不把 Jupiter 材质孤立出来看。
- 前端学习页建议按 pass 展示：Common 调色表、Buffer A feedback、Buffer B sharpen、Image billboard sphere 和 atmosphere/Io/background 合成。

### 二次复查记录

这篇适合放在“远景行星 billboard / 纹理反馈流动”的章节。它不是 raymarch 一个真实巨大星球，而是先在 buffer 里生成 Jupiter 云带纹理，再把纹理投到屏幕圆盘恢复出的球面法线上。对远景行星镜头来说，这种 billboard 技法成本低且视觉足够强。

`Buffer A` 是 Jupiter 云层动态的来源。它先用 `sourceNoise` 在两张内嵌 16x16 Jupiter 调色表之间混合，得到基本红橙云带；再通过 `QuakeLavaUV()`、simplex noise 和纹理噪声导数构造两组 turbulence velocity。`combinedVelocity` 包含涡流扰动和沿纬线方向的缓慢漂移。

反馈让云层“活”起来。首帧或分辨率变化时写入 source color；之后从上一帧 `iChannel1` 按 `previousUV + combinedVelocity` 回采样，再用小比例 `dots` 把新的 source color 混回去。这样云带不会每帧完全重算跳动，而是像被速度场持续 advect。

`Buffer B` 是简单 sharpen：中心样本减四邻域，clamp 后加回原图，提升云带细节。`Image` 里 `generateSphereSurfaceWithMask()` 从屏幕圆盘恢复球面坐标和 mask，`generateSphericalUV()` 生成经纬 UV，再采样 Buffer A/B 的 Jupiter 纹理。Io 则用静态纹理做小球，星空和 nebula 也以贴图/程序扰动完成。

大气层是屏幕空间球面 Fresnel/halo。`atmosphere()` 对球内边缘和球外 halo 分别计算吸收色和透明度，所以行星边缘有暖色辉光。手册中可把这篇作为“远景星球够用技巧”：圆盘法线、纬线云带反馈、sharpen、Fresnel halo，比完整体积大气便宜很多。

### 质量审计记录

审计结论：这篇应归入 billboard planet rendering / feedback-advected Jupiter texture / screen-disc sphere reconstruction。它不是完整 3D 行星大气模拟，而是远景行星镜头里非常实用的“动态纹理 + 圆盘法线”方案。

教学手册中建议按 pass 拆：Common 内嵌两张 16x16 Jupiter 调色表，并提供 smoothstep filtering、simplex noise 和 `QuakeLavaUV`；Buffer A 用 `sourceNoise` 在两张调色表之间混合，再用两组噪声导数构造 turbulence velocity，与纬向漂移合成 `combinedVelocity`，从上一帧 `previousUV + combinedVelocity` 回采样并少量混回 source color，让云带持续 advect；Buffer B 用中心减四邻域 sharpen 提升云纹细节。Image pass 用 `generateSphereSurfaceWithMask` 从屏幕圆盘恢复球面位置和 mask，再用 `generateSphericalUV` 采 Jupiter/Io 纹理，并用 `atmosphere` 的 Fresnel/halo 做边缘辉光，星空和 nebula 由外部纹理补背景。

质量边界：源码未见明确许可证，且依赖 Io、星空、星云/噪声等纹理资源。它适合远景 billboard 行星与文章插图，不适合近距离绕飞、真实大气散射或体积云层模拟；学习书中应把它和 `Sunrise on saturn` 的解析环带构图、真实 ray-sphere atmosphere 分层区分。
