# 1. 基础语言：坐标、形状、随机与读代码

[返回总目录](../shader-learning-book.md)

让学习者能读懂单个 fragment 如何从坐标、时间和颜色函数生成画面。

## 1.1 坐标系统、时间驱动与调色

掌握 fragCoord 到 UV、屏幕比例修正、时间动画、palette、gamma 和基础颜色输出。

### 要掌握的概念

- fragCoord
- iResolution
- UV 归一化
- 时间动画
- palette
- gamma

### 练习目标

- 复刻一个居中图形
- 写一个随时间变化的调色函数
- 把画面拆成前景/背景两层

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 1 | tutorial | 一个 shader art 入门型发光图案。它用规范化坐标、重复空间、距离线条和调色板函数构造对称的霓虹徽章。适合学习如何从一个片元坐标出发，逐步得到重复图形、颜色变化和 glow，而不是学习复杂 3D 或物理渲染。 | [doc](../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 1 | tutorial | 一个早期 Shadertoy GLSL 2D 入门教程合集。它把 28 个教程塞进同一个 Image pass，通过 TUTORIAL 宏切换章节，从最基础的颜色输出、坐标系统和形状函数，一路讲到抗锯齿、混色、变换、动画、纹理、鼠标输入和伪随机。适合作为 AI/人类学习 2D shader 基础概念的结构化样本。 | [doc](../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 1 | tutorial | 一个余弦调色板公式演示 shader。它用四个 vec3 参数控制中心、幅度、频率和相位，快速生成可循环、平滑、便宜的颜色序列，并展示七组不同参数的结果。适合学习程序配色、shader 调色板和无查表渐变。 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) |
| 223 | Will it blend / 颜色插值方式对比 shader | 2 | reference | 一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。 | [doc](../../deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| 165 | [SIG2014] - Total Noob / 极坐标入门 shader | 1 | tutorial | 一个极坐标入门 shader：把屏幕点转为角度和半径，用角度控制循环 RGB 颜色，用径向反比衰减画出发光圆环。代码简单但完整展示了 polar mapping、时间变色和基础 glow 的组合。 | [doc](../../deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 369 | Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 1 | tutorial | 一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。 | [doc](../../deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| 951 | Sphere mappings / 球面 UV/投影方案对比 shader | 2 | tutorial | 一个球面 UV/投影方案对比 shader。它用同一个程序网格函数分别测试 cube projection、triplanar、HEALPix 和 spherical coordinates，并把结果绘制在 ray-sphere 命中的球面与背景方向上。不同颜色和网格变形直接展示了各投影的 seam、极区压缩和面切换问题。 在学习地图里，它是“坐标映射本身… | [doc](../../deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| 233 | glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 2 | tutorial | 一个极坐标噪声驱动的发光环测试 shader。它把屏幕空间映射成环形坐标，用火焰噪声生成边缘扰动，再用紫蓝色 ramp 着色，适合学习选中轮廓、能量护盾或圆形 UI glow 的基础做法。 | [doc](../../deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |
| 938 | Glossy Gradients / 极简迭代余弦渐变 shader | 1 | case-study | 一个极简迭代余弦渐变 shader。它用两个标量 a 和 d 在 8 次循环中互相反馈，把屏幕坐标转成弯曲的参数场；随后用两层 cosine 把参数场映射为柔和、高亮、带虹彩边缘的 glossy gradient。视觉像液态玻璃或珍珠膜，但完全由数学渐变生成。 在学习地图里，它是“少量公式如何做高级背景质感”的案例。它不教物理材质，而教如何用反馈坐标和余弦… | [doc](../../deep-generated/shaders/lX2GDR-Glossy_Gradients.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 9 | Shader Art Coding Introduction / shader art 入门型发光图案 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../../deep-generated/shaders/mtyGWy-Shader_Art_Coding_Introduction.md) |
| 34 | GLSL 2D Tutorials / 早期 Shadertoy GLSL 2D 入门教程合集 | 坐标系统、时间驱动与调色 | 1 | tutorial | 99 | [doc](../../deep-generated/shaders/Md23DV-GLSL_2D_Tutorials.md) |
| 43 | Palettes / 余弦调色板公式演示 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 98 | [doc](../../deep-generated/shaders/ll2GD3-Palettes.md) |
| 223 | Will it blend / 颜色插值方式对比 shader | 坐标系统、时间驱动与调色 | 2 | reference | 95 | [doc](../../deep-generated/shaders/lsdGzN-Will_it_blend.md) |
| 165 | [SIG2014] - Total Noob / 极坐标入门 shader | 坐标系统、时间驱动与调色 | 1 | tutorial | 92 | [doc](../../deep-generated/shaders/XdlSDs-_SIG2014_-_Total_Noob.md) |
| 369 | Smooth HSV / 平滑 HSV 转 RGB 的颜色空间演示 | 坐标系统、时间驱动与调色 | 1 | tutorial | 92 | [doc](../../deep-generated/shaders/MsS3Wc-Smooth_HSV.md) |
| 951 | Sphere mappings / 球面 UV/投影方案对比 shader | 坐标系统、时间驱动与调色 | 2 | tutorial | 92 | [doc](../../deep-generated/shaders/4sjXW1-Sphere_mappings.md) |
| 233 | glow shader test 2 / 极坐标噪声驱动的发光环测试 shader | 坐标系统、时间驱动与调色 | 2 | tutorial | 86 | [doc](../../deep-generated/shaders/4dSfDK-glow_shader_test_2.md) |
| 938 | Glossy Gradients / 极简迭代余弦渐变 shader | 坐标系统、时间驱动与调色 | 1 | case-study | 82 | [doc](../../deep-generated/shaders/lX2GDR-Glossy_Gradients.md) |

## 1.2 2D 形状函数、mask 与抗锯齿

用距离、step/smoothstep、局部坐标和导数过滤画出稳定的二维图形。

### 要掌握的概念

- shape mask
- smoothstep
- 2D SDF
- 局部坐标
- fwidth
- 导数抗锯齿

### 练习目标

- 写 circle/box/segment mask
- 做一个分层 2D 海报
- 对比硬边和 fwidth 抗锯齿

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 78 | 2d signed distance functions / 2D SDF 教程型 shader | 2 | tutorial | 一个 2D SDF 教程型 shader。它集中展示基本 2D 距离函数、布尔组合、圆角/平滑合并、填充/边框 mask、环境遮蔽和 cone-marched 软阴影，适合作为构建 2D shader UI、图标和小游戏光照的基础参考。 | [doc](../../deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) |
| 511 | Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 3 | tutorial | 一个二次 Bezier SDF 的教学实现。它完整展示了如何通过三次方程求最近点，并补上曲线两侧符号、控制点和等距线可视化。 | [doc](../../deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| 560 | Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 3 | tutorial | 一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。 | [doc](../../deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
| 227 | Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2 | tutorial | 一个 2D 卡通笑脸绘制教程 shader。它把头、眼睛、眉毛、嘴和腮红拆成独立函数，用局部坐标、smoothstep mask、渐变和镜像组合出干净的表情图标，并保留鼠标驱动的简单互动。 | [doc](../../deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| 844 | Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 3 | tutorial | 一个很适合作教学的 DFT 曲线插值 shader。它把离散点路径拆成 Fourier 系数，再在片元里重建连续曲线，显示“有限点集如何变成平滑周期曲线”。 | [doc](../../deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| 173 | Hexagons - distance / 二维六边形距离函数演示 | 2 | tutorial | 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 | [doc](../../deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| 790 | Smoothsteps / smoothstep 家族函数的可视化教材 shader | 1 | tutorial | 一个 smoothstep 家族函数的可视化教材 shader。它实现九种过渡函数，并为每种函数显示 smoothstep 曲线、inverse smoothstep、一阶导数和二阶导数。左侧面板展示值域映射和反函数，右侧面板展示速度和曲率变化，让学习者能比较 polynomial、rational、piecewise 和 trigonometric 过渡… | [doc](../../deep-generated/shaders/st2BRd-Smoothsteps.md) |
| 730 | Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例 | 2 | tutorial | 一个面向实用绘制的 2D SDF 线段库示例。它用 LineDistField 将任意端点线段转换到局部坐标，统一处理线宽、长度、圆角端点和虚线切分，再通过导数 dFdy 把距离场转成抗锯齿覆盖率。包装函数分别提供像素单位线、UV 单位线、填充线、描边线和虚线，mainImage 则把这些能力摆成测试板。 在学习地图里，它适合放在“2D SDF 图形与 U… | [doc](../../deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| 930 | 2D SDF Toy / 2D SDF 调试与教学 shader | 2 | tutorial | 一个 2D SDF 调试与教学 shader。它提供 circle、box、line、segment、hard union、smooth union 等基础距离函数，并用多种显示模式展示距离渐变、零等值线、等距线、solid mask 和正负极性；鼠标交互可显示 2D raymarch 的安全步进圆和射线路径，是理解 SDF 与 sphere tracin… | [doc](../../deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| 934 | filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader | 3 | tutorial | 一个程序棋盘格解析滤波教学 shader。它在 ray traced 3D 场景中计算当前像素的 UV footprint，再用 checker 函数的 box-filter 积分近似返回平均黑白值，从而减少远处和斜视角棋盘格的摩尔纹。画面用竖直分割线对比未滤波点采样和解析滤波结果。 在学习地图里，它是“程序纹理也需要 mipmap 思维”的案例。没有贴图… | [doc](../../deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| 344 | Isoline triangle / fwidth 等值线三角图案 shader | 3 | tutorial | 一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。 | [doc](../../deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| 415 | Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 3 | tutorial | 一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。 | [doc](../../deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |
| 429 | Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 3 | tutorial | 一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。 | [doc](../../deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md) |
| 657 | Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 3 | tutorial | 非对称矩形石板 tiling shader。它先用随机 span 算出当前 tile id 和尺寸，再推导局部 UV、边界距离、圆角缝隙、稳定调色和每块独立纹理采样，是学习程序化砖块/石板材质生成的实用模板。 | [doc](../../deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md) |
| 694 | Favela / “六边形网格里的等距城市生成器” | 4 | core | Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。 | [doc](../../deep-generated/shaders/ldGcDh-Favela.md) |
| 625 | Planetary gears / 2D 程序齿轮动画 | 2 | tutorial | Planetary gears 是一个 2D 程序齿轮动画。它用极坐标 sine 周期函数生成齿形，用数值梯度把隐式函数转成边界距离，再用 smoothstep 抗锯齿绘制多个旋转齿轮。它适合作为机械图案、SVG-like shader shape 和 polar SDF 的参考。 | [doc](../../deep-generated/shaders/MsGczV-Planetary_gears.md) |
| 479 | Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 3 | tutorial | 一个平滑 Voronoi 等值线示例。它用 inverse-power 累积生成连续 Voronoi 标量场，再用数值梯度调节 contour 宽度，在不做多采样的情况下得到稳定的平滑轮廓。 | [doc](../../deep-generated/shaders/4sdXDX-Smooth_Voronoi_Contours.md) |
| 522 | Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 4 | core | 一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。 | [doc](../../deep-generated/shaders/MljXzz-Isometric_City_2.5D.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 78 | 2d signed distance functions / 2D SDF 教程型 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/4dfXDn-2d_signed_distance_functions.md) |
| 511 | Bezier - Signed Distance / 二次 Bezier SDF 的教学实现 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/ltXSDB-Bezier_-_Signed_Distance.md) |
| 560 | Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/XtBfzz-Filtered_grid_box_2D_.md) |
| 227 | Smiley Tutorial / 2D 卡通笑脸绘制教程 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/lsXcWn-Smiley_Tutorial.md) |
| 844 | Fourier - interpolation / 很适合作教学的 DFT 曲线插值 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/4lGSDw-Fourier_-_interpolation.md) |
| 173 | Hexagons - distance / 二维六边形距离函数演示 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/Xd2GR3-Hexagons_-_distance.md) |
| 790 | Smoothsteps / smoothstep 家族函数的可视化教材 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 93 | [doc](../../deep-generated/shaders/st2BRd-Smoothsteps.md) |
| 730 | Glorious Line Algorithm / 面向实用绘制的 2D SDF 线段库示例 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 93 | [doc](../../deep-generated/shaders/4tc3DX-Glorious_Line_Algorithm.md) |
| 930 | 2D SDF Toy / 2D SDF 调试与教学 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 93 | [doc](../../deep-generated/shaders/XsyGRW-2D_SDF_Toy.md) |
| 934 | filtered checker (box, 2D) / 程序棋盘格解析滤波教学 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/XlcSz2-filtered_checker_box_2D_.md) |
| 344 | Isoline triangle / fwidth 等值线三角图案 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/Xt3yDS-Isoline_triangle.md) |
| 415 | Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/WtScDt-Bandlimited_Synthesis_1.md) |
| 429 | Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/ldscWH-Smooth_Noise_Contours.md) |
| 657 | Straight Flagstone Tiles / 非对称矩形石板 tiling shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/7tKGRc-Straight_Flagstone_Tiles.md) |
| 694 | Favela / “六边形网格里的等距城市生成器” | 2D 形状函数、mask 与抗锯齿 | 4 | core | 92 | [doc](../../deep-generated/shaders/ldGcDh-Favela.md) |
| 625 | Planetary gears / 2D 程序齿轮动画 | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 91 | [doc](../../deep-generated/shaders/MsGczV-Planetary_gears.md) |
| 479 | Smooth Voronoi Contours / 平滑 Voronoi 等值线示例 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/4sdXDX-Smooth_Voronoi_Contours.md) |
| 522 | Isometric City 2.5D / 纯 2D 片元实现的等距城市 | 2D 形状函数、mask 与抗锯齿 | 4 | core | 91 | [doc](../../deep-generated/shaders/MljXzz-Isometric_City_2.5D.md) |
| 216 | NEON LOVE / 二次贝塞尔 SDF 霓虹心形 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/WdK3Dz-NEON_LOVE.md) |
| 204 | Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../../deep-generated/shaders/llSyDh-Hexagonal_Maze_Flow.md) |
| 478 | ice and fire / 抖动三角晶格着色器 | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 90 | [doc](../../deep-generated/shaders/MdfBzl-ice_and_fire.md) |
| 558 | Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../../deep-generated/shaders/NlK3Wt-Cyberspace_data_warehouse.md) |
| 967 | Smoothstep Integral / 用蝴蝶振翅演示 smoothstep 积分的动画教学 shader | 2D 形状函数、mask 与抗锯齿 | 3 | tutorial | 90 | [doc](../../deep-generated/shaders/sdBSWc-Smoothstep_Integral.md) |
| 979 | Glowing Offset Triangles / 程序化发光三角裂缝 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 90 | [doc](../../deep-generated/shaders/flt3zl-Glowing_Offset_Triangles.md) |
| 442 | Ring Twister / 完全 2D 的扭转环带 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 89 | [doc](../../deep-generated/shaders/Xt23z3-Ring_Twister.md) |
| 813 | [SIG15] sigmoids n sines / 纯数学 2D procedural 条目 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 89 | [doc](../../deep-generated/shaders/ltfXzj-_SIG15_sigmoids_n_sines.md) |
| 424 | Heart - 2D / 极简 2D 心形公式 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 88 | [doc](../../deep-generated/shaders/XsfGRn-Heart_-_2D.md) |
| 153 | square wave / Fourier epicycle 方波/三角波构造示意 shader | 2D 形状函数、mask 与抗锯齿 | 2 | tutorial | 88 | [doc](../../deep-generated/shaders/4tXSzM-square_wave.md) |
| 306 | Circle pattern / 交错双网格程序图案 | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../../deep-generated/shaders/lss3Df-Circle_pattern.md) |
| 854 | Hexagon X5 / log-polar 六边形 Truchet 图案 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 88 | [doc](../../deep-generated/shaders/4cVfWG-Hexagon_X5.md) |
| 122 | isovalues 3 / 短小的噪声等值线反馈 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../../deep-generated/shaders/ldfczS-isovalues_3.md) |
| 133 | Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../../deep-generated/shaders/4td3zj-Raymarched_Hexagonal_Truchet.md) |
| 221 | Hex marching / 六边形平面层叠出来的霓虹隧道 shader | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../../deep-generated/shaders/NdKyDw-Hex_marching.md) |
| 325 | Weird Truchet / New Keyboard / log-polar Truchet 图案练习 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../../deep-generated/shaders/4ccfRn-Weird_Truchet_New_Keyboard.md) |
| 487 | Jeweled Vortex / 以复平面/极坐标幂变换为核心的 2D 数学漩涡 | 2D 形状函数、mask 与抗锯齿 | 3 | core | 88 | [doc](../../deep-generated/shaders/fdjfDc-Jeweled_Vortex.md) |
| 586 | A Spiral of Circles / 极简螺旋圆点动画 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 87 | [doc](../../deep-generated/shaders/Md2yWR-A_Spiral_of_Circles.md) |
| 341 | Overly satisfying / 极坐标同心弧动画 shader | 2D 形状函数、mask 与抗锯齿 | 2 | core | 87 | [doc](../../deep-generated/shaders/Mts3zM-Overly_satisfying.md) |
| 110 | Triangle Grid Contouring / 三角网格等值线绘制实验 | 2D 形状函数、mask 与抗锯齿 | 3 | case-study | 87 | [doc](../../deep-generated/shaders/WtfGDX-Triangle_Grid_Contouring.md) |
| 486 | cube wave 3 / 极简的线框立方体波 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 86 | [doc](../../deep-generated/shaders/lcSGDD-cube_wave_3.md) |
| 552 | Waves / 极简发光波形 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 86 | [doc](../../deep-generated/shaders/4dsGzH-Waves.md) |
| 587 | tiles, interesting patterns / 短小的旋转 tile pattern shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 86 | [doc](../../deep-generated/shaders/mdBSRt-tiles_interesting_patterns.md) |
| 258 | DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/wtcSzN-DVD_Bounce.md) |
| 292 | rosace 3c / 短代码极坐标花结 shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/Ms3SzB-rosace_3c.md) |
| 400 | Segmented spiral whirlpool / 短小的极坐标分段 SDF 漩涡 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/4ctcRl-Segmented_spiral_whirlpool.md) |
| 611 | 70s Melt / 正弦迭代 warp 的迷幻色场 | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/XsX3zl-70s_Melt.md) |
| 706 | wave greek frieze 5 (animated) / 极坐标螺旋饰带 shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/XtSBDK-wave_greek_frieze_5_animated_.md) |
| 141 | Discoteq 2 / 18 行的极简发光线条 shader | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 85 | [doc](../../deep-generated/shaders/DtXfDr-Discoteq_2.md) |
| 385 | Shiny Circle / 低复杂度的 2D 发光圆环 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 85 | [doc](../../deep-generated/shaders/ltBXRc-Shiny_Circle.md) |
| 738 | Time Coordinates / Doctor Who 风格的时间坐标线框 shader | 2D 形状函数、mask 与抗锯齿 | 2 | case-study | 85 | [doc](../../deep-generated/shaders/Xd2XWR-Time_Coordinates.md) |
| 111 | Bubbles / 极简二维气泡动画 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../../deep-generated/shaders/4dl3zn-Bubbles.md) |
| 323 | [SH2014] Cellular / 简洁的 2D 细胞图案动画 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../../deep-generated/shaders/Xs2GDd-_SH2014_Cellular.md) |
| 329 | Supah frosted glass / 极简 frosted glass 遮罩实验 | 2D 形状函数、mask 与抗锯齿 | 1 | tutorial | 84 | [doc](../../deep-generated/shaders/7tyyDy-Supah_frosted_glass.md) |
| 364 | Pretty Hip / 极简 2D 菱形方格动效 | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/XsBfRW-Pretty_Hip.md) |
| 764 | Flower of life RGB / 基于 hex 坐标和 RGB 时间偏移的六角对称图案 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/4dGGzc-Flower_of_life_RGB.md) |
| 841 | Deform - square tunnel / 2D 方形 tunnel 平面变形 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/Ms2SWW-Deform_-_square_tunnel.md) |
| 179 | Fovea detector / 用于观察中央凹视觉范围的感知实验 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 83 | [doc](../../deep-generated/shaders/4dsXzM-Fovea_detector.md) |
| 736 | Snow (as shown in sweden) / 无状态的 2D 多层降雪 shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 83 | [doc](../../deep-generated/shaders/Mdt3Df-Snow_as_shown_in_sweden_.md) |
| 959 | Light Circles / 19 行极简日食 halo shader | 2D 形状函数、mask 与抗锯齿 | 1 | case-study | 82 | [doc](../../deep-generated/shaders/MlyGzW-Light_Circles.md) |

