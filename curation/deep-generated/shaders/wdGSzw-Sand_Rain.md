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
