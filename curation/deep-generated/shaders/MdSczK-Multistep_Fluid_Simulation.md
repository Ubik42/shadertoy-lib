# Multistep Fluid Simulation

```yaml
id: MdSczK
name: Multistep Fluid Simulation
author: trirop
source_url: https://www.shadertoy.com/view/MdSczK
local_folder: assets/love-top-1000/000257-MdSczK-Multistep_Fluid_Simulation
render_sample: artifacts/render-samples/MdSczK-Multistep_Fluid_Simulation.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图当前显示为黑底白色水平条纹被障碍附近的流场弯折，右侧条纹被拉成向下弯曲的尾流形态。它更像流体求解器的测试可视化，而不是最终艺术画面。

## 代码理解

这是较完整的二维不可压 Navier-Stokes 管线。Buffer A 做 RK4 backward advection：`RK4` 从速度场采四次，回溯采样旧速度和密度；边界设置固定流入速度，鼠标位置作为可移动障碍/扰动源。Buffer B 计算速度散度。

Buffer C 是压力求解核心。作者用预计算系数把许多 Jacobi/扩散步骤合成 `TwentyStepRHS` 和 `TwentyStepPressure`，一次 pass 内做大量 pressure redistribution，尽量满足不可压条件。Buffer D 做 gradient subtraction：从速度中减去压力梯度，得到更接近无散度的速度场。Image pass 显示密度，并把鼠标障碍标成蓝色。

## 重写简介

一个多步二维不可压流体模拟 shader。它用 RK4 回溯平流速度/密度，计算散度，用预计算多步压力求解逼近 Poisson 解，再减去压力梯度生成无散度速度场，可用鼠标移动障碍观察尾流和涡街。

## 可复用技巧

- 流体管线可清晰拆成 advection、divergence、pressure solve、gradient subtraction。
- RK4 回溯比一阶回溯更稳定，适合速度场平流。
- 预计算多步 pressure 系数能在单 pass 内逼近更多 Jacobi 步。
- 用条纹密度场观察流动变形，比单色烟雾更容易看出速度结构。

## 局限

- 源码标注 CC BY-NC-SA 3.0，公开复用需遵守许可。
- 作者注释也说明计算时间随步数平方增长，且压力会穿过薄障碍。
- 本地截图是默认障碍/条纹状态，完整价值需要交互移动障碍观察。

