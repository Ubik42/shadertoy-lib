# [SH17B] HellCarting

```yaml
id: Ms2fWW
name: "[SH17B] HellCarting"
author: Trisomie21
source_url: https://www.shadertoy.com/view/Ms2fWW
local_folder: assets/love-top-1000/000167-Ms2fWW-_SH17B_HellCarting
render_sample: artifacts/render-samples/Ms2fWW-_SH17B_HellCarting.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红黑色的地狱矿车隧道，画面中心向前延伸，有木梁或轨道状结构和强烈橙红光。整体像压缩版 demoscene：代码短、运动感强、材质不追求真实但氛围明确。

## 代码理解

单 Image pass，输入包括 cubemap、噪声纹理和 music stream。`Path(x)` 从纹理里采样得到路径偏移，宏 `S(x)` 把 z 位置映射成隧道中心的横向摆动。主函数里 `p.z += iTime*8`，相当于相机不断向前推进。

核心循环从 `i=1.5` 递减，每次根据当前点的 z 和纹理噪声调整木梁间隔，再用 `abs(mod(c=p+S(p.z),8)-4)` 得到重复隧道单元。`r` 标记梁柱区域，`s` 从 cubemap/纹理采样出粗糙明暗，距离项 `x=min(t.x+f,t.y)-s.x*(1-r)-r*.8` 同时描述洞壁和横梁。随后沿视线 `p -= d*x*.5` 推进并累计红橙色。

它不是严格的长距离 SDF 物理渲染，更像压缩体积步进：用重复结构和颜色权重在循环中堆出高速穿行的隧道。

## 重写简介

一个 4k/比赛风格的地狱隧道飞行 shader。它用纹理驱动路径、重复单元和短循环体积步进，生成红色矿车通道的速度感。

## 可复用技巧

- 路径函数可以从噪声纹理采样，快速得到比纯三角函数更不规则的轨道。
- 对隧道飞行效果，重复单元加沿 ray 累计颜色比完整建模更省代码。
- music stream 即使只做轻量调制，也能给比赛 shader 增加现场反馈入口。

## 局限

- 代码高度压缩，变量语义弱，不适合作为清晰工程模板直接复用。
- 场景主要靠颜色和重复节奏成立，几何细节在静态截图里不如运动中明显。
