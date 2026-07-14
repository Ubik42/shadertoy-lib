# Filtered grid (box, 2D)

```yaml
id: XtBfzz
name: "Filtered grid (box, 2D)"
author: iq
source_url: https://www.shadertoy.com/view/XtBfzz
local_folder: assets/love-top-1000/000159-XtBfzz-Filtered_grid_box_2D_
render_sample: artifacts/render-samples/XtBfzz-Filtered_grid_box_2D_.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 `fract + step` 网格进行左右对比。

## 视觉理解

截图是一个左右对比画面：同样的网格贴在球体和地面上，一侧有明显锯齿/闪烁倾向，另一侧网格线被平滑过滤。它是程序化网格抗锯齿的教学 shader。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::射线微分程序纹理过滤

函数 f解析网格盒过滤(纹理坐标, 横向覆盖, 纵向覆盖):
    盒宽度 = f逐分量最大值(f绝对值(横向覆盖), f绝对值(纵向覆盖)) + 0.01
    上端点 = 纹理坐标 + 0.5 * 盒宽度
    下端点 = 纹理坐标 - 0.5 * 盒宽度
    线覆盖率 = (f周期线积分(上端点, 10) - f周期线积分(下端点, 10)) / (10 * 盒宽度)
    返回 (1 - 线覆盖率.x) * (1 - 线覆盖率.y)

函数 f主图像(输出颜色, 像素坐标):
    分割位置 = 鼠标按下 ? f鼠标横坐标() : 0
    [1] 主射线 = f生成相机射线(像素坐标)
    右邻射线 = f生成相机射线(像素坐标 + (1, 0))
    上邻射线 = f生成相机射线(像素坐标 + (0, 1))
    命中距离, 命中点, 法线, 遮蔽, 材质编号 = f解析场景求交(主射线, 平面和四个球)

    如果 命中:
        [2] 右邻切平面点 = f射线与切平面求交(右邻射线, 命中点, 法线)
        上邻切平面点 = f射线与切平面求交(上邻射线, 命中点, 法线)
        中心纹理坐标 = f材质纹理坐标(命中点, 材质编号)
        [3] 横向覆盖 = f材质纹理坐标(右邻切平面点) - 中心纹理坐标
        纵向覆盖 = f材质纹理坐标(上邻切平面点) - 中心纹理坐标
        [4] 过滤材质 = f解析网格盒过滤(中心纹理坐标, 横向覆盖, 纵向覆盖)
        [5] 材质 = 像素坐标.x < 分割位置 ? f未过滤网格(中心纹理坐标) : 过滤材质
        颜色 = 材质 * f球体和平面光照(命中点, 法线, 遮蔽)
        颜色 = f按命中距离混合雾色(颜色)

    颜色 = f伽马校正(颜色)
    颜色 *= f分割线遮罩(像素坐标.x, 分割位置)
    输出颜色 = (颜色, 1)
```

### 逻辑梳理

1. 当前、右邻和上邻三个像素各生成一条相机射线，只有主射线执行平面与四个球的完整最近命中判断。
2. 邻居射线不重新追踪场景，而是与主命中点的局部切平面相交，近似邻像素落在同一表面的位置。
3. 平面使用 xz 坐标，球体使用经纬坐标；三个世界位置经过同一材质映射后，相减得到一个像素在纹理空间的横纵覆盖。
4. 未过滤版本只检查当前点落在周期格线还是格子内部，远处一个像素跨越多个周期时会随机跳变。
5. 过滤版本把纹理覆盖近似成轴对齐盒，并用周期方波原函数的端点差求格线平均覆盖率。
6. 鼠标分割线左侧显示未过滤网格，右侧显示解析过滤网格；几何、光照、AO、阴影与雾完全共用。
7. 最后做 gamma 和两像素宽分隔线，读者看到的稳定性差异只来自材质采样策略。

### 关键算法

