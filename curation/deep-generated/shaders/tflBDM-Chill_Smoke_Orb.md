# Chill Smoke Orb

```yaml
id: tflBDM
name: Chill Smoke Orb
author: diatribes
source_url: https://www.shadertoy.com/view/tflBDM
local_folder: assets/love-top-1000/000193-tflBDM-Chill_Smoke_Orb
render_sample: artifacts/render-samples/tflBDM-Chill_Smoke_Orb.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图是一团白灰色烟雾球，左侧亮度更高，向右扩散出细碎卷曲的烟丝。背景接近深灰，没有明确实体轮廓，主体靠体积密度和亮度衰减形成“orb”的中心感。

画面不是常规流体模拟，而是短代码体积 march 的烟雾视觉：层层噪声让边缘呈现云状破碎，旋转扰动让烟雾带有螺旋流向。

## 代码理解

单 Image pass，代码只有 56 行。核心函数 `orb(vec3 p)` 给出一个球状基底，`mainImage` 中用 128 步前向 march 积累亮度。每一步把 `p = vec3(u*d, d+t)` 视作沿视线推进的位置，然后在内部噪声循环里反复旋转 `p.xy` 并按倍频累加扰动。

代码没有外部纹理，也没有真正的 buffer feedback。自动报告把它归到 temporal feedback，实际更像“时间作为 z 偏移和旋转相位”的单帧动画：`iTime` 推动采样坐标和旋转角，烟的连续性来自程序噪声场随时间平移。

## 重写简介

一个短小的单 pass 体积烟雾球。它用球状密度场约束主体，再在 raymarch 步内叠加多倍频旋转噪声，最终靠灰度累积和距离衰减形成柔软发光的烟雾 orb。

## 可复用技巧

- 用球形距离/密度作为体积效果的主体边界。
- 在 march 内部做倍频旋转噪声，可以用很少代码制造烟雾卷曲。
- 对短 shader，注释里的变量意图比函数拆分更重要，后续重写应保留 `orb + march + noise warp` 三段结构。
- 灰度烟雾适合作为调色模板：先把密度结构做稳，再单独替换色阶和背景。

## 局限

- 没有物理流体状态，无法表达守恒、涡量或碰撞。
- 128 步 march 对移动端偏贵，短代码牺牲了可调参数和提前退出控制。
- 视觉主要靠屏幕中心构图，换镜头时需要重新平衡密度和曝光。
