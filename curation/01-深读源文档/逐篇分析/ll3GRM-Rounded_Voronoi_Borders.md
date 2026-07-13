# Rounded Voronoi Borders

```yaml
id: ll3GRM
name: Rounded Voronoi Borders
author: Shane
source_url: https://www.shadertoy.com/view/ll3GRM
local_folder: assets/love-top-1000/000163-ll3GRM-Rounded_Voronoi_Borders
render_sample: artifacts/render-samples/ll3GRM-Rounded_Voronoi_Borders.png
deep_status: reviewed_visual_and_code
```

## 简介

一个圆角 Voronoi 边界材质。它用最近三点距离差生成平滑 cell 交界，再叠加 fwidth 抗锯齿、邻近采样 bump 和多尺度 Voronoi 颗粒。

## 视觉理解

截图是红橙色的圆润 Voronoi 边界图案。单元边缘像发光的熔岩沟槽，内部有细碎斑点和暗部纹理，整体比普通直线 Voronoi 更柔和。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。核心来自 Fabrice Neyret 的 rounded Voronoi 公式。`hash22` 为每个网格 cell 生成随时间摆动的特征点，`Voronoi(p)` 扫描 3x3 邻域，记录最近、第二近和第三近距离。

普通 Voronoi 常用 `d.y-d.x` 表示边界距离，这里在开方后使用 `min(2/(1/max(d.y-d.x,.001)+1/max(d.z-d.x,.001)),1)`。它把第二、第三近点的距离差一起纳入，得到更圆润、更均匀的 cell 交界。

`hMap(uv)` 先计算 `h=Voronoi(uv*6)`，再用 `fwidth(h)` 做屏幕空间抗锯齿。`smoothstep` 将边界提成高度 `c`，并在内侧再叠一层较宽的暗边，让边界像有厚度的凹凸结构。

主函数让 uv 随时间平移，取邻近采样 `c2` 与当前 `c` 的差值构造 bump 强度。颜色以暗红为底，通过 `uv*16` 和 `uv*48` 的细尺度 Voronoi 叠加 flecks，再用边界高度加亮橙黄区域，局部蓝色项模拟 bump 高光。最后用 sqrt 做近似 gamma。

### 教学拆解建议

- 标签建议：rounded Voronoi、cellular material、fwidth antialias、height map、bump highlight、lava border。
- 手册中建议对比普通 `d2-d1` Voronoi 和三距离圆角公式。
- 可把 `hMap` 作为独立可复用函数写入程序材质章节。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个圆角 Voronoi 边界材质。它用最近三点距离差生成平滑 cell 交界，再叠加 fwidth 抗锯齿、邻近采样 bump 和多尺度 Voronoi 颗粒。

学习要点：
- 普通 Voronoi 的 `d2-d1` 交界偏锐，加入第三近点距离差后，边界厚度更均匀、转角更圆润。
- `hMap` 把 Voronoi 值转成高度：先用 `fwidth` 做屏幕空间抗锯齿，再用两层 `smoothstep` 拉出亮边和内侧暗边。
- 偏移采样 `hMap(uv)-hMap(uv+epsilon)` 能快速得到伪 bump 响应，让 2D 图案有熔岩沟槽一样的高低感。
- 多尺度 Voronoi flecks 负责单元内部颗粒，边界高度负责橙黄高光；程序材质需要同时设计形状、颗粒、光照和 gamma。
- 特征点随时间摆动只是装饰性动画，不代表物理流动；学习重点是圆角边界公式与材质层叠。

