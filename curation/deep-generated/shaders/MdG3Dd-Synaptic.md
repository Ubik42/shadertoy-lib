# Synaptic

```yaml
id: MdG3Dd
name: Synaptic
author: nimitz
source_url: https://www.shadertoy.com/view/MdG3Dd
local_folder: assets/love-top-1000/000298-MdG3Dd-Synaptic
render_sample: artifacts/render-samples/MdG3Dd-Synaptic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是绿色为主的放射状能量/神经突触图案，中心非常亮，向外射出许多细长光线和弯曲电弧，夹杂少量紫色。它像粒子从中心爆发后留下的 3D 光轨和反馈残影。

## 代码理解

三 pass。Buffer A 存粒子速度和位置：前 30 行存速度，后面存位置。`update` 每帧给速度加入 hash 扰动，再根据时间把速度在随机游走和“拉回原点”的力之间混合；位置则按速度积分。初始化时从纹理通道采样随机初始速度/位置。

Buffer B 渲染粒子并做反馈。`drawParticles` 对每个像素构造相机 ray，遍历约 140 个 3D 粒子，并在每个粒子上做 `stepsPerFrame=7` 次沿速度预积分，计算粒子到 ray 的最近距离，将距离转成亮度贡献。然后读取上一帧 Buffer B，加上当前粒子贡献并乘以 0.9975 衰减，形成长时间光轨。Image pass 只是输出 Buffer B。

## 重写简介

一个 3D 粒子反馈光轨 shader。Buffer A 在纹理中保存粒子速度和位置，让粒子在随机扰动与中心吸引之间运动；Buffer B 把 3D 粒子投射到相机 ray 上，多次绘制每帧位移并累积历史反馈，形成类似神经突触或能量爆发的绿色放射轨迹。

## 可复用技巧

- 存储显式位置和速度，比纯参数化轨迹更容易做非周期、非公式化运动。
- 每帧内部多次“预积分绘制”可以避免高速粒子断线。
- 3D 粒子到 ray 的距离场渲染适合做体积光线和神经/电弧感。
- 历史反馈衰减是生成长光轨的核心，衰减系数决定拖尾寿命。

## 局限

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 粒子间没有相互作用或拓扑连接，“synaptic” 是视觉联想而非生物模拟。
- 依赖历史 buffer，静态截图只反映 settle 后某一瞬间的累积状态。