## 1.3 Hash、随机、噪声与 fBM

理解 shader 中没有资产时如何生成可控随机、纹理、云、山、水面和扰动。

### 要掌握的概念

- hash
- value noise
- simplex/perlin
- fBM
- ridged noise
- domain warp

### 练习目标

- 实现一个 hash 工具函数
- 把单层 noise 叠成 fBM
- 用噪声驱动颜色、法线或位移

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | 2 | reference | 一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。 | [doc](../../deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 210 | Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | 2 | reference | 一个 GPU hash 函数论文配套可视化 shader。它收集多种常见 hash/RNG 实现，并把输出按 bitplane 或 RGB 形式铺成网格，方便直接观察随机函数的条纹、相关性和位分布质量。 | [doc](../../deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 311 | 1D, 2D & 3D Value Noise / value noise 教学 shader | 2 | tutorial | 一个 value noise 教学 shader。它实现 1D、2D、3D 三个版本的整数格 value noise 和 fbm，并在同一画面里分别展示曲线、平面纹理和三维球体/地面材质效果。 | [doc](../../deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 491 | Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | 1 | tutorial | 一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。 | [doc](../../deep-generated/shaders/MslGD8-Voronoi_-_basic.md) |
| 613 | Noise - value - 2D / 这是一个 2D value noise 教学 shader | 1 | tutorial | 这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。 | [doc](../../deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md) |
| 637 | Noise - gradient - 2D / gradient noise 教学 shader | 1 | tutorial | Noise - gradient - 2D 是一个 gradient noise 教学 shader。它用格点随机梯度向量和局部位移点积生成连续噪声，并展示单层 noise 与 4 octave fBM 的差异。适合和 lsf3WH 的 value noise 成对学习，理解程序噪声质量与计算成本之间的权衡。 | [doc](../../deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md) |
| 126 | Voronoise / Voronoi 与噪声之间的连续泛化函数 | 2 | tutorial | 一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。 | [doc](../../deep-generated/shaders/Xd23Dh-Voronoise.md) |
| 283 | Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | 2 | tutorial | 一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。 | [doc](../../deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| 431 | Noise Lab (3D) / 3D noise lab 教学 shader | 2 | tutorial | 一个 3D noise lab 教学 shader。它在同一场景中实现 value/perlin/simplex noise，并展示普通累加、绝对值累加、sin 变体等组合如何生成云、火、大理石和球体纹理。 | [doc](../../deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |
| 652 | 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | 2 | tutorial | MIT 许可的 3D simplex noise 教学 shader。它完整实现 random3、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。 | [doc](../../deep-generated/shaders/XsX3zB-3d_simplex_noise.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | 3 | tutorial | 一个 IQ 的 domain warping 教学型 shader。它用多层 fbm 输出去扭曲下一层 fbm 的输入坐标，生成类似大理石、烟雾和流体颜料的连续纹理，再用手动导数法线做浅浮雕光照。适合学习程序纹理中“噪声驱动噪声”的域扭曲。 | [doc](../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 117 | Warping - procedural 1 / 经典二维域扭曲纹理 | 3 | tutorial | 一个经典二维域扭曲纹理。它用多层 fbm 先生成低频偏移，再用偏移后的坐标生成二级位移和最终强度场，配合差分法线与调色，把纯噪声变成类似大理石、云纹或流体褶皱的程序图案。 | [doc](../../deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| 453 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | 4 | reference | 一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。 | [doc](../../deep-generated/shaders/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 885 | Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例 | 1 | tutorial | 二维 simplex noise 与四层分形噪声教学案例。它用极短 GLSL 展示 simplex lattice 的 skew/unskew、三角形顶点梯度插值和 h^4 权重衰减，并用左右分屏比较单层高频噪声与四 octave fBM 的视觉差异。适合作为程序纹理、云雾、水面和地形扰动的基础函数条目。 | [doc](../../deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| 77 | Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | 2 | tutorial | 一个正确计算 Voronoi 细胞内部距离和边界的教学 shader。它先找到最近特征点，再用最近点与邻居点的中垂线计算 cell 内部到边界的真实距离，从而得到不退化的灰色等距线和精确黄色边界。 | [doc](../../deep-generated/shaders/ldl3W8-Voronoi_-_distances.md) |
| 94 | Base warp fBM / domain-warped fBM 基础纹理 | 2 | tutorial | 一个 domain-warped fBM 基础纹理。它用嵌套 fbm 反复扭曲采样坐标，让普通 value noise 变成流动的粉紫云雾/液体纹理，并用自定义 colormap 映射成高饱和色块。 | [doc](../../deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) |
| 324 | noise distributions / 随机分布教学 shader | 2 | tutorial | 一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。 | [doc](../../deep-generated/shaders/4ssXRX-noise_distributions.md) |
| 906 | Voronoi - smooth / smooth Voronoi 教学 shader | 1 | tutorial | 一个 smooth Voronoi 教学 shader。它遍历周围 25 个 cell 特征点，计算到每个点的距离和 cell 颜色；不是使用不连续的 min 选最近点，而是用带宽度参数 w 的 smooth-min 同时融合距离和颜色。画面左侧使用近似 hard min，右侧使用 smooth min，并用三行展示距离、颜色和形体感的差异。 在学习地图里… | [doc](../../deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 22 | Hash without Sine / 跨平台 hash 函数工具 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../../deep-generated/shaders/4djSRW-Hash_without_Sine.md) |
| 210 | Hash Functions for GPU Rendering / GPU hash 函数论文配套可视化 shader | Hash、随机、噪声与 fBM | 2 | reference | 97 | [doc](../../deep-generated/shaders/XlGcRh-Hash_Functions_for_GPU_Rendering.md) |
| 311 | 1D, 2D & 3D Value Noise / value noise 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 97 | [doc](../../deep-generated/shaders/4dS3Wd-_1D_2D_3D_Value_Noise.md) |
| 491 | Voronoi - basic / 最小 2D Voronoi/Worley 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../../deep-generated/shaders/MslGD8-Voronoi_-_basic.md) |
| 613 | Noise - value - 2D / 这是一个 2D value noise 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../../deep-generated/shaders/lsf3WH-Noise_-_value_-_2D.md) |
| 637 | Noise - gradient - 2D / gradient noise 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 96 | [doc](../../deep-generated/shaders/XdXGW8-Noise_-_gradient_-_2D.md) |
| 126 | Voronoise / Voronoi 与噪声之间的连续泛化函数 | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/Xd23Dh-Voronoise.md) |
| 283 | Noise - value - 3D / MIT 许可的 3D value noise 教程 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/4sfGzS-Noise_-_value_-_3D.md) |
| 431 | Noise Lab (3D) / 3D noise lab 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/4sc3z2-Noise_Lab_3D_.md) |
| 652 | 3d simplex noise / MIT 许可的 3D simplex noise 教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/XsX3zB-3d_simplex_noise.md) |
| 41 | Warping - procedural 2 / IQ 的 domain warping 教学型 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/lsl3RH-Warping_-_procedural_2.md) |
| 117 | Warping - procedural 1 / 经典二维域扭曲纹理 | Hash、随机、噪声与 fBM | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/4s23zz-Warping_-_procedural_1.md) |
| 453 | Tileable Perlin-Worley 3D / 用于体积云的 tileable 3D Perlin-Worle... | Hash、随机、噪声与 fBM | 4 | reference | 96 | [doc](../../deep-generated/shaders/3dVXDc-Tileable_Perlin-Worley_3D.md) |
| 885 | Noise - simplex - 2D / 二维 simplex noise 与四层分形噪声教学案例 | Hash、随机、噪声与 fBM | 1 | tutorial | 95 | [doc](../../deep-generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md) |
| 77 | Voronoi - distances / 正确计算 Voronoi 细胞内部距离和边界的教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/ldl3W8-Voronoi_-_distances.md) |
| 94 | Base warp fBM / domain-warped fBM 基础纹理 | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/tdG3Rd-Base_warp_fBM.md) |
| 324 | noise distributions / 随机分布教学 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/4ssXRX-noise_distributions.md) |
| 906 | Voronoi - smooth / smooth Voronoi 教学 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 94 | [doc](../../deep-generated/shaders/ldB3zc-Voronoi_-_smooth.md) |
| 802 | A faster triangle noise / 随机分布可视化 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 94 | [doc](../../deep-generated/shaders/4t2SDh-A_faster_triangle_noise.md) |
| 403 | Warping - procedural 4 / 经典 2D FBM domain warping 示例 | Hash、随机、噪声与 fBM | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/MdSXzz-Warping_-_procedural_4.md) |
| 428 | Analytic Normals 3D / 3D value noise 解析法线教学 shader | Hash、随机、噪声与 fBM | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/XttSz2-Analytic_Normals_3D.md) |
| 791 | Visualizing Curl Noise / “curl 场驱动坐标反馈”的视觉化样本 | Hash、随机、噪声与 fBM | 4 | core | 94 | [doc](../../deep-generated/shaders/mlsSWH-Visualizing_Curl_Noise.md) |
| 279 | Noise animation - Lava / 基于 flow noise 的二维熔岩动画 | Hash、随机、噪声与 fBM | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/lslXRS-Noise_animation_-_Lava.md) |
| 808 | Voronoi - metrics / 展示 Voronoi 距离度量影响的基础 shader | Hash、随机、噪声与 fBM | 1 | tutorial | 92 | [doc](../../deep-generated/shaders/MdSGRc-Voronoi_-_metrics.md) |
| 68 | Noise animation - Electric / 二维电场噪声动画 | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../../deep-generated/shaders/ldlXRS-Noise_animation_-_Electric.md) |
| 441 | Quasi Infinite Zoom Voronoi / Voronoi 版 quasi infinite zoom s... | Hash、随机、噪声与 fBM | 3 | core | 92 | [doc](../../deep-generated/shaders/XlBXWw-Quasi_Infinite_Zoom_Voronoi_.md) |
| 286 | Noise animation - Flow / 归一化向量场驱动的 flow-noise 螺旋火焰 shader | Hash、随机、噪声与 fBM | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/MdlXRS-Noise_animation_-_Flow.md) |
| 535 | Rounded Voronoi Borders / 圆角 Voronoi 边界材质 | Hash、随机、噪声与 fBM | 3 | tutorial | 91 | [doc](../../deep-generated/shaders/ll3GRM-Rounded_Voronoi_Borders.md) |
| 741 | Noise Flow Lines / 二维噪声流线实时近似方案 | Hash、随机、噪声与 fBM | 3 | core | 91 | [doc](../../deep-generated/shaders/lsyfDV-Noise_Flow_Lines.md) |
| 671 | 3D Cellular Tiling / 用可重复 cellular tile 伪造 3D Vorono... | Hash、随机、噪声与 fBM | 4 | core | 91 | [doc](../../deep-generated/shaders/ld3Szs-3D_Cellular_Tiling.md) |
| 106 | Digital Brain / Voronoi 科技网络纹理 | Hash、随机、噪声与 fBM | 2 | core | 90 | [doc](../../deep-generated/shaders/4sl3Dr-Digital_Brain.md) |
| 448 | Spherical voronoi / 球面 Voronoi 分布算法可视化 | Hash、随机、噪声与 fBM | 3 | tutorial | 90 | [doc](../../deep-generated/shaders/MtBGRD-Spherical_voronoi.md) |
| 653 | Swirly Thing / Curl noise 纹理流动 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../../deep-generated/shaders/4s23WK-Swirly_Thing.md) |
| 681 | Blocks / 纹理化二维 Voronoi 方块 shader | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../../deep-generated/shaders/lsSGRc-Blocks.md) |
| 734 | Soap bubbles 2D / 绿色背景上的多层透明肥皂泡 | Hash、随机、噪声与 fBM | 3 | core | 90 | [doc](../../deep-generated/shaders/llsSDf-Soap_bubbles_2D.md) |
| 634 | Rorschach test / 镜像阈值噪声生成墨迹图案的 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 89 | [doc](../../deep-generated/shaders/Md33zB-Rorschach_test.md) |
| 412 | Vorocracks marble / Voronoi 裂纹 marble 纹理 | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../../deep-generated/shaders/Xs3fR4-Vorocracks_marble.md) |
| 826 | Noise 3D Fly Through / 三维噪声等值面飞行 raymarch shader | Hash、随机、噪声与 fBM | 3 | core | 89 | [doc](../../deep-generated/shaders/4ddXW4-Noise_3D_Fly_Through.md) |
| 235 | Dynamism / “噪声梯度的散度”可视化 shader | Hash、随机、噪声与 fBM | 4 | advanced | 89 | [doc](../../deep-generated/shaders/MtKSWW-Dynamism.md) |
| 474 | Fractal Tiling / 六层随机 cell tiling | Hash、随机、噪声与 fBM | 1 | tutorial | 88 | [doc](../../deep-generated/shaders/Ml2GWy-Fractal_Tiling.md) |
| 974 | Noise Holes / 把 simplex noise 转成“彩色纸层洞”的 2D s... | Hash、随机、噪声与 fBM | 2 | tutorial | 88 | [doc](../../deep-generated/shaders/XdyXz3-Noise_Holes.md) |
| 25 | 2D Clouds / 轻量 2D 程序云 shader | Hash、随机、噪声与 fBM | 2 | tutorial | 87 | [doc](../../deep-generated/shaders/4tdSWr-2D_Clouds.md) |
| 944 | Snowy / 纯程序 2D 雪景 shader | Hash、随机、噪声与 fBM | 2 | case-study | 86 | [doc](../../deep-generated/shaders/4dl3R4-Snowy.md) |
| 703 | Synth waves / 由 simplex noise 驱动的彩色波形线场 shader | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../../deep-generated/shaders/Wts3DB-Synth_waves.md) |
| 861 | Gradient Flow / 纯 2D mesh gradient / wave warp... | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../../deep-generated/shaders/wdyczG-Gradient_Flow.md) |
| 927 | Beautypi / 居中的程序化虹膜/眼睛 logo | Hash、随机、噪声与 fBM | 1 | case-study | 84 | [doc](../../deep-generated/shaders/lsfGRr-Beautypi.md) |

