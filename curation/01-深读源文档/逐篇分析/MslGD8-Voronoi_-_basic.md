# Voronoi - basic

```yaml
id: MslGD8
name: Voronoi - basic
author: iq
source_url: https://www.shadertoy.com/view/MslGD8
local_folder: assets/love-top-1000/000170-MslGD8-Voronoi_-_basic
render_sample: artifacts/render-samples/MslGD8-Voronoi_-_basic.png
deep_status: reviewed_visual_and_code
```

## 简介

一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。

## 视觉理解

截图是彩色 2D Voronoi 图案，cell 以蓝、黄、红、青等颜色区分，内部有从 feature point 向边界渐暗的阴影，每个 cell 中心有黑点。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::离散Voronoi邻域搜索
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    最终颜色：RGBA，显示空间
核心数据
    网格坐标：二维位置，Voronoi 单元空间
    最近点距离：非负距离，欧氏距离，单位=单元宽度
    单元配色标识：标识，最近特征点两路哈希之和，允许碰撞

顶层流程
    屏幕坐标 = 当前像素 / max(屏幕尺寸.x, 屏幕尺寸.y)
    网格频率 = 14 + 6 * sin(0.2 * 时间)
    网格坐标 = 网格频率 * 屏幕坐标
    最近点距离, 单元配色标识 = f在九个邻格中查找最近活动特征点(网格坐标, 时间)
    单元颜色 = 0.5 + 0.5 * cos(2π * 单元配色标识 + (0, 1, 2))
    单元颜色 *= clamp(1 - 0.4 * 最近点距离², 0, 1)
    单元颜色 -= 1 - smoothstep(0.08, 0.09, 最近点距离)
    最终颜色 = (单元颜色, 1)

关键子过程
函数 f在九个邻格中查找最近活动特征点(
    网格坐标: 二维位置<Voronoi单元空间>,
    时间: 标量<秒>
) -> (非负距离<欧氏单元距离>, 标识<配色键>):
    当前格 = floor(网格坐标)
    格内坐标 = fract(网格坐标)
    最近平方距离 = 8
    对 邻格偏移 遍历 [-1,1] × [-1,1]：
        随机相位 = f由整数格生成二维哈希(当前格 + 邻格偏移)
        [1] 特征点位置 = 0.5 + 0.5 * sin(时间 + 2π * 随机相位)
        到点向量 = 邻格偏移 - 格内坐标 + 特征点位置
        候选平方距离 = dot(到点向量, 到点向量)
        [2] 如果 候选平方距离 < 最近平方距离：
            最近平方距离 = 候选平方距离
            最近随机相位 = 随机相位
    返回 sqrt(最近平方距离), 最近随机相位.x + 最近随机相位.y

