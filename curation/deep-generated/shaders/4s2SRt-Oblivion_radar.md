# Oblivion radar

```yaml
id: 4s2SRt
name: Oblivion radar
author: ndel
source_url: https://www.shadertoy.com/view/4s2SRt
local_folder: assets/love-top-1000/000353-4s2SRt-Oblivion_radar
render_sample: artifacts/render-samples/4s2SRt-Oblivion_radar.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底科幻雷达 HUD。中央有同心圆、十字线、旋转扫描扇区、外圈弧线、白色目标点和一个红色报警目标，整体是干净的 2D 仪表盘。

## 代码理解

单 Image pass，完全由 2D 距离函数叠加。`circle`/`circle2`/`circle3` 画同心圆、带开口的圆弧和分段外圈；`triangles` 画外侧四个箭头；`_cross` 和 `dots` 画中心十字/刻度点。

`movingLine` 根据时间角度计算扫描线，并用角度差做渐隐扇形尾迹。`bip1` 是小目标点，`bip2` 是红色目标的闪烁圆环和扩散波。主函数把这些组件按固定半径叠加，目标位置用 `MOV` 宏的正弦轨道生成。

## 重写简介

一个纯 2D 科幻雷达界面。它用圆环、分段弧、扫描线、箭头、十字刻度、目标点和闪烁报警圈叠加出 HUD 雷达，并通过时间角度控制扫描扇区与目标移动。

## 可复用技巧

- HUD 类 shader 可以用距离到圆、线段、角度区间来模块化构建。
- 扫描扇形只需要当前角度和像素角度差，不必做纹理动画。
- 目标报警效果可由点亮、环形扩张和周期闪烁三层组成。

## 局限

- UI 坐标使用像素半径，分辨率/画幅变化时需要适配。
- 没有真实数据输入，目标点是正弦轨道动画。
- 视觉简单但模块清晰，适合作为 2D shader UI/HUD 样本。

