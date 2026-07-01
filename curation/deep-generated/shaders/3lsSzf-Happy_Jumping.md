# Happy Jumping

```yaml
id: 3lsSzf
name: Happy Jumping
author: iq
source_url: https://www.shadertoy.com/view/3lsSzf
local_folder: assets/love-top-1000/000911-3lsSzf-Happy_Jumping
render_sample: artifacts/render-samples/3lsSzf-Happy_Jumping.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个柔软卡通生物在绿色草地和圆鼓鼓树木之间跳动。前景角色像橙黄色果冻，头上有绿色块状帽/树冠，背景是柔和天空和云。画面重点不是真实材质，而是“软体角色动画”和可爱构图。

## 代码理解

单 Image pass，无外部输入。角色、地面、树木都由 SDF 组成。`map` 接收动画时间，把球、椭球、stick 等距离函数组合成身体、头、眼睛、耳朵、手脚。`smin` / `smax` 用于把身体部件平滑融合。`raycast` 做求交，`calcNormal`、`calcSoftshadow`、`calcOcclusion` 给角色加体积感。

角色“跳”和“看”的感觉来自对时间参数的曲线化处理，而不是骨骼动画。

## 重写简介

一个用 SDF 搭出的软体卡通角色动画。它把椭球、球和变半径 stick 平滑融合成身体、四肢、眼睛和耳朵，再用时间曲线驱动跳跃、眨眼和姿态变化。背景树和地形同样是程序化软形体，整体形成一个可爱的低多边形/黏土感小场景。

## 可复用技巧

- SDF 不只适合硬表面，也适合软体角色。
- `smin` 是把身体部件融合成“有机整体”的关键。
- 动画可以先设计少数 phase，再把各部件映射到这些 phase。
- 卡通角色要优先保证轮廓和表情读得清楚。

## 局限

- 作者注释说角色经常 off-model，说明这种程序角色对参数很敏感。
- 固定构图和角色比例强绑定，扩展成通用角色系统不容易。