## 1.4 读 ShaderToy 工程、拆函数与调试

建立读源码顺序：先找 pass、入口、相机、map、shade、后处理，再记录可复用函数。

### 要掌握的概念

- Image/Buffer/Sound pass
- mainImage
- Common
- 宏开关
- 材质 ID
- 调试视图

### 练习目标

- 给一个 shader 画函数调用图
- 把大型 shader 拆成相机/几何/材质/后期四块
- 记录一个可复用函数库

### 读法

先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 91 | [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 3 | tutorial | 一个完全用 Shadertoy 实现的 raymarching 交互教程。它用 buffer 保存幻灯片状态和相机，用多个 scene mode 分阶段展示 SDF、ray、march step、交点、法线和光照，再用字体 pass 叠加说明文字和代码片段。 | [doc](../../deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 646 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 3 | tutorial | 交互式 raymarching 教程 shader。它用 Buffer A 绘制教程文字、按钮、示意图和预览框状态，Image pass 保留用户可编辑的 _mainImage()，让学习者逐步实现 SDF、sphere tracing、法线和光照，是 shader 教学界面设计的优秀参考。 | [doc](../../deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 395 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 3 | tutorial | 一个用于解释 SDF sphere tracing 的可视化 shader。它先在 GLSL 中搭建 2D 矢量绘图层，再把 SDF 场景、射线步进、当前安全半径、等值线和方向箭头画成教学图。 | [doc](../../deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| 152 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 3 | tutorial | 一个把 raymarching 过程本身 raymarch 出来的教学 shader。它先渲染球体和地板场景，再在同一 3D 空间中构造屏幕平面、射线方向、步进圆球、步长半径和路径线段，并对这些教学 gizmo 再次 raymarch，从而可视化 sphere tracing 的每一步。 | [doc](../../deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| 711 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 2 | tutorial | 一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。 | [doc](../../deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 91 | [SH17C] Raymarching tutorial / 完全用 Shadertoy 实现的 raymarching 交互教程 | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 100 | [doc](../../deep-generated/shaders/4dSfRc-_SH17C_Raymarching_tutorial.md) |
| 646 | [SH17C] Let's Make A Ray Marcher / 交互式 raymarching 教程 shader | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 97 | [doc](../../deep-generated/shaders/MdBfRK-_SH17C_Let_s_Make_A_Ray_Marcher.md) |
| 395 | SDF Tracing Visualization / 用于解释 SDF sphere tracing 的可视化 sh... | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 96 | [doc](../../deep-generated/shaders/lslXD8-SDF_Tracing_Visualization.md) |
| 152 | Raymarching in Raymarching / 把 raymarching 过程本身 raymarch 出来的... | 读 ShaderToy 工程、拆函数与调试 | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/wlSGWy-Raymarching_in_Raymarching.md) |
| 711 | 2D Vector Field Flow / 矢量场/速度场可视化工具 | 读 ShaderToy 工程、拆函数与调试 | 2 | tutorial | 91 | [doc](../../deep-generated/shaders/4s23DG-2D_Vector_Field_Flow.md) |
