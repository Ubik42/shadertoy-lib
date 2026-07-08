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

## 二次复查记录

这条应放进“极短 2D 场函数：正弦折流、相位配色与软 tonemap”章节。它只有 200 字符级别，价值在于展示抽象 shader 的最低构成：一个坐标归一化、一个嵌套迭代场、一个按距离反比的发光累积和一个 `tanh` 软截断。

真正的形体来自内层循环 `v += sin(v.yx*f+i+iTime)/f`。交换后的 `v.yx` 让 x/y 互相反馈，频率 `f` 逐步升高、振幅 `1/f` 逐步降低，于是形成多尺度弯曲场。外层 9 层用 `cos(i+vec4(0,1,2,3))` 产生相位错开的颜色，再按 `1/length(v)` 在被扰动压近中心线的位置发光。

教学上它适合做“短代码抽象图案”的入门拆解：不要追问真实几何或材质，而要看坐标反馈、分层相位和 tonemap 如何共同塑造视觉。`O = tanh(O*O)` 是关键收尾，既压住高亮又增加饱和感。

## 后续复查重点

- 标签建议：code golf、2D field、sine warp、inverse length glow、phase color、tanh tonemap。
- 手册中建议把内层循环逐步迭代可视化，帮助理解弯曲场如何形成。
- 可与 Rococo/贝壳类真实几何区分：本条只是抽象场纹理。
