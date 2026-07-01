# square wave

```yaml
id: 4tXSzM
name: square wave
author: mmalex
source_url: https://www.shadertoy.com/view/4tXSzM
local_folder: assets/love-top-1000/000303-4tXSzM-square_wave
render_sample: artifacts/render-samples/4tXSzM-square_wave.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是 Fourier/epicycle 风格的方波构造可视化。左侧有大圆和小圆/连杆，蓝色轨迹从圆周运动延伸到右侧，右边形成带 Gibbs 振铃的方波。红色线段和淡红虚线显示当前连接关系。

## 代码理解

单 Image pass，短代码。`circle` 负责画一个半径为 `rr`、旋转由 `cc/ss` 决定的圆/半圆轨迹，同时返回不同通道用于线条和辅助部分。`ima` 是主图形构造：循环奇次谐波 `i=1,3,5...`，对每个谐波根据 `1/i` 得到方波 epicycle 半径，或根据 `1/i^2` 得到三角波半径，再用 `lerpy` 在二者之间过渡。

每个谐波都会把局部 `uv` 按圆周增量更新，相当于串联 epicycle；末尾根据最终位置画出向右传播的波形轨迹。`mainImage` 做 4 次轻量 motion blur 时间采样，让线条更柔。

## 重写简介

一个 Fourier epicycle 方波/三角波构造示意 shader。它叠加奇次谐波圆周运动，用 `1/i` 半径形成方波、`1/i^2` 半径形成三角波，并把串联圆运动的末端轨迹延伸成右侧的波形曲线，展示方波近似与振铃。

## 可复用技巧

- Fourier series 可以用一串 epicycle 圆直观可视化。
- 奇次谐波半径 `1/i` 对应方波，`1/i^2` 对应三角波。
- 画教学动态图时，局部坐标逐步被每个谐波“消费/移动”很适合短代码表达。
- 少量 temporal sample 就能让线条演示更顺滑。

## 局限

- 这是数学演示，不是音频方波生成器。
- 谐波数量固定为 25，放大后仍能看到 Gibbs 现象和有限级数误差。
- 画面信息量高，后续可配独立说明图解释每个圆的意义。

