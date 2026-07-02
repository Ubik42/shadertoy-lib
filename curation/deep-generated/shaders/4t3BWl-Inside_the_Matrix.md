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
