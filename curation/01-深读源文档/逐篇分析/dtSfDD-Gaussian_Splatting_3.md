# Gaussian Splatting 3

```yaml
id: dtSfDD
name: Gaussian Splatting 3
author: iq
source_url: https://www.shadertoy.com/view/dtSfDD
local_folder: assets/love-top-1000/000164-dtSfDD-Gaussian_Splatting_3
render_sample: artifacts/render-samples/dtSfDD-Gaussian_Splatting_3.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

## 视觉理解

截图是一张用模糊椭圆斑点重构的人脸图像，中心头像清楚，边缘和阴影保留 gaussian splat 的涂抹感。画面展示的是 2D 图像压缩/拟合，不是实时 3D Gaussian Splatting 场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    data：内嵌1000个uint，按每两个字编码一个二维高斯，共500个
输出
    最终颜色：RGBA，显示空间
核心数据
    图像点：二维位置，512×512模型空间
    斑点记录：中心、两轴半径、角度与8位RGB颜色
    累计颜色：0..255 RGB，按数组顺序连续覆盖

顶层流程
函数 f钳制八位无符号颜色(无符号值):
    如果 高24位全为0: 返回 无符号值
    [1] 如果 最高位表示下溢: 返回 0; 否则返回 255

函数 f解包高斯斑点(斑点编号):
    形状颜色字 = data[2 * 斑点编号]
    位置色差字 = data[2 * 斑点编号 + 1]
    中心 = f提取两个9位字段(位置色差字)
    半径 = f提取两个8位字段(形状颜色字)
    角度 = f提取8位角度(形状颜色字)
    绿色 = f提取8位绿色(形状颜色字)
    红差, 蓝差 = f提取两个7位四倍量化色差(位置色差字)
    [2] 红色 = f钳制八位无符号颜色(绿色 + 红差 - 256)
    蓝色 = f钳制八位无符号颜色(绿色 + 蓝差 - 256)
    返回 (中心, 半径, 角度, 红色, 绿色, 蓝色)

函数 f计算各向异性高斯(像素点, 斑点, 动画强度):
    局部点 = 像素点 - 斑点.中心 - f计算中心相关余弦位移(斑点.中心, 时间, 动画强度)
    旋转角 = 斑点.角度 * 2π / 256 + 动画强度 * 0.01 * 斑点.中心.x
    局部点 = f旋转二维点(局部点, 旋转角)
    局部点 /= 斑点.半径
    [3] 返回 exp(-4 * dot(局部点, 局部点))

函数 f重构像素(像素坐标):
    图像点 = f把屏幕映射到512乘512坐标(像素坐标)
    周期时间 = mod(max(0, 时间 - 0.1), 12)
    起始编号 = int(max(0, 500 - 125 * 周期时间))
    动画强度 = smoothstep(1, 0, abs(周期时间 - 8))
    颜色 = (255, 255, 255)
    [4] 对 斑点编号 从 起始编号 到 499:
        斑点 = f解包高斯斑点(斑点编号)
        权重 = f计算各向异性高斯(图像点, 斑点, 动画强度)
        [5] 颜色 = mix(颜色, 斑点.颜色, 权重)
    如果 abs(图像点.x - 256) > 255: 颜色 = 黑色
    [6] 输出 (颜色 / 255, 1)
```

### 逻辑梳理

一句话心智模型：把4000字节内嵌数据逐个解包成有方向的二维高斯，再按固定数组顺序用每个核的权重覆盖白色画布。

1. **建立模型坐标。** 当前像素按画布高度映射到512×512空间，产出保持正方形比例的图像点；超出左右有效范围的区域最后涂黑。
2. **选择活动斑点。** 12秒周期计算起始编号，前4秒从0逐步增加到全部500个，产出本帧要遍历的数组区间。
3. **解包紧凑记录。** 每两个32位字拆出9位中心、8位宽高角度和以绿色为基准的量化色差，产出斑点几何与RGB。
4. **计算椭圆权重。** 图像点移到中心、按8位角度旋转、分别除以宽高，再计算 `exp(-4*dot(q,q))`，产出各向异性高斯权重。
5. **展示松动动画。** 第7到9秒附近，中心相关余弦位移与附加旋转修改核坐标，产出斑点散开再归位的过渡。
6. **顺序覆盖颜色。** 从白色开始按数组顺序执行 `mix`，后出现斑点可覆盖先前颜色；这不是可交换加法，也没有深度排序，最终除以255输出。

### 关键算法

**1. 无符号溢出方向钳制。** `clamp8` 先检查高 24 位；正常 `[0,255]` 直接返回。`g+u-256u` 若无符号下溢，最高位为 1，`(x>>31)-1` 得到 0；正向溢出时得到 `0xff`。这个写法依赖 32 位无符号回绕，不能直接照搬到会抛出溢出异常的语言。

