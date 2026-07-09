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

## 二次复查记录

这篇应该放在流体章节中“完整不可压二维流体管线”的位置，学习顺序上排在单 buffer 近似 solver 之后。它不是只靠 feedback 让图案卷起来，而是把 Navier-Stokes 常见的几个阶段拆成了清楚的多 pass：速度/密度平流、散度计算、压力求解、压力梯度回减。手册里可以用它解释为什么真正的流体感不只来自噪声扰动，还来自“让速度场尽量无散度”的投影步骤。

Buffer A 负责流动内容本身。它用 `RK4` 做 backward advection，从当前像素沿速度场回溯多次，采回旧帧速度与密度；左侧/边界提供固定流入，条纹密度持续注入，所以画面里横向白色条纹会被障碍尾流弯折。鼠标位置同时作为圆形障碍和扰动源，速度在障碍附近被重置或推开，这让用户能直接看到流体绕物体流动时产生的尾迹。

Buffer B 只做一件事：从速度邻域差分得到 divergence。Buffer C 是技术密度最高的部分，它没有简单做一两次 Jacobi，而是用 `TwentyStepRHS` 和 `TwentyStepPressure` 这类预计算系数，把多步 pressure redistribution 压缩进一次 shader pass 里。这样做的意义是用更多压力传播来逼近 Poisson 解，让压力场能抵消速度场的散度。Buffer D 再从速度里减去压力梯度，得到新的投影后速度；Image pass 主要显示密度条纹和蓝色障碍。

和 `XlsBDf Fluid solver` 对照时，差异非常适合作为教学重点：`XlsBDf` 把速度、压力/密度、墨水全部塞进一个 RGBA feedback，压力修正是局部近似；`MdSczK` 用多个 buffer 显式存 divergence 和 pressure，并单独做 gradient subtraction，因此更接近标准不可压流体算法。和 `Curling Smoke` 对照时，则能说明 curl noise 只是在制造无散度感的视觉速度场，而这里确实有压力投影链路。局限也要讲清楚：薄障碍会被压力穿透，步数越多成本越高，它适合学习 solver 结构，不适合直接当高性能游戏流体方案。

## 质量审计记录

审计结论：这篇应归入二维不可压流体求解器的核心教学案例。它不是普通反馈液体纹理，也不是靠噪声制造流动错觉，而是明确拆出 advection、divergence、pressure solve 和 gradient subtraction 的多 pass 管线。

教学手册中建议把它排在单 pass/单 buffer 流体近似之后。Buffer A 用 RK4 backward advection 平流速度和密度，并用边界流入与鼠标障碍制造尾流；Buffer B 计算速度散度；Buffer C 用 `TwentyStepRHS` 和 `TwentyStepPressure` 的预计算系数做大量压力传播；Buffer D 从速度中减去压力梯度，让速度场更接近无散度。Image pass 只显示密度条纹和障碍，因此视觉越简单，越适合讲算法结构。

质量边界：源码 CC BY-NC-SA 3.0，作者也指出计算量随步数平方增长、压力会穿过薄障碍。前端应标 multi-buffer、mouse-interaction、fluid-solver；教学书中要和 `XlsBDf`、`Curling Smoke` 做三角对照，分别代表局部反馈流体、curl noise 视觉流动、压力投影流体。
