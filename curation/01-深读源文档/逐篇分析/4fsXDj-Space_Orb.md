# Space Orb

```yaml
id: 4fsXDj
name: Space Orb
author: cmzw
source_url: https://www.shadertoy.com/view/4fsXDj
local_folder: assets/love-top-1000/000128-4fsXDj-Space_Orb
thumbnail: assets/love-top-1000/000128-4fsXDj-Space_Orb/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_stylized_space_orb
```

## 简介

一个 2D 风格化行星 renderer。Buffer A 用球面坐标、domain-warped FBM、分层阈值和云影生成 toon planet；Image pass 做 blur glow、暗角、ACES 和噪声，得到发光太空球体。

## 视觉理解

画面是风格化行星：黑蓝宇宙背景中有发光蓝色大气边缘，球体表面是类似地球的大陆、海洋和白色云层，但整体偏 2D toon / posterized 风格。

原始标签包括：2d, space, planet, toon, stylized。原始描述提示可点击拖动旋转行星。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

函数 f域扭曲五层噪声(坐标, 持续率, 尺度, 种子, 扭曲强度):
    [1] 扭曲向量 = (f五层归一化噪声(坐标,尺度,持续率,种子), f五层归一化噪声(坐标,尺度,持续率,种子+2)) - 0.5
    返回 f五层归一化噪声(坐标 + 扭曲向量*扭曲强度, 尺度, 持续率, 种子)

函数 f生成BufferA样本(屏幕坐标, 当前时间, 鼠标):
    圆盘坐标 = f按屏幕高度归一化(屏幕坐标) * 1.3
    [2] 球面采样坐标 = 圆盘坐标 / (f平方根(1.3-f点积(圆盘坐标,圆盘坐标)) + 0.85)
    球面采样坐标 *= f圆盘边缘遮罩()
    如果 鼠标按下: 球面采样坐标 -= 鼠标位置/分辨率*3
    [3] 地形 = f海报化(f域扭曲五层噪声(地形滚动坐标), 32级)
    云 = f海报化(f域扭曲五层噪声(云滚动坐标), 24级)
    云影 = f海报化(f域扭曲五层噪声(云坐标+0.015), 24级)
    [4] 行星底色 = f按阈值依次混合深海浅海陆地与植被(地形)
    行星底色 = f先乘云影再混合白云(行星底色, 云影, 云)
    星点背景 = f由九邻域Voronoi生成星点(圆盘坐标)
    [5] 样本颜色 = f按圆盘遮罩合成背景行星阴影高光大气与外辉光(行星底色, 星点背景)
    返回 样本颜色

函数 f运行BufferA(像素, 当前时间, 鼠标, 性能等级):
    抗锯齿边长 = 性能等级为低 ? 1 : 2
    累计颜色 = (0,0,0)
    [6] 双重循环 抗锯齿边长 * 抗锯齿边长 个子样本:
        累计颜色 += f生成BufferA样本(子像素位置, 当前时间, 鼠标)
    循环在 1 或 4 个子样本完成后停止
    输出 BufferA = 累计颜色 / 子样本数

函数 f运行Image(像素, 性能等级):
    [7] 基色 = 1.2 * f采样BufferA(像素)
    如果 性能等级不为低:
        基色 += 0.2 * f高斯模糊BufferA(半径参数5, 25个样本)
        基色 += 0.4 * f高斯模糊BufferA(半径参数2, 16个样本)
    [8] 输出颜色 = f添加暗角色彩强化ACES映射与纹理细噪声(基色, f采样纹理1(屏幕坐标))
    返回 输出颜色

