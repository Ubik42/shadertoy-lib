# Pegasus Galaxy

```yaml
id: lty3Rt
name: Pegasus Galaxy
author: frankenburgh
source_url: https://www.shadertoy.com/view/lty3Rt
local_folder: assets/love-top-1000/000244-lty3Rt-Pegasus_Galaxy
render_sample: artifacts/render-samples/lty3Rt-Pegasus_Galaxy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张完整银河盘面：明亮黄白核心、灰蓝螺旋臂、暗红紫星云背景和大量细小星点。画面接近 demoscene/4k intro 中的宇宙背景，而不是物理星系模拟。

## 代码理解

代码提供 2D/3D noise、`fbmslow` 和 `fbm`。`mainImage` 从相机方向构造空间位置 `cpos`，先用高次幂 fbm 生成星点和背景星云，再分多层沿星系盘累积云状密度。核心区域用更强的噪声幂和颜色增益变亮，外侧螺旋盘用随半径和角度变化的密度形成旋臂。

输入包含 `musicstream`，作者说明它来自 Pegasus 4k intro。代码尾部还带有类似老电视/扫描线的噪声和亮度处理，使画面有 demoscene 质感。

## 重写简介

一个 4k intro 风格的银河生成 shader。它用多层 fbm、星点高次阈值、螺旋盘密度和后期噪声合成出明亮星系核心、灰蓝旋臂和紫红宇宙背景，适合学习 procedural galaxy 背景的分层方法。

## 可复用技巧

- 星点可以用噪声的高次幂阈值化生成，越高次越稀疏锐利。
- 银河盘适合分为背景星云、盘面尘埃、核心高光和细星点多层叠加。
- 用不同频率的 fbm 控制大云雾和小颗粒，能避免单尺度噪声感。
- 适当的扫描线/噪声后期能强化 demoscene 画面气质。

## 局限

- 来源是 Pegasus 4k Intro 的 galaxy shader，复用前需要确认该 intro/code 的授权边界。
- 视觉目标是艺术化星系，不是天体物理模拟。
- `musicstream` 输入在本地截图中只是 pass 依赖，文档暂未验证音频驱动对画面的影响。
