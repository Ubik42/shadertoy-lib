# Sand Rain

```yaml
id: wdGSzw
name: Sand Rain
author: Kali
source_url: https://www.shadertoy.com/view/wdGSzw
local_folder: assets/love-top-1000/000209-wdGSzw-Sand_Rain
render_sample: artifacts/render-samples/wdGSzw-Sand_Rain.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图非常暗，顶部有一条亮带，下面是稀疏下落的米黄色粒子。它不是华丽的沙暴，而是一个粒子反馈技术演示：大量像素粒子从上方落下，并被视频输入影响速度。

## 代码理解

这是 Buffer A + Image。Buffer A 把每个活动粒子的数据存进像素 RGBA：`xy` 是粒子位置，`zw` 是速度。顶部三行每帧生成随机粒子，横向速度来自 hash，纵向速度大约向下。`arrivingParticle` 会在当前像素周围 `A=6` 的邻域扫描上一帧 buffer，查找哪个粒子的下一步位置会落到当前像素；找到后把它继承到当前位置。这样每个粒子不用独立数组，也能靠反馈 buffer 在像素网格中移动。

速度更新时读取 `iChannel2` 视频的 red/blue 分量，`vel=max(0,1-length(...)*.95)`，视频越强的位置粒子越慢或被阻挡。Image pass 很简单：读取 Buffer A，若粒子存在就画成米白色，并乘以横向中心权重，让两侧更暗。

## 重写简介

一个反馈 buffer 粒子雨 shader。它把粒子的位置和速度编码在 Buffer A 的像素中，每帧从邻域反查“会到达当前像素的粒子”，再用视频输入调节下落速度，最终显示成暗背景里的稀疏沙粒雨。

## 可复用技巧

- Shadertoy 没有粒子数组时，可把每个粒子存在 buffer 像素里，用上一帧反馈推进状态。
- “反向查找到达者”可以避免多个粒子直接写同一目标像素的问题，但会丢弃冲突粒子。
- 视频/纹理输入可以作为速度场或障碍场，不一定直接显示在最终画面里。

## 局限

- 当前截图很暗，主要验证了反馈粒子存在，未完全展示视频影响的动态。
- 粒子邻域扫描固定为 12x12，速度过大时会漏检；冲突粒子会被舍弃。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这篇适合放在“反馈 buffer 粒子 / 无数组状态推进”的章节。它展示的是 Shadertoy 环境下做粒子系统的一种反常思路：不是每个粒子写自己的目标像素，而是每个当前像素去上一帧邻域里反查“有没有粒子下一步会来到我这里”。

`Buffer A` 的 RGBA 就是粒子状态：`xy` 保存粒子位置，`zw` 保存速度。顶部三行每帧生成新粒子，横向速度来自 `hash(uv+iTime)`，纵向速度大约为负值。没有粒子的像素写零，因此整个 buffer 既是状态池，也是稀疏粒子网格。

`arrivingParticle()` 是核心。它扫描当前像素周围 `[-A,A)` 的 12x12 区域，读取上一帧粒子数据，计算 `nextCoord = data.xy + data.zw`，如果这个 next position 落在当前像素半个像素内，就把该粒子继承过来。这种反向 gather 避免了多个粒子 forward scatter 到同一像素时无法写入的问题，但冲突时只保留第一个命中的粒子。

视频输入并不直接显示，而是速度场。`texture(iChannel2, fragCoord/iResolution.xy).rb` 越强，`vel=max(0,1-length(...)*.95)` 越小，粒子移动越慢，形成被视频亮度/颜色阻挡或粘住的效果。Image pass 只负责把非空粒子画成米白色，并用横向权重压暗两侧。

手册中应把它和常规 GPU 粒子区分：没有 SSBO、没有 transform feedback、没有随机写，只靠上一帧纹理和局部邻域搜索推进。它适合少量/慢速粒子和风格化反馈，不适合高速、大规模、需要精确碰撞的粒子模拟。

## 后续复查重点

- 本地预览需要确认视频输入存在时粒子速度变化。
- 可抽取“forward scatter 不可用时用 gather 反查粒子”的技术页。
- 前端可给 video-input 条目显示媒体依赖提示。

## 质量审计记录

审计结论：这篇应归入 feedback-buffer particle state / gather-based particle transport / video-modulated sand rain。它不是自然沙暴渲染，而是在 Shadertoy 无随机写条件下推进粒子状态的技术演示。

教学手册中建议把 Buffer A 当粒子状态表讲：RGBA 中 `xy` 是粒子位置，`zw` 是速度；顶部三行持续发射新粒子；`arrivingParticle` 扫描当前像素周围 `[-A,A)` 的 12x12 邻域，读取上一帧粒子，计算 `nextCoord = data.xy + data.zw`，如果会落到当前像素半格范围内就继承它。更新时再用视频 `iChannel2` 的 red/blue 长度计算 `vel`，让视频强区域减慢或阻挡粒子。

质量边界：源码未见明确许可证，且依赖 video 输入。反向 gather 避免 forward scatter 写冲突，但会丢弃多个同时到达的粒子，速度超过邻域也会漏检；学习书中应把它作为反馈粒子状态推进案例，而不是精确大规模粒子模拟。