[3] 函数 f由配色标识与F1塑造细胞颜色(
    单元配色标识: 标识,
    最近点距离: 非负距离<欧氏单元距离>
) -> 颜色<显示RGB>
```

### 逻辑梳理

一句话心智模型：把每个像素交给附近九个活动特征点竞争，最近者决定细胞归属和颜色，到最近点的距离再塑造内部明暗与黑色种子点。

1. **进入等比例网格空间。** Image Pass 拿到像素、分辨率和时间，用画布较长边统一归一化两轴，再以随时间在 8 到 20 间变化的频率放大。产出的网格坐标进入 Voronoi 搜索，图案会周期性变密或变疏，同时避免非方形画布拉伸单元。
2. **准备附近九个候选格。** 网格坐标被拆成整数格编号和格内位置，算法固定枚举当前格周围 `3×3` 邻域。产出的九个候选格交给特征点生成步骤；循环无提前停止，每像素成本固定且较低。
3. **让特征点在本格内运动。** 每个候选格的哈希提供二维相位，`0.5+0.5*sin(...)` 将点限制在本格 `[0,1]²` 内连续往复。产出的活动特征点位置用于测距，因此边界和种子点随时间移动，但不需要纹理或上一帧状态。
4. **选出最近特征点。** 已有格内位置和九个活动点，本步比较平方欧氏距离并保留最小者，循环结束后只对胜者距离开根。产出的最近点距离决定内部塑形，胜者哈希之和作为下一步配色键；平方比较节省了八次不必要的开根。
5. **由归属与距离生成细胞颜色。** 单元配色标识进入余弦调色板，最近点距离再把颜色从种子附近向外压暗。产出的彩色细胞已经显出最近点分区；配色键不是唯一 ID，所以远处单元可能偶然同色，但几何归属不受影响。
6. **标出种子并写出画面。** 上一步已有单元颜色和 F1 欧氏距离，距离约小于 `0.09` 的区域减去亮遮罩形成黑点，最后写出 RGBA。最终画面同时显示细胞归属、内部距离和活动特征点；源码只计算 F1，不包含真实边界距离或 F2。

### 关键算法

**1. 格内活动特征点。** GLSL 的 `0.5+0.5*sin(iTime+6.2831*o)` 以 `o=hash(n+g)` 作为每个格点独立的二维相位。`0.5` 是格子中心，`0.5` 是运动半径，正弦值域 `[-1,1]` 被映射到 `[0,1]`，所以点不会跑出所属格。时间增大时两轴按不同相位往复，Voronoi 拓扑会变化；若改回注释中的静态 `o`，细胞仍存在，但边界和黑点停止运动。

**2. 3×3 最近点搜索。** 复用[离散 Voronoi 邻域搜索](../公共逻辑/离散Voronoi邻域搜索.md)。`voronoi` 比较的是 `d=dot(r,r)`，其中 `r=g-f+特征点位置`，`g` 是邻格相对偏移，`f` 是当前像素的格内坐标。平方距离保持距离次序且省去循环内 9 次开方，只在最终胜者上执行一次 `sqrt`。源码固定检查周围 9 格，每像素调用 `hash` 9 次且没有提前停止；这是格内特征点常用的低成本邻域，但当前点可覆盖完整 `[0,1]^2`，严格覆盖极端布局时仍应扩大范围验证。返回的第二分量是胜者 hash 的 `o.x+o.y`，只是配色键，不是唯一的整数 cell ID，不同细胞可能撞色。

**3. 标识配色与 F1 距离塑形。** `0.5+0.5*cos(c.y*TAU+vec3(0,1,2))` 把简化标识映射为三通道周期色，`1-0.4*c.x*c.x` 再按最近距离 `c.x` 压暗远离特征点的区域。这里的 F1 是到最近点的欧氏距离，不是到 Voronoi 边界的距离；最后的 `smoothstep(0.08,0.09,c.x)` 只画中心点。频率越高细胞越小，但黑点半径以网格空间计量，所以相对细胞尺度保持稳定。

### 难点效果怎样形成

画面的辨识度来自四层接线：3×3 最近点归属形成多边形细胞，独立相位运动让边界持续重排，胜者标识经余弦调色板把相邻归属显色，F1 衰减与中心遮罩分别增加内部明暗和黑点。它只计算 F1，因此彩色交界是“最近者切换”的结果，源码没有 F2，也没有显式计算到边界的距离。

可直接做删层验证：删掉 `col *= clamp(1.0 - 0.4*c.x*c.x,...)` 后，细胞轮廓、颜色归属和黑点都还在，但每格内部会变成近似纯色，截图中的中心亮、边缘暗体积感消失；再删掉最后的 `col -= ...`，动态 Voronoi 仍完整存在，只是不再能直接看见特征点位置。

## 其他信息

### 可复用技巧

- 基础 Voronoi 只需当前 cell 周围 3x3 feature points。
- 返回距离和 cell ID，可以同时做边界/中心效果和随机配色。
- 让 feature point 在 cell 内用 sin 动起来，可以保持拓扑变化但不需要重新生成数据。
- 用距离直接调暗 cell 边缘，是最便宜的体积感处理。

### 局限

- 只计算最近点距离，没有第二近距离，所以不能直接画准确 cell border。
- cell id 用 `o.x+o.y` 编码，可能有颜色碰撞。
- 作为基础教程很清晰，但复杂纹理需要增加 F2、边界距离或多层噪声。

### 教学拆解建议

- 标签建议：基础 Voronoi、F1 distance、3x3 邻域、animated feature points、cell palette。
- 手册中应画出 `floor/fract -> neighbor feature -> nearest distance`。
- 可与 Smooth Voronoi Contours 区分：本条只讲最近点，不讲连续场和等值线。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿。难度 1，定位：教程样本。

学习说明：

一个最小 2D Voronoi/Worley 教学 shader。它遍历 3x3 邻域找最近 feature point，返回距离和 cell ID，并用动画 feature point、palette 和距离衰减生成彩色细胞图案。

学习要点：
- 基础 Voronoi 只需当前 cell 周围 3x3 feature points。
- 返回距离和 cell ID，可以同时做边界/中心效果和随机配色。
- 让 feature point 在 cell 内用 sin 动起来，可以保持拓扑变化但不需要重新生成数据。
- 用距离直接调暗 cell 边缘，是最便宜的体积感处理。

练习方向：
- 第一阶段可视化 lattice。显示 `floor(x)` 的 cell id、`fract(x)` 的局部坐标和网格线，确认 Voronoi 从整数格和局部坐标开始。
- 第二阶段显示 feature point。遍历 3x3 邻域，对每个 cell 的 feature point 画小点，并标出当前像素到各点的向量。
- 第三阶段求最近点 F1。显示最近 cell offset、当前 F1 值、最近点位置和 winner cell id，理解最近点选择如何形成细胞区域。
- 第四阶段用结果着色。用 F1 做明暗衰减，用 cell id 接 cosine palette，分别输出距离场、id 色、中心 glow 和最终合成图。
- 第五阶段加入 feature 动画。用 `0.5+0.5*sin(time+hash)` 让 feature point 在 cell 内移动，观察拓扑变化、颜色归属和最近点切换时的边界跳变。
- 第六阶段扩展 F2。记录第二近距离 F2，单独画 `F2-F1` 边界、裂纹宽度和 cell center glow，为后续 Voronoi metrics/裂纹案例做衔接。
- 第七阶段测试邻域范围。比较只查 1x1、3x3、5x5 在动态 feature point 下的错误，解释为什么基础 Voronoi 通常至少查周围 9 个 cell。
- 第八阶段写课程边界。本条只讲 F1 最近点基础；准确边界、metric 变体、多 octave Worley、smooth Voronoi 和材质法线属于后续章节。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 Voronoi/Worley 第一课，应放在 hash/random 和 grid 坐标之后，作为 F1 最近点算法的最小闭环。
- 前端教学顺序：先显示 `floor/fract` 网格，再显示 3x3 feature points，随后显示最近点 winner、F1 距离、cell id 配色和最终颜色。
- 关键边界说明：它只求最近点 F1，没有 F2，所以不能直接讲准确 cell 边线；后续 F2-F1、smooth Voronoi、Voronoi terrain 应作为进阶链接。
- 练习面板建议：feature 动画开关、邻域范围、频率、palette、距离衰减和黑点半径都适合做滑条或开关。
- 前端展示建议：做成“Voronoi 基础可视化课”，用步骤播放器逐步打开 lattice、feature point、F1 距离、cell color 和 final。

### 二次复查记录

这条应放进“Voronoi/Worley 基础第一课”章节。它是非常干净的 F1 Voronoi：`floor(x)` 得到当前整数 cell，`fract(x)` 得到 cell 内坐标，遍历周围 3x3 cell，对每个 feature point 算平方距离，保留最近点。feature point 用 `0.5+0.5*sin(iTime+TAU*o)` 在 cell 内周期运动。

返回值只有两个：`sqrt(m.x)` 是最近距离，`m.y+m.z` 是一个简单 cell id 编码。主函数把 cell id 输入 cosine palette 得到随机颜色，再用 `1 - .4*d*d` 给 cell 从 feature point 到边界的亮度衰减，最后在 `c.x < .09` 附近减色画出黑色 feature 点。

手册中应把它作为 Voronoi 家族的起点：先理解 3x3 邻域和 F1 距离，再进入 F2-F1 边界、smooth Voronoi、Voronoi height/terrain、Voronoi prism traversal。它的优点是少而清楚。

### 质量审计记录

审计结论：这条应作为 Voronoi/Worley 第一课保留。它代码短、变量少、无资源依赖，准确展示了 F1 Voronoi 的最小流程：cell id、cell 内坐标、3x3 邻域 feature point、最近距离和 cell 随机配色。

教学拆解建议逐行讲 `voronoi(x)`。`n=floor(x)` 定位整数 cell，`f=fract(x)` 是局部坐标，双循环遍历周围 9 个 cell，`hash(n+g)` 生成 feature point，`g-f+animatedOffset` 得到当前像素到 feature point 的向量，保留最小 `dot(r,r)`。返回的 `sqrt(m.x)` 是最近距离，`m.y+m.z` 是简化 cell id。

它适合和后续条目形成路线：本条只求 F1；下一步才是 F2-F1 边界、Voronoi border distance、smooth Voronoi、Voronoi height map、Voronoi prism traversal。读者不应在这条里寻找准确边线或多层纹理，它的价值就是最小概念闭环。

复用边界：源码是 MIT License，无外部纹理或 pass。知识库中可作为可改写基础实验，并保留版权声明。
