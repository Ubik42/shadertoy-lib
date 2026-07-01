# Starship [320]

```yaml
id: l3cfW4
name: "Starship [320]"
author: Xor
source_url: https://www.shadertoy.com/view/l3cfW4
local_folder: assets/love-top-1000/000408-l3cfW4-Starship_320_
render_sample: artifacts/render-samples/l3cfW4-Starship_320_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗背景中一组高速飞散的橙白发光轨迹，左侧有更浓的橙色烟雾/火光。画面像火箭碎片再入、飞船残骸或流星雨，强度集中在左上到右下的斜向运动。

## 代码理解

这是代码高尔夫风格的单 pass。`mainImage` 中循环 50 个粒子，每个粒子用 index 的正弦值生成颜色相位和闪烁频率。位置也通过短公式随时间和 `p` 变化，亮度使用类似点光 falloff 的分母，并把正负方向拉伸成拖尾。

整个效果没有真实粒子状态，所有轨迹都是由时间、像素坐标和循环 index 直接算出。

## 重写简介

一个 320/512 字符风格的飞船残骸发光轨迹 shader。它用 50 个无状态程序粒子叠加，按 index 生成颜色、闪烁和拖尾，形成类似星舰爆炸碎片或再入流星的高速斜向光带。

## 可复用技巧

- 无状态粒子可以只靠 index + time + 屏幕坐标生成。
- 点光 falloff 加方向缩放能在极短代码里做出拖尾。
- 颜色相位使用不同 RGB 频率，会比固定橙色更活。

## 局限

- 代码为压缩表达，可维护性低。
- 没有真实物理或碰撞，只是视觉轨迹。
- 标题含现实事件灵感，后续分类应按“高尔夫粒子/再入轨迹/发光碎片”记录。

