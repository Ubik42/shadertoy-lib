# Rocaille [200]

```yaml
id: WXyczK
name: Rocaille [200]
author: Xor
source_url: https://www.shadertoy.com/view/WXyczK
local_folder: assets/love-top-1000/000164-WXyczK-Rocaille_200_
render_sample: artifacts/render-samples/WXyczK-Rocaille_200_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是彩色发光的抽象涡流，像被拉长的贝壳纹、火焰或光带。中心附近有多层弯曲结构，边缘逐渐变暗，整体依靠高亮叠加和色相相位差形成层次。

## 代码理解

单 Image pass，代码极短。坐标 `p=(I+I-v)/v.y/.3` 把像素居中，并按屏幕高度归一化到较大的局部空间。

外层循环 9 次，每一层把一个颜色相位 `(cos(i+vec4(0,1,2,3))+1.)/6.` 加到输出。真正的形变来自内层循环：`for(v=p,f=0.; f++<9.; v += sin(v.yx*f+i+iTime)/f);`。它不断用交换后的 `v.yx` 乘以频率，再叠加随时间变化的正弦扰动，形成多尺度的折流。

每一层的贡献按 `1.0/length(v)` 衰减，所以被内层扰动压近原点或曲线骨架的位置会发亮。最后 `O = tanh(O*O)` 做软截断和提亮，使高亮区域不过曝太多，同时保留鲜艳色彩。

## 重写简介

一个 200 字符级别的抽象光流 shader。它用嵌套正弦坐标扰动制造多层弯曲场，再按扰动后坐标长度反比累积彩色光。

## 可复用技巧

- `v += sin(v.yx*f + phase)/f` 是很紧凑的二维湍流写法。
- 多层颜色可以直接用 `cos(i + channelOffset)` 得到相位错开的 RGB。
- `tanh(color*color)` 是短代码 shader 中常见的软 tonemap。

## 局限

- 画面是纯 2D 场函数，没有明确几何、光照或物理含义。
- 极短代码依赖经验参数，局部调参会明显改变整体图案。
