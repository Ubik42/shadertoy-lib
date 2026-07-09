# Windows 95

```yaml
id: XstXR2
name: Windows 95
author: ungzd
source_url: https://www.shadertoy.com/view/XstXR2
local_folder: assets/love-top-1000/000117-XstXR2-Windows_95
thumbnail: assets/love-top-1000/000117-XstXR2-Windows_95/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_win95_logo_wave_deep
draft_source: curation/generated/shaders/XstXR2-Windows_95.md
```

## 视觉判断

画面是复古 Windows 95 风格的波浪旗标：右侧是四块彩色窗格和黑色框，左侧是一串渐小的像素拖尾，整体在青绿色背景上倾斜摆动。它不是水面 shader，而是纯 2D 程序 logo/图标构造。

这个案例适合学习“用简单矩形 mask 组合出品牌式图形，并加入波浪变形和拖尾节奏”。它的代码短，但很能说明程序图形并不总是 SDF/raymarch，也可以是非常直接的形状组合。

原始标签包括：logo, windows, 90s, vaporwave, aesthetics, windows95, win95。

原始描述线索：Waving logo of Windows 95。

## 代码理解

这是 single image pass，无外部媒体依赖。核心是几个 2D mask 函数：矩形、窗格、拖尾单元和波浪偏移。

- GLSL 行数：113
- GLSL 字节数：3620
- 主要函数名：`square`, `frame`, `trail_piece`, `trail`, `logo`, `wave_phase`, `mainImage`
- 关键技术：2D rectangle mask、分块着色、周期波浪变形、程序拖尾、图形坐标变换

### 基础矩形 mask

`square(st)` 用 step 判断坐标是否落在 0 到 1 的单位方形内，返回 0 或 1。后续所有图形都是在不同缩放、平移后的坐标里复用这个 mask。

这类写法很适合 logo/图标类 shader：不需要距离场抗锯齿，也不需要复杂几何，只要保证每个形状的局部坐标清楚。

### `frame`：四块窗格和黑色主体

`frame(st)` 先生成整体黑色外框 alpha，再用四个缩放后的方形 mask 生成彩色窗格：

- 红色。
- 蓝色。
- 绿色。
- 黄色。

窗格坐标通过固定偏移摆放，最后把四块颜色加在一起。由于 shader 只用硬边 mask，视觉上保留了 90s 像素/矢量图标的硬朗感。

### `trail`：左侧像素拖尾

拖尾不是简单复制 logo。代码把 x 坐标做一个三次多项式变形，让小方块间距沿水平方向非线性变化；再按固定网格切成 cell。每个 cell 通过 `trail_piece` 选择颜色和尺寸，形成左侧逐渐散开的像素阵列。

`trail` 还给每个 x cell 计算波浪 offset：方块行随时间上下摆动，局部斜率也会跟着改变。这让拖尾像布面一样摆动，而不是静态像素阵列。

### `logo` 和最终摆放

`logo(st)` 根据 x 坐标决定显示左侧拖尾还是右侧窗格主体。右侧 frame 会额外按 x 坐标加入正弦 y 偏移，和拖尾共享同一个波浪相位。

`mainImage` 里先做屏幕归一化和宽高比修正，再整体缩放、平移、旋转，最后把 logo alpha 混到青绿色背景上。

## 重写简介

Windows 95 是一个纯 2D 程序图形 shader，用矩形 mask 组合出复古窗格 logo，再通过正弦波和分块拖尾表现飘动。它的学习价值在于说明：对于 logo、UI、图标和 motion graphic，最有效的技术往往不是复杂渲染，而是清楚的局部坐标、mask 组合和节奏化变形。

## 教学拆解

1. 先写一个最小矩形 mask。
2. 用缩放和平移把 mask 组合成 logo 主体。
3. 为拖尾建立独立网格，让每个 cell 可单独控制颜色和大小。
4. 用 x 位置和时间驱动正弦 y 偏移，产生布面波动。
5. 对拖尾 x 坐标做非线性重映射，避免方块间距过于机械。
6. 在最终屏幕空间做整体旋转、缩放和背景混合。

## 可复用技巧

- 图标类 shader 可以优先用硬 mask 和局部坐标，不必一开始就 SDF 化。
- 拖尾、残影和速度线常常可以用网格 cell 生成。
- 先构造局部图形，再在外层统一做旋转缩放，代码更清晰。
- 正弦波变形放在局部坐标里，能让扁平图形产生简单动势。
- 对复古 UI/logo，硬边和有限色块本身就是风格。

## 局限

- 这是风格化复刻图形，不是通用 logo 渲染系统。
- 边缘没有抗锯齿，低分辨率或缩放时会出现硬锯齿。
- 所有参数都是手写常量，换 logo 需要重新布局。
- 涉及真实品牌视觉时，发布和复用应注意授权边界。

## 二次复查记录

### 学习定位

这个 shader 应该放在“2D 程序图标 / motion graphic mask”这一类。它没有 raymarch、SDF 或贴图输入，完全用局部坐标和硬边矩形 mask 画出复古图标，再用波浪相位和拖尾网格让图形动起来。对学习者来说，它提醒我们：shader 不只服务 3D 材质，也可以是精确控制的程序平面设计。

### 源码确认

基础函数 `square(st)` 只用 `step` 判断点是否在单位矩形内。`frame(st)` 复用这个 mask 生成黑色主体和四块彩色窗格；`trail(st)` 先把 x 坐标用三次多项式重映射，再按固定 cell 切分左侧拖尾。`trail_piece` 根据 cell 行号决定蓝、红或黑色小块，尺寸随 index 变化。

动势来自 `wave_phase()` 和一组正弦偏移。右侧主体在 `logo(st)` 中按 x 坐标上下摆动，左侧拖尾则按 cell 中心和局部斜率共同偏移，所以它不是简单整体平移，而像一面旗帜在摆动。最后 `mainImage` 执行屏幕宽高比修正、缩放、平移和旋转，再把 logo alpha 混到青绿色背景上。

### 和相邻案例的区别

它和 `2D SDF Toy` 都是 2D，但目标不同：`2D SDF Toy` 是距离场教学可视化，这个案例是硬边图形构成和动画节奏。它更接近 UI、logo、标题包装、复古界面动效的写法。边缘没有抗锯齿在这里也不是单纯缺陷，而是复古硬边风格的一部分。

### 学习建议

读它时不要把所有常量当作魔法数跳过。先画出 `frame`，确认四个窗格的局部坐标；再单独看 `trail` 的 cell 切分和 x 重映射；最后再加入正弦波。这样的顺序能学到“复杂图形 = 简单 mask + 坐标变换 + 分块规则”的基本方法。

## 质量审计记录

- 分类确认：应放在插画/2D 程序图标/motion graphic 章节。它不是水面或 SDF，而是矩形 mask、拖尾 cell 和波浪变形组成的复古品牌图形。
- 技术可信度：已有分析准确覆盖 `square`、`frame`、`trail`、x 重映射、wave phase、整体变换和品牌授权边界。需要保留“硬边是风格也是限制”的判断。
- 学习价值：适合提醒学习者 shader 可用于平面设计和 UI 动效。复杂视觉可由局部坐标、mask 和节奏化变形完成。
- 对照关系：可与 2D SDF Toy、Digital Rain、font morph、Win95/retro UI 风格案例对照；本例代表硬边 mask 图形构成。