**2. 两字节组的字段解包。** `whag` 四个字节依次是 `w/h/a/g`。`xyrb` 的低 18 位是两个 9 位坐标；`u=(xyrb>>16)&508` 与 `v=(xyrb>>23)&508` 各恢复一个以 4 为步长的 7 位色差，再以绿色为基准恢复红蓝。每个斑点固定 8 字节，代价是半径、角度、位置和色差都被量化。

**3. 各向异性高斯核。** `gaussian` 的输入是 512 空间像素、中心、二维半径、8 位角度和动画量。旋转后的 `q/r` 把椭圆归一化成圆，`exp(-4|q|²)` 在中心为 1，沿任一归一化半径处约为 `e^-4`。每个启用斑点只调用一次该函数，不采纹理；数据若含零半径会除零，当前模型必须保证宽高有效。

**4. 由起始索引控制固定上限循环。** `base=int(max(0,500-125*t))` 让调用数从 0 线性增加到 500，4 秒后直到周期重置都固定为 500 次解包、500 次高斯和 500 次混合，没有权重阈值早退。`anim=smoothstep(1,0,abs(t-8))` 在常见实现上于 `t=8` 达峰，但 GLSL 规范要求 `edge0<edge1`，反向边界结果未定义，是跨驱动移植风险。

**5. 有序覆盖式合成。** `col=mix(col,splatColor,f)` 等价于 `col=col*(1-f)+splatColor*f`。它保留前色的 `(1-f)`，却没有累积独立 alpha 或归一化权重，因此交换两个重叠斑点会改变结果。数组顺序是拟合模型的一部分，而不只是存储顺序。

**6. 输出范围与边框。** 最终颜色除以 255 直接输出，未做额外 tonemap、gamma 或颜色空间转换。屏幕纵向本身恰好映射到 0..512，横向因宽高比可能越界，所以源码只检查 x；窄于正方形的画布会裁掉图像两侧，而不会补上下边框。

### 难点效果怎样形成

识别人脸并不来自复杂着色，而来自 500 组拟合参数的共同排列。大半径斑点先建立白底上的头部明暗和色块，小半径、旋转椭圆再贴合眼睛、鼻唇、发际与轮廓；以绿色加两个量化色差保存颜色，使 8 字节记录仍能覆盖肤色和阴影变化。渐进 `base` 暴露了这种从低频到细节的模型顺序，中心相关余弦位移则让每个斑点在第 8 秒附近以不同方向松散。

只保留前 50 个实际执行的斑点时，仍能看到粗略色块但五官和边缘消失；移除角度旋转后，所有核退化成轴对齐椭圆，斜向轮廓需要更多斑点且现有拟合会明显失真；把有序 `mix` 替换为简单颜色加和会过曝并改变遮盖关系；关闭 `anim` 不影响静态重构，只移除第 7 到 9 秒的解体运动。

## 其他信息

### 可复用技巧

- 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 uint。
- 各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步。
- 用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程。

### 局限

- 这是 2D image fitting，不包含 3D 相机、深度排序或现代 3DGS 的协方差投影。
- 500 splat 全量循环对 fragment shader 来说仍有固定成本，适合 demo 和压缩研究。

### 原有教学记录

单 Image pass。开头的大型 `uint data[]` 保存 500 个 splat，每个 splat 用 2 个 uint、共 8 字节编码。第一个 uint 保存 width、height、angle、green；第二个保存 x、y、red-green、blue-green。`clamp8` 负责处理颜色差值的 under/overflow。

`gaussian(p,c,r,a,anim)` 先把像素坐标减去 splat 中心，动画阶段还会按中心坐标给一点余弦扰动；随后按 8 bit angle 旋转坐标，再除以宽高半径，返回 `exp(-4*dot(p,p))` 的各向异性 gaussian 权重。

主函数把屏幕映射到 512x512 图像坐标。时间 t 控制 splat 出现顺序：`base=max(0,500-125*t)`，前几秒从少量 splat 逐渐补齐到 500 个；`anim` 在 t 接近 8 时触发扰动。循环从 `base` 到 499 解包每个 splat，把背景白色按 gaussian 权重 `mix` 到 splat 颜色。最后在图像外侧加黑边。

#### 教学拆解建议

- 标签建议：2D Gaussian splat、image fitting、bit packing、anisotropic kernel、progressive reveal、data-driven shader。
- 手册中需要明确写“非 3DGS”，避免用户按游戏捕获/模型重建方向误解。
- 可补充一张单个 splat 的解包字段表：center、radius、angle、color delta。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：参考样本。

学习说明：

一个 2D 各向异性 Gaussian splat 图像重构 demo。它把人脸拟合成 500 个椭圆 gaussian，并用紧凑 bit packing 保存中心、半径、角度和颜色。

