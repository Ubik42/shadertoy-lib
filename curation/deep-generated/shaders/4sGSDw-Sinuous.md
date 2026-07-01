# Sinuous

```yaml
id: 4sGSDw
name: Sinuous
author: nimitz
source_url: https://www.shadertoy.com/view/4sGSDw
local_folder: assets/love-top-1000/000304-4sGSDw-Sinuous
render_sample: artifacts/render-samples/4sGSDw-Sinuous.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅色背景上的青绿色流线。左侧有较浓的黑绿入口，细长曲线向右散开，局部形成类似烟、墨水或流体丝线的分叉和渐淡拖尾。画面是“假流体粒子轨迹”，不是真实 Navier-Stokes。

## 代码理解

三 pass：Buffer A 维护粒子速度和位置，Buffer B 渲染轨迹并做反馈，Image pass 做最终反相/调色。Buffer A 的关键是 `fbm` 和 `update`：它用平滑噪声生成一个角度场 `nn`，再把粒子速度缓慢混向 `vec2(cos(nn), sin(nn))*1.5`。作者注释里说明，只要角度场平滑，用单位方向向量场就能做出类似无散度流体的运动。

Buffer A 把速度存前 30 行，把位置存后 30 行，并用 `iFrame` 周期性重置一批初始状态。Buffer B 的 `drawParticles` 遍历约 500 个粒子，在当前屏幕像素到粒子位置的距离上生成亮度；同时读取上一帧 Buffer B，做反相和衰减反馈，形成连续拖尾。Image pass 再把 Buffer B 结果做一次随 y 和时间变化的反相混合。

## 重写简介

一个用粒子和反馈伪装流体的多 pass shader。Buffer A 在平滑噪声角度场中更新粒子速度和位置；Buffer B 遍历粒子绘制亮点，并把上一帧结果衰减反馈成拖尾；Image pass 做最终反相调色，形成浅底青绿色的丝状流线。

## 可复用技巧

- 平滑标量噪声可以转成角度，再生成单位向量场，作为便宜的流体感速度场。
- 粒子位置/速度分行存储在 buffer 里，是 Shadertoy 粒子系统的常见结构。
- 绘制时多粒子距离场叠加，再加历史帧反馈，能得到连续丝线而不是离散点。
- 周期性重置粒子可防止所有粒子最终陷入死区。

## 局限

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 不是物理流体模拟，没有压力投影或真实不可压条件。
- Buffer B 每像素遍历 500 粒子，粒子数增加会很快变贵。