**1. 三条射线描述像素束。** `[1]` 复用[射线微分程序纹理过滤](../公共逻辑/射线微分程序纹理过滤.md)。三条射线使用同一相机位置和基向量，方向差只来自屏幕坐标相差一像素。这样显式得到 `dP/dx`、`dP/dy` 的来源，不依赖光栅化插值。

**2. 邻居射线投到主命中切平面。** `[2]` 的右邻位置为：

\[
P_x=O_x-D_x\frac{(O_x-P)\cdot N}{D_x\cdot N}
\]

上邻同理。`P`、`N` 来自主命中。分母接近 0 时邻射线几乎平行切平面，覆盖会变得很大；球面边缘和高曲率区域中，切平面也只是局部一阶近似。

**3. 微分必须经过材质坐标映射。** `[3]` 先分别调用 `texCoords` 再相减。平面返回 `8*pos.xz`；球体把归一化球面位置转成 `8*r*(atan(x,z),acos(y))`。若只在世界空间相减，会遗漏纹理缩放、球半径和经纬映射造成的拉伸。

**4. 周期网格的解析盒积分。** `[4]` 使用公共逻辑中的解析分支。设 `F(x)=floor(x)+min(fract(x)N,1)`，则每轴线条覆盖率为：

\[
i=\frac{F(p+w/2)-F(p-w/2)}{Nw}
\]

`N=10` 表示线宽占周期的十分之一，`(1-i_x)(1-i_y)` 是横纵格线都未覆盖的格子内部比例。`w=max(|ddx|,|ddy|)+0.01` 忽略足迹旋转，但成本恒定；0.01 防止近处除零并提供最小软化。

**5. 分屏只替换材质函数。** `[5]` 左侧 `step(fract(p),1/N)` 是单点二值判断，右侧使用同一 UV 和微分做盒平均。后续 `doLighting`、球体软阴影、遮蔽、雾和 gamma 完全一致，因此对比不会把照明差异误认为过滤效果。

### 难点效果怎样形成

稳定网格需要先知道像素覆盖多大纹理区域，再对该区域内的周期信号求平均；仅把 `step` 换成固定宽度 `smoothstep` 无法适应远近和斜视角。这里“射线微分”负责得到 footprint，“周期原函数”负责低成本积分。去掉前者后盒宽度不再随透视变化，去掉后者后覆盖范围虽已知却仍只有单点判断，两种删层都会恢复远处闪烁。解析公式只适用于规则网格；任意噪声仍需新积分、LUT/mipmap 或多点采样。

## 其他信息

### 可复用技巧

- 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。
- 对周期性线条，解析积分通常比简单 smoothstep 更稳定。
- 教学型 shader 可用屏幕分割同时显示错误版和修正版。
- 平面和球体都能统一到 texCoords + differentials 接口。

### 局限

- 当前过滤核是 box filter，视觉上稳定但不一定最锐利。
- 只演示 2D grid，对更复杂的程序化图案需要重新推导积分。
- 手动 ray differentials 会增加场景代码复杂度。

### 教学拆解建议

- 标签建议：procedural AA、ray differentials、box filter、grid texture、MIT、sampling theory。
- 手册中建议配公式说明 `p +- w/2` 的 box 覆盖率如何替代 `step(fract(p))`。
- 可和 Sphere antialias 对比：一个过滤纹理，一个估计几何轮廓覆盖率。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。

学习说明：

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 `fract + step` 网格进行左右对比。

学习要点：
- 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。
- 对周期性线条，解析积分通常比简单 smoothstep 更稳定。
- 教学型 shader 可用屏幕分割同时显示错误版和修正版。
- 平面和球体都能统一到 texCoords + differentials 接口。

