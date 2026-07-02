# Balatro Background Shaders

```yaml
id: XXtBRr
name: Balatro Background Shaders
author: xxidbr9
source_url: https://www.shadertoy.com/view/XXtBRr
local_folder: assets/love-top-1000/000161-XXtBRr-Balatro_Background_Shaders
render_sample: artifacts/render-samples/XXtBRr-Balatro_Background_Shaders.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红蓝黑三色的 Balatro 风格背景，画面像被旋转搅拌的油漆。中心附近有明显的涡旋，边缘保留大块颜色带，整体带一点像素化采样感。

## 代码理解

单 Image pass。注释说明原始效果来自 localthunk 的 Balatro。代码把所有外观参数集中在宏里：旋转方向、速度、三组颜色、对比度、亮度、旋涡强度、像素滤波密度和是否整体旋转。

`effect(screenSize, screen_coords)` 先根据 `PIXEL_FILTER` 计算 `pixel_size`，用 `floor` 把屏幕坐标量化，所以背景会有轻微像素格感。坐标转到屏幕中心后，用半径 `uv_len` 和角度 `atan` 做一次全局旋转扭曲，`SPIN_AMOUNT` 控制越靠中心或边缘的角度偏移。

随后 `uv *= 30.` 放大局部空间，并进行 5 次迭代。每次让 `uv2` 累加 `sin(max(uv.x,uv.y))+uv`，再用 cos/sin 组合扰动 `uv`，形成类似流体搅拌的二维域变形。

颜色阶段只看变形后 `length(uv)`。`paint_res` 被映射到三段权重 `c1p/c2p/c3p`，分别混合红色、蓝色和深色，再按高权重区域加入 `light`。最终画面不是模拟流体，而是“像素化坐标扭曲 + 径向颜色分段”的高效背景 shader。

## 重写简介

一个 Balatro 风格的程序化旋涡背景。它先像素化屏幕坐标，再用半径相关角度扭曲和多次正弦域变形制造流动感，最后按变形后半径混合红蓝黑三色。

## 可复用技巧

- 像素化坐标应在所有扭曲之前做，这样后续流动也保留统一颗粒感。
- UI/游戏背景可把主色、对比度、速度集中成宏，方便做主题变体。
- 用变形后长度做颜色分段，比直接噪声调色更容易保持品牌色块。

## 局限

- `IS_ROTATE` 默认 false，全局旋转项只作为配置保留。
- 效果复刻的是背景视觉，不包含 Balatro 的游戏逻辑或交互。
