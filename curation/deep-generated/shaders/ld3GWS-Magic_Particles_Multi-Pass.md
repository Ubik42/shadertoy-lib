# Magic Particles Multi-Pass

```yaml
id: ld3GWS
name: Magic Particles Multi-Pass
author: TambakoJaguar
source_url: https://www.shadertoy.com/view/ld3GWS
local_folder: assets/love-top-1000/000157-ld3GWS-Magic_Particles_Multi-Pass
render_sample: artifacts/render-samples/ld3GWS-Magic_Particles_Multi-Pass.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是黑底上的彩色魔法粒子轨迹。右侧有明亮蓝白主粒子，左侧拖出橙黄红色火花，下面有少量反射/残影，整体像一个发光粒子沿复杂曲线运动并持续喷出小星芒。

## 代码理解

两 pass 结构。Buffer A 生成粒子并保留上一帧反馈，Image pass 只是把 Buffer A 拷贝到屏幕。作者把 `complexity` 设为 1，本地运行同时显示 95 个粒子；更高 complexity 可到 500，但注释提醒可能拖垮浏览器。

粒子轨迹由三组 harmonic 组成。`harms(freq,amp,phase,time)` 把三项 cos 叠加到 `[0,1]`，`getParticlePosition_mp` 用它得到主粒子位置；普通粒子在出生后沿主粒子历史轨道移动，同时加入随机线性偏移和 `gravitation` 抛物线下落。每个粒子有 `start_time`、life time、life run number、随机 intensity、sparkle frequency 和 hue offset。

`drawParticles` 遍历所有粒子。对每个粒子，先计算到中心点的距离，再额外计算水平/垂直和两条对角方向的距离，组合成八芒星亮度：中心 `1/(dist+0.015)`，四组 star branch 另加较弱项。亮度按生命末期衰减、出生时 smoothstep 增长，并乘以 sin sparkle。颜色由 HSV 转 RGB，hue 随时间漂移。

Buffer A 的 motion blur 来自 feedback：`pcolor = texture(iChannel0, uv2).rgb * mb_factor`，然后加当前帧 `drawParticles(uv,0)*0.9`。因此粒子轨迹不是一次性画出来，而是由上一帧残留逐步拖成光迹。

## 重写简介

一个 feedback motion blur 的魔法粒子 shader。主粒子沿三项 harmonic 曲线运动，普通粒子从历史轨迹中出生并受随机偏移和重力影响，所有粒子以八芒星亮度核绘制，再通过 buffer 反馈形成彩色拖尾。

## 可复用技巧

- 多项 harmonic 比简单圆周更适合做优雅的主粒子轨迹。
- 粒子星芒可以由中心距离、水平/垂直距离和对角距离相加构成。
- feedback buffer 是低成本 motion blur/光迹方案。
- 用 run number 参与随机数，可让粒子每次重生获得不同颜色和速度。

## 局限

- feedback 依赖历史帧，截图早期和稳定状态差异较大。
- 粒子循环是固定上限，complexity 增大时性能线性下降。
- Image pass 无后处理，主要视觉质量由 Buffer A 的参数决定。

## 二次复查记录

Magic Particles Multi-Pass 是“反馈缓冲粒子 -> 光迹/拖尾 -> 程序化星芒核”的典型学习样本。它不使用真实粒子系统数据结构，也没有 GPU compute；所有粒子都在 fragment shader 中按粒子编号重新计算当前位置，再靠上一帧 Buffer A 的残留形成持续轨迹。

主粒子的运动来自 `harms`：三项 cos 叠加后映射到 `[0,1]`，分别控制 x/y 轨迹。这样比简单圆周或 Lissajous 更自然，因为频率、相位、振幅可以让路径有不规则但仍连续的“魔法手势”。普通粒子不是从固定发射器喷出，而是从主粒子的历史路径上出生，再加入随机线性偏移和重力项，所以看起来像主粒子留下的火花被甩出、下坠、熄灭。

它的绘制核也值得拆开讲。每个粒子不是简单的圆点，而是中心亮度、水平/垂直分支、两条对角分支相加，形成八芒星。生命期控制负责出生淡入和末端衰减，`sin` sparkle 负责闪烁，HSV hue 漂移负责颜色变化。最后 Buffer A 读取自身上一帧并乘 `mb_factor`，当前粒子亮度叠加上去，形成低成本 motion blur。

这条的独特点是“所有复杂感都来自时间函数和反馈”，而不是来自几何。它适合教 VFX 初学者：如果你能稳定定义粒子的出生时间、生命周期、位置函数、亮度核和历史衰减，就已经能做出很有表现力的魔法粒子。工程化复刻时要注意分辨率和粒子数，因为每个像素都要循环全部粒子。

## 后续复查重点

- 教学书中可放入“反馈缓冲作为廉价时间积分器”的章节。
- 可把粒子公式拆成五步：出生时间、轨迹、随机偏移/重力、星芒核、反馈拖尾。
- 本地 renderer 应明确反馈 pass 初始帧和稳定帧的差异，避免截图误导。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 feedback 粒子/VFX 案例。它没有真实粒子状态 buffer，而是在每个像素中按粒子编号重算位置，再用上一帧残留形成光迹。

教学拆解应按五步：`harms` 三项 harmonic 生成主粒子轨迹；普通粒子从历史轨迹出生；随机偏移与 `gravitation` 让火花甩出下落；中心距离、水平/垂直/对角距离组成八芒星亮度核；Buffer A 读取自身上一帧乘 `mb_factor` 做拖尾。

质量边界：复杂度随粒子上限线性增长，初始化帧和稳定帧差异很大。手册中应把它放在“feedback 作为廉价时间积分器”章节。
