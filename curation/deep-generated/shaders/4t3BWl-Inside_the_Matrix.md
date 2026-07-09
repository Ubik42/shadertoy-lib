# Inside the Matrix

```yaml
id: 4t3BWl
name: Inside the Matrix
author: And390
source_url: https://www.shadertoy.com/view/4t3BWl
local_folder: assets/love-top-1000/000153-4t3BWl-Inside_the_Matrix
render_sample: artifacts/render-samples/4t3BWl-Inside_the_Matrix.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底绿色数字雨。大量竖向字符流分布在不同深度，近处列更亮，远处列更暗，画面有向前穿行在 Matrix 代码走廊中的感觉。

## 代码理解

单 Image pass。字符不是字体纹理，而是 procedural runes：`rune` 用四条随机线段生成一个符号，每条线段端点都吸附到 2x3 网格，并保证四个方向都有触边感。`random_char` 用外部 seed 生成不同字符。

`rain(ro, rd, time)` 是核心。空间水平面被划成 `XYCELL_SIZE` 网格，每个 xy cell 是一根可能存在数字雨的柱。函数用 2D grid traversal 沿射线穿过 cell，并跳过街区 gap。进入某个 cell 后，再沿 z 方向检查最近两个 vertical cell，计算当前 strip 的长度、位置、下落偏移和字符数。

如果射线段靠近某条 strip，就把横向坐标映射到字符宽度，把 z 映射到字符序号。首字符变化更快且更亮，尾部通过 `(chars_count - c)` 衰减。结果按 alpha 前向合成，累积接近不透明时提前返回。

主函数负责自动相机路径。它把世界分为大块街区，沿四边和转角循环行走，并在转弯时调节 yaw/roll/up_down。鼠标有输入时会覆盖自动视角。

## 重写简介

一个真正 3D 的 Matrix 数字雨 shader。它用网格遍历找到射线穿过的字符柱，再按 strip 局部坐标生成随机符号和头尾亮度，最后用自动街区相机制造穿行感。

## 可复用技巧

- 对稀疏竖向粒子/字符柱，先做 xy grid traversal，再局部检查 z cell，比全空间采样高效。
- 字符头部可用更快 hash 更新时间和更高亮度，形成经典数字雨头光。
- 街区 gap 让数字雨列出现空间组织，而不是均匀噪声墙。
- alpha 累积接近 1 时提前退出，可节省密集区域的迭代。

## 局限

- 性能主要受 `ITERATIONS` 和 grid traversal 影响，低端设备需要降低迭代。
- 符号是随机线段 runes，不是可读文字。
- 相机路径和 block 参数强绑定，想做自由飞行需要重新处理碰撞/密度。

## 二次复查记录

这篇应该归到“稀疏体积/程序字符场”的高级案例。它看起来像普通数字雨，但不是在屏幕上画 2D 字符列，而是把字符列当作三维空间中的竖向 strip，射线沿着 xy 网格穿越 cell，再在每个候选 cell 内检查 z 方向字符段。空间遍历策略比字符形状本身更重要。

源码里的 `rain(ro, rd, time)` 是核心学习对象。它先把世界按 `XYCELL_SIZE` 分成水平 cell，沿 ray 做类似 DDA 的 grid traversal，只检查射线经过的格子；进入格子后再看最近两个 `ZCELL_SIZE` 层，决定这一列是否有字符雨、字符长度、下落偏移和局部 uv。这样避免了对整个三维空间做固定步长采样，也解释了为什么画面有“穿行在代码柱之间”的深度感。

符号生成是第二层知识：`rune` 用 4 条随机线段拼成类文字图案，端点吸附到 2x3 小网格，保证每个字符既随机又有符号感。字符头部使用更快变化和更高 alpha，尾部逐渐衰减。教学上可以把它拆成三节：空间索引、字符局部坐标、透明累积合成。

## 后续复查重点

- 画出 ray 穿过 xy cell、再检查 z cell 的遍历示意。
- 对比 2D 数字雨、3D billboard 粒子雨和这篇的程序 strip 方法。
- 记录 `ITERATIONS`、cell 尺寸和 alpha 提前退出对性能/密度的影响。

## 质量审计记录

审计结论：这是稀疏 3D 程序字符场案例，源码没有明确统一许可证。它应放在体积/粒子/程序字符的交叉章节，重点是空间遍历与透明累积，而不是单纯的 Matrix 主题。

教学拆解应以 `rain(ro, rd, time)` 为主线：射线先在 xy 平面做 grid traversal，进入候选 cell 后再检查 z 层，局部映射到字符 strip，再由 `rune` 生成随机符号并按头尾亮度 alpha 合成。自动相机的街区路径只是让空间组织更明显。

质量边界：字符是随机线段符号，不是可读文本；性能由遍历次数、cell 尺寸和透明提前退出共同决定。手册中应把它与 2D 数字雨和 billboard 粒子雨做方法对照。
