# Linear To Hilbert

```yaml
id: llGcDm
name: Linear To Hilbert
author: iq
source_url: https://www.shadertoy.com/view/llGcDm
local_folder: assets/love-top-1000/000157-llGcDm-Linear_To_Hilbert
render_sample: artifacts/render-samples/llGcDm-Linear_To_Hilbert.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝背景上的两个方框。右侧方框显示普通 raster order 图案，左侧方框把同样图案按 Hilbert 曲线重排；当前帧能看到一小段白色形状被折叠到左框内部。它是算法可视化，不是场景渲染。

## 代码理解

单 Image pass，主题是 linear/raster order 与 Hilbert curve order 的互相映射。`hilbert(ivec2 p, int level)` 将二维整数坐标转换为 Hilbert 序号，`ihilbert(int i, int level)` 做反向转换；两者都改写自 Wikipedia 算法，用 bit shift 和象限旋转实现。

主函数根据分辨率选择 `level`：宽度超过 512、1024、2048 时分别提高到 8、9、10。`res=1<<level` 后，在屏幕中摆放两个 `res x res` 的方框。右框始终用普通 `p=(ip-c2)/res` 坐标绘制，左框根据 `TRANSFORM` 选择映射方向。默认 `TRANSFORM=0`，即把左框坐标转成 Hilbert 序号，再当作 raster 坐标 `vec2(i%res, i/res)/res` 来采样图案。

图案本身每 4 秒切换一种：水平线、垂直线、圆和圆形波。动画相位用 cosine smooth 插值。所有图案都先在逻辑坐标 `p` 中计算亮度 `f`，再把 `f` 混入白色。框外区域只是深色背景和边框。

这个 shader 的价值在于直观看到局部连续性的差异：普通线/圆经过 Hilbert 重排后会被折成保持局部性的复杂路径，而反向模式则可以展示 Hilbert buffer 拉回 raster 后的形状变化。

## 重写简介

一个 Hilbert 曲线重排可视化 shader。它实现二维坐标到 Hilbert 序号及反向映射，并在两个方框中对比普通 raster order 图案和 Hilbert order 重排后的图案。

## 可复用技巧

- Hilbert 映射适合用整数坐标和 bit operation 实现，避免浮点误差。
- 算法可视化可以用左右方框直接比较原空间和重排空间。
- 分辨率驱动 Hilbert level，能在不同屏幕上保持方框大小和计算量合理。
- 几种简单图形轮流播放，比静态一张图更容易观察映射特性。

## 局限

- 这是教学/调试图，截图字节小但画面有效。
- 只展示 2D buffer reorder，不涉及缓存性能或实际图像压缩应用。
- `TRANSFORM` 需要改源码切换，运行时没有 UI 控制。

## 二次复查记录

这条应放进“空间填充曲线与 buffer 重排：Hilbert index、反向映射和局部性可视化”章节。它是纯算法可视化，核心是 `hilbert(ivec2 p, int level)` 把二维整数坐标转成 Hilbert 序号，`ihilbert(int i, int level)` 做反向转换，二者都依赖 bit shift、象限旋转和整数运算。

主函数根据屏幕宽度选择 `level`，得到 `res=1<<level`，再摆放左右两个 `res x res` 方框。右框用 raster 坐标直接采样图案；左框默认 `TRANSFORM=0`，先把左框坐标转 Hilbert 序号，再当成 raster 坐标读取同一图案。这样能直观看到线、圆、波形在 Hilbert order 下的局部性变化。

教学上它适合放在“数据布局/采样路径”旁边，而不是视觉材质章节。它帮助理解为什么 Hilbert 曲线常用于空间局部性保存，但源码没有展示缓存性能、纹理压缩或实际存储系统，只做概念级映射演示。

## 后续复查重点

- 标签建议：Hilbert curve、space-filling curve、integer mapping、buffer reorder、algorithm visualization。
- 手册中建议用一段伪代码说明 `hilbert` 与 `ihilbert` 的互逆关系。
- 前端可标注“教学图/非场景渲染”，避免视觉弱条目被误判为低价值。

## 质量审计记录

审计结论：这是一个 Hilbert curve 数据布局可视化案例，源码没有明确统一许可证。它是算法教学图，不是材质/场景 shader，但对理解 buffer reorder 和空间局部性很有价值。

教学拆解应先讲 `hilbert` 与 `ihilbert` 的互逆：二维整数坐标通过 bit shift 和象限旋转转成一维序号，反向函数再还原坐标。左右方框对比 raster order 和 Hilbert order，能直观看到线、圆、波形被重排后的局部性保持。

质量边界：没有展示缓存性能、压缩收益或真实存储系统；`TRANSFORM` 需要改源码切换。手册中应把它放在数据布局/采样路径章节，并标注为教学可视化。
