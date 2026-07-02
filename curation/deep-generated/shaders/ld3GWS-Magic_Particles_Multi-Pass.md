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