练习方向：
- 实现 3x3 邻域 Voronoi，分别输出最近、第二近、第三近距离，并可视化普通 `d2-d1` 边界。先看原始最近点距离层级，才能理解为什么普通 Voronoi 边界在交叉处会显得尖锐、厚度不均。
- 加入第二/第三近距离共同参与的圆角公式，把锐利交界和圆润交界分屏比较，观察转角厚度如何变均匀。第三近点参与后，cell 交界不再只由两点竞争决定，交叉处能得到更圆润、更材质化的边界。
- 给边界值加 `fwidth` 抗锯齿，缩放画面观察线宽是否保持稳定；再故意关闭 AA 看高频闪烁。Voronoi 边界通常很细，如果没有屏幕空间 AA，缩放和动画时会产生明显锯齿和闪烁。
- 用边界高度做偏移差分 bump，把结果加到橙红熔岩材质或科幻面板材质上，理解高度图和颜色不是同一层。高度图负责边界凸起和凹陷，颜色负责材质主题；同一个 rounded Voronoi 高度可以包装成熔岩沟槽、细胞膜或面板缝隙。
- 叠加 `uv*16` 和 `uv*48` 的细尺度 Voronoi 颗粒，练习让单元内部不再是死平色，并用 `sqrt/gamma` 检查最终明暗。大尺度负责 cell 边界，小尺度负责颗粒和材质粗糙度；两者叠加才像完整程序材质。
- 标注它是屏幕空间 2D 材质：没有真实法线场、体积厚度或物理流动；点位动画只是装饰性运动。复用时应沉淀 `hMap` 和 rounded border 公式，不应把它当作流体或三维细胞模型。
- 增加 Voronoi distance dashboard。最近、第二近、第三近距离、普通 `d2-d1`、圆角公式结果、最终 `hMap` 六栏同步显示。
- 做 AA 稳定性测试。不同缩放、不同分辨率、开启/关闭 `fwidth` 的边界截图矩阵，展示程序线宽稳定性的必要性。
- 建 bump/height 分离视图。高度图、偏移采样差分、伪法线/高光、最终熔岩颜色逐层输出，避免把颜色噪声误解为几何厚度。
- 做材质迁移 preset。熔岩沟槽、细胞膜、科幻面板、干裂地表四种配色与颗粒参数共用同一个 rounded Voronoi 高度。
- 前端展示建议：提供 distance-rank viewer、rounded-border compare、fwidth AA test、height/bump/color peel、material presets 和公式来源提示。

## 其他信息

### 可复用技巧

- 只看第一、第二近点会得到锐利 Voronoi，加入第三近点能让交界更圆润。
- `fwidth` 可以让程序化边界在不同分辨率下保持稳定宽度。
- 对高度场做一个偏移采样差分，就能快速得到可控的 bump 高光。

### 局限

- 这是屏幕空间 2D 材质，没有真实法线场或体积厚度。
- 动画点位是装饰性运动，不遵循物理流动或生长规律。

### 二次复查记录

这条应放进“程序化细胞材质：Voronoi 边界、圆角公式与屏幕空间 AA”章节。它从普通 3x3 邻域 Voronoi 出发，但不只使用最近点和第二近点，而是把第二近、第三近到最近点的距离差一起纳入公式，得到更圆润、厚度更均匀的边界。

`hMap` 把圆角 Voronoi 值转成可着色的高度：先用 `fwidth(h)` 做屏幕空间抗锯齿，再用两层 `smoothstep` 把边界提亮并在内侧压出暗边。主函数再取 `hMap(uv)` 与 `hMap(uv+.004)` 的差值当作简化 bump，让 2D 图案具有熔岩沟槽般的高低感。

教学上它适合说明“程序材质的形状、抗锯齿、bump 和颜色颗粒要一起设计”。`Voronoi(uv*16)` 与 `Voronoi(uv*48)` 提供内部 flecks，边界高度负责橙黄高光，最终 `sqrt` 做近似 gamma。它不是几何厚度，而是屏幕空间材质层叠。

### 质量审计记录

审计结论：这是一个程序化细胞材质教学案例，源码明确引用 Fabrice Neyret 的 rounded Voronoi 公式，但没有统一 license 声明。它的价值是把 Voronoi 形状公式、屏幕空间 AA、伪高度和颜色颗粒整合成完整材质。

教学拆解应先对比普通 `d2-d1` 边界与第二/第三近距离共同参与的圆角公式，再讲 `hMap` 如何用 `fwidth` 稳定边界宽度，并通过两层 `smoothstep` 做凸起和内侧暗边。最后讲偏移采样差分如何把高度图转成简易 bump 高光。

质量边界：它是 2D 屏幕空间材质，没有真实厚度或物理流动。手册中应把 `hMap` 单独抽出来讲，帮助读者复用到 lava、细胞膜、科幻面板等材质上。