练习方向：
- 第一阶段实现朴素 `fract+step` 网格。把远处地面、斜视角平面和球面上的 alias 作为对照基线，保存静帧和相机移动录屏。
- 第二阶段手动求 ray differentials。计算当前像素、右邻像素、上邻像素的 ray，并投到当前命中表面的切平面，得到世界空间位置差分。
- 第三阶段可视化 footprint。用颜色显示 footprint 大小、方向、主轴长度和命中表面类型，让远处和斜视角的覆盖范围变大这一点可见。
- 第四阶段统一纹理接口。把位置差分通过 `texCoords` 转成 `ddx_uv/ddy_uv`，让平面和球面都走同一套 footprint 接口。
- 第五阶段实现 box 覆盖率积分。写 `gridTextureGradBox`，调大/调小 footprint 观察过糊、过锐和线宽丢失，并把 `p +- w/2` 覆盖公式写成旁注。
- 第六阶段做策略对比。用 `iMouse.x` 或固定分屏对比 naive、解析 box filter、简单 `smoothstep` 线宽和 supersampling 四种网格过滤策略。
- 第七阶段测不同表面。把同一网格投到平面、球体和倾斜墙面，验证不同表面不需要各写一套过滤逻辑。
- 第八阶段写边界说明。它属于程序纹理抗锯齿章节；box filter 稳定但不一定最锐，复杂程序图案需要重新推导积分。
- 增加 `p +- w/2` 覆盖可视化。对一个像素画出它在纹理空间中的 box footprint、跨越的 grid 周期和被格线覆盖的比例，让解析积分不只是公式。
- 做 ray differential 误差测试。比较邻近像素 ray 投到切平面、直接用屏幕导数估计、固定 footprint 三种方法，记录斜视角和球面边缘的误差。
- 做线宽与频率矩阵。横轴为 grid 频率，纵轴为 footprint 尺寸，显示 alias、过糊、正确过滤和线条消失四类区域。
- 做 MIT 工具卡。把 `gridTexture`、`gridTextureGradBox`、ray differential 生成函数和适用边界整理成可复用公式页。
- 前端学习页建议提供 naive/filtered 分屏、footprint overlay、surface selector 和 filter strategy selector，作为程序纹理 AA 核心教材。

### 二次复查记录

这条应放进“程序化纹理抗锯齿：footprint、box filter 与 ray differential”章节。它的重点不是球和平面场景，而是对比 `gridTexture` 的朴素 `fract+step` 与 `gridTextureGradBox` 的解析过滤。后者先用 `ddx/ddy` 估计像素在网格纹理空间里的覆盖宽度，再直接积分格线覆盖率。

源码里最值得学习的是 ray differential 的来源。因为这是解析 raytrace 而不是传统 rasterizer，主函数对当前像素、右邻像素、上邻像素分别调用 `calcRayForPixel`，再把邻近射线与当前命中点切平面求交，得到 `ddx_pos/ddy_pos`，最后转成 `ddx_uv/ddy_uv` 提供给 grid filter。

教学上它应作为“程序图案也要采样理论”的核心案例。屏幕分割 `iMouse.x` 让 naive 和 filtered 结果同屏对比，能直接说明远处格线 alias 的原因。局限是 box filter 只适用于这类周期网格，复杂图案需要重新推导 footprint 积分。

### 质量审计记录

审计结论：这是 IQ 的 MIT 授权程序化网格过滤教材，核心是对周期 grid 做解析 box filter，并手动构造 ray differentials。它应放在 sampling theory/程序纹理 AA 章节。

教学拆解应分两步：先对比 `gridTexture` 的 `fract+step` alias 与 `gridTextureGradBox` 的 footprint 积分；再讲 differential 的来源，因为 raytrace 场景没有自动 rasterizer 导数，源码通过当前像素、右邻像素和上邻像素的相机 ray 求交，把相邻 hit point 差转成 `ddx_uv/ddy_uv`。

质量边界：box filter 稳定但不一定最锐利，只覆盖 2D 周期网格这一类图案；复杂程序纹理需要重新推导积分。手册中可与 Sphere antialias 并列：一个处理纹理 footprint，一个处理几何 silhouette coverage。