当前帧执行 Common + Buffer A + Image；Image 读取本帧先生成的 Buffer A。
Buffer A 没有输入通道，不读取上一帧；鼠标只改变当前帧采样偏移。
```

### 逻辑梳理

1. Common pass 不输出图像，只向 Buffer A 和 Image 提供 hash、Voronoi、五层 fBM、模糊及 ACES 函数。
2. Buffer A 按性能宏执行每轴 1 或 2 个子样本，即每像素 1 或 4 次完整行星着色；它没有纹理输入或反馈状态。
3. 圆盘坐标通过 sp=uv/(sqrt(1.3-dduv)+0.85) 近似映射到球面采样空间，按下鼠标时只平移该空间，不旋转真实三维几何。
4. terrain、cloud、cloud shadow 分别调用同一个 wn 域扭曲噪声；云影只比云多一个 (0.015,0.015) 坐标偏移，因此图案相关但位置错开。
5. 地形值经 32 级量化和连续阈值混色形成海陆，云与云影经 24 级量化后叠到地表；球外 Voronoi、背景辉光和球边大气在同一 pass 合成。
6. Image 从 iChannel0 读取本帧 Buffer A，高性能模式再做两次固定采样数模糊，随后加暗角、色彩变换、ACES 和 iChannel1 细噪声。
7. 最终 Image 没有反馈；每一帧都从时间、鼠标、程序噪声和静态细噪声纹理重新生成。

### 关键算法

**1. wn 是三次五层 fBM 的域扭曲。** 每次 wn 先以两个种子各调用 1 次 fBM 生成二维偏移，再调用第 3 次 fBM 得到结果；每个 fBM 固定 5 个 octave。它对应[多频信号叠加](../公共逻辑/多频信号叠加.md)，频率每层乘 2、振幅乘调用方传入的 persistence，并用累计振幅归一化。

**2. 屏幕圆盘近似球面坐标。** 分母随 dduv 增大而减小，使纹理在轮廓附近拉伸，配合 am 形成球面读法；这不是射线球求交。dduv>1.3 时 sqrt 参数为负，而源码先计算 sp 再混背景，存在 NaN 传播风险，边缘遮罩不能从数值上保证修复。

**3. 三组相关域扭曲控制表层。** 每个子样本调用 wn 3 次，即 fBM 9 次、value_noise_2d 45 次；低性能每像素是 45 次值噪声，高性能 4 子样本是 180 次。terrain 使用尺度 4、持续率 0.75，cloud/cloud shadow 使用尺度 10、持续率 0.65，三者都随 iTime 的 off 方向平移。

**4. Toon 地貌来自量化后阈值色板。** terrain 先 floor 到 1/32，再通过五次 mix 分成水体、橙色陆地和两档植被；云和云影量化到 1/24 后分别用 ST 阈值变暗与变白。颜色边界仍用 smootherstep 软化，因此是海报化而非硬二值分区。

**5. 圆盘内外在一个样本中完成合成。** Voronoi 每个子样本固定遍历 3x3 邻域并调用 9 次 hash22；dduv 决定星点只留在球外、行星覆盖、阴影高光、大气和外辉光。变量 vp 被赋值但未使用，不影响输出。

**6. 抗锯齿预算固定为 1 或 4。** 两层循环没有内容相关的提前结束，AA=1 时各循环一次，AA=2 时形成 2x2 四样本。源码声明 vec3 tot, col=vec3(0)，只初始化了 col 而没有初始化 tot；tot += col 属于 GLSL 未定义初值，可靠实现应显式将 tot 设为零。

**7. Image 模糊有可计算的采样成本。** 基础读取 Buffer A 1 次；高性能分支中 blur(sigma=5) 根据内部 LOD 与网格得到 25 次 textureLod，blur(sigma=2) 得到 16 次，总计每像素 42 次 Buffer A 采样。低性能分支只有基础 1 次。

**8. 后期同时承担发光与显示映射。** Image 先做暗角和蓝通道强化，再执行 pow(t*t,0.43) 与 aces_tonemap；ACES 函数内部已经含 1/2.2 幂。最后从 iChannel1 固定采样 1 次并加入 [-0.1,0.1] 细噪声，纹理不参与地貌生成。

### 难点效果怎样形成

- 插画式球体由近似球面采样、圆盘遮罩和定向阴影共同成立；真实深度不存在，但轮廓拉伸和明暗位置足以让二维圆盘读成行星。
- 地貌、云和云影共享同类域扭曲，量化级数与阈值色板负责卡通块面；云影的微小偏移制造低成本高度差。
- 大气在 Buffer A 先形成蓝色边缘，高性能 Image 再把亮边模糊扩散，两层共同制造太空辉光。
- 删除云影混合 ST(0.45,0.6,cs) 后，白云形状仍在，但云与地表会像同一平面贴色；关闭两次 blur 后，地貌和边缘大气仍完整，外发光会收紧且亮部不再柔和扩散。

## 其他信息

### 可复用技巧

- 对行星贴图做 posterize/floor，可以快速得到 toon 地貌。
- 云层和云影用同一噪声的偏移采样，能低成本制造厚度感。
- 2D sphere coordinate mapping 足以做风格化行星，不必完整 3D raymarch。
- 后处理 blur + atmosphere mask 是塑造太空发光边缘的关键。

### 局限

- 行星几何是屏幕空间近似，不能真实改变轮廓或支持复杂相机。
- 鼠标旋转本质是采样偏移，不是完整球面姿态控制。
- 噪声纹理只作为细节后处理，不提供真实星图或地貌数据。

### 二次复查记录

这条适合放在“2D 球面映射 + toon 行星后处理”的章节。Buffer A 是主体生成 pass：屏幕 uv 先通过 `sp = uv/(sqrt(1.3-dduv)+.85)` 近似映射到球面采样坐标，鼠标拖动时改变 `spm` 的采样偏移。它不是完整三维球体旋转，而是用屏幕空间球面坐标制造可拖动的风格化行星。

地貌和云层来自 `wn()`，也就是 domain-warped FBM。terrain、cloud、cloud shadow 三组噪声分别用不同尺度和偏移采样，再通过 `floor`/阈值做 posterized 分层：深海、浅海、陆地、植被、白云和云影都像海报色块一样叠上去。球外的 Voronoi 星点、边缘 atmosphere、outer glow 和阴影高光一起建立太空球体读法。

Image pass 是这条完成度的另一半。它读取 Buffer A 后叠两层 `blur()`，把蓝色边缘和亮部扩成 glow，再加 vignette、ACES tone mapping 和 `iChannel1` 细噪声。教学时应和 `Protoplanet` 对照：`Protoplanet` 是高度场 crater 影响法线的球体材质，这条是 2D/toon compositing + 后处理发光，更适合作 UI/插画式行星生成。

### 质量审计记录

审计结论：这是 2D sphere-coordinate toon planet 与后处理 glow 的案例，应放在 natural.space-planet-nebula / stylized screen-space planet 节点。它不做真实 3D raymarch，而是在 Buffer A 中用屏幕空间球面坐标和 domain-warped FBM 合成行星表层，再由 Image pass 完成发光与调色。

教学拆解应分两 pass：Buffer A 把屏幕 uv 近似映射到球面采样坐标，鼠标拖拽改变采样偏移；`wn()` 生成 terrain、cloud、cloud shadow 三组噪声，并通过 posterize/阈值分出深海、浅海、陆地、植被、云层和云影；球外 Voronoi 星点、边缘 atmosphere、outer glow 和阴影高光建立太空读法。Image pass 再叠 blur glow、vignette、ACES 和细噪声。

质量边界：拖拽是采样偏移，不是完整球体姿态；地貌和云层是风格化合成。手册中应把它和解析行星、crater/protoplanet 类条目对照，明确这是 UI/插画式 planet pipeline。
