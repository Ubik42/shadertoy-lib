# Sinuous

```yaml
id: 4sGSDw
name: Sinuous
author: nimitz
source_url: https://www.shadertoy.com/view/4sGSDw
local_folder: assets/love-top-1000/000304-4sGSDw-Sinuous
thumbnail: assets/love-top-1000/000304-4sGSDw-Sinuous/thumbnail.jpg
render_sample: artifacts/render-samples/4sGSDw-Sinuous.png
deep_status: reviewed_visual_and_code_sinuous_fake_fluid_particles_cc_by_nc_sa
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要把 fake-fluid 粒子系统与真实流体区分。
- Pass / 状态结构：Buffer A 读取噪声 texture 和自身历史 buffer，在前 30/50 行保存速度、后 30/50 行保存粒子位置，并按 `iFrame` 周期重置。Buffer B 读取粒子状态和自身历史图像，绘制粒子距离场并做反馈拖尾。Image 读取 Buffer B，做反相、调色和轻微时变混合。
- 核心算法：Buffer A 的 `fbm()` 生成平滑角度场，`update()` 把粒子速度缓慢混向 `vec2(cos(nn), sin(nn))*1.5`，得到无显式压力投影的流线感。Buffer B 的 `drawParticles()` 遍历约 500 个粒子，按像素到粒子位置距离累积亮度，再与上一帧反相/衰减混合形成连续丝线。
- 资源判断：没有模型、视频、musicstream、sound、volume 或 keyboard；依赖一张噪声 texture 和反馈 buffer。授权按 CC BY-NC-SA 3.0 处理。
- 当前预览状态：静态预览能表达风格，但粒子轨迹是时间累积结果，初始化或重置窗口附近会明显不同。
- 知识库用途：适合作为“fake fluid particle flow”“噪声角度场驱动速度”“粒子状态纹理分行存储”“历史帧反馈拖尾”的轻量流体感案例。

## 质量审计记录

- 审计日期：2026-07-09
- 审计结论：本条目已完成视觉、源码、运行和授权质量审计，可作为“平滑噪声角度场 + 粒子状态纹理 + 反馈拖尾”的轻量流体感案例进入教学手册；复用时必须保留 CC BY-NC-SA 3.0 授权风险。
- 视觉定位：画面主体是浅底上的青绿/紫色丝状流线，不是自然烟雾、水面或后期调色。源站缩略图展示完整展开后的彩色分支，本地样张是较早时间窗口下的青绿色主流束，两者都是同一套时间累积轨迹。
- 技术定位：Buffer A 用 `fbm()` 得到平滑角度场，再在 `update()` 中把速度混向 `vec2(cos(nn), sin(nn))*1.5`；速度和位置分行写进同一 buffer。Buffer B 的 `drawParticles()` 遍历 500 个粒子并叠加上一帧反相结果，Image pass 只做最终反相/色彩混合。
- 学习边界：它是“看起来像流体”的粒子/向量场案例，没有 pressure solve、Navier-Stokes 或真实不可压流体。分类应归入流线/场线和反馈粒子，不应被 `color`、`mix`、`glow` 等显示词带到后期类。
- 练习建议：先显示 Buffer A 的速度/位置行，确认粒子如何重置；把 `vel.xy = mix(...)` 的 0.005 调大或调小，观察流线惯性；减少 `numParticles` 和关闭 Buffer B 历史反馈，比较离散点、短尾和连续丝线的差异。