学习要点：
- 图像压缩可以把每个 splat 的位置、形状和颜色差值 bit-pack 到两个 `uint`，数据数组本身就是模型。
- 各向异性 gaussian 只需“平移、旋转、按半径缩放、指数衰减”四步，适合解释 splat kernel 的基础。
- 用时间控制起始 splat index，可以清楚展示拟合从粗到细的过程，也能帮助读者理解 500 个 splat 的累积贡献。
- 这篇是 2D image fitting，不包含现代 3DGS 的三维点云、相机投影、深度排序或协方差屏幕投影。

练习方向：
- 第一阶段手写少量 2D splat。定义 5 到 10 个 gaussian，包含中心、宽高半径、角度和颜色，重构圆、字母或简单头像轮廓。
- 第二阶段实现各向异性核。写 `gaussian(p,c,r,a)`：像素平移到中心、按角度旋转、按半径归一化，再用 `exp(-4*dot(p,p))` 得权重。
- 第三阶段把圆形 splat、轴对齐椭圆 splat 和旋转椭圆 splat 并排比较，观察各向异性如何用更少元素贴合边缘和轮廓。
- 第四阶段做 bit packing。把 splat 字段打包进两个 `uint`，再解包恢复 center、radius、angle、green 和 red/blue color delta，测试 underflow/overflow。
- 第五阶段做渐进重构。用权重把白底逐步 `mix` 到 splat 颜色，并用时间逐步增加启用 splat 数量，观察从粗块到完整头像的拟合过程。
- 第六阶段比较循环成本。测试 50、100、500 个 splat 的固定循环成本和图像质量，记录数据量、帧率和压缩效果。
- 第七阶段把 `uint data[]` 当作“模型数据”阅读，写出每个字段的 bit 宽度、量化范围和视觉影响。这样能把 shader 数据压缩和渲染过程联系起来。
- 第八阶段写 3DGS 边界。强制标注它是 2D image fitting，没有 3D 点云、相机投影、深度排序或协方差屏幕投影，避免与现代 3D Gaussian Splatting 混淆。

#### 学习拆解与前端展示补充

- 增加 splat-data unpack table。逐项显示两个 `uint` 中的 x/y、width/height、angle、green、red-green、blue-green、bit range、量化范围和解包颜色。
- 做 gaussian-kernel microscope。展示单个 splat 的平移、旋转、半径归一化、`dot(p,p)`、`exp(-4*d)` 权重和最终椭圆影响区域。
- 建 progressive-reconstruction slider。按启用 10/50/100/250/500 个 splat 对比图像重构质量、边缘保真、阴影涂抹感和循环成本。
- 做 2D-vs-3DGS boundary card。列出本例缺少的 3D point cloud、camera projection、depth sorting、covariance projection 和 alpha compositing pipeline。
- 前端展示建议：提供 uint bitfield inspector、single-splat heatmap、enabled-splat count slider、packing-error view、MIT license badge、3DGS confusion warning 和“2D 图像拟合 splat 非现代 3D Gaussian Splatting”提示。

### 二次复查记录

这条应放进“图像重构与数据打包：2D anisotropic Gaussian splats”章节。必须明确：它和现代 3D Gaussian Splatting 不是同一类渲染系统。这里没有三维点云、相机投影、深度排序或协方差屏幕投影，而是用 500 个二维椭圆高斯重构一张头像图。

每个 splat 用两个 `uint` 编码，合计 8 字节：位置、宽高、角度、绿色通道和红/蓝相对绿色的差值都被 bit-packed。`clamp8` 处理颜色差值的 under/overflow，`gaussian` 执行平移、旋转、半径归一化和 `exp(-4*dot(p,p))` 衰减，主循环再用权重把背景逐步 `mix` 到 splat 颜色。

教学上它的亮点是“数据表示决定 shader 结构”。大块 `uint data[]` 本身就是模型；时间参数 `base=max(0,500-125*t)` 展示从少量 splat 到完整 500 splat 的渐进拟合过程。手册中适合放在压缩、图像拟合和 impostor 表示法附近。

### 质量审计记录

审计结论：这是 IQ 的 MIT 授权 2D Gaussian splat 图像拟合案例。标题容易让人联想到现代 3D Gaussian Splatting，但源码明确是二维头像重构，没有相机空间点云、深度排序或协方差投影。

教学拆解应把 `uint data[]` 当作“模型数据”讲：每个 splat 两个 uint，共 8 字节，编码中心、半径、角度、green 和 red/blue 相对 green 的差值。`gaussian` 对像素执行平移、旋转、半径归一化和指数核，主循环再根据时间逐步启用更多 splat，展示从粗到细的拟合过程。

质量边界：500 个 splat 是固定循环成本，适合图像压缩和数据驱动 shader 教学，不适合被包装成 3DGS 渲染器。手册中应强制标注“2D image fitting”。
