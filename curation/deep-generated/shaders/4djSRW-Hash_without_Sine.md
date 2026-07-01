# Hash without Sine

```yaml
id: 4djSRW
name: Hash without Sine
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4djSRW
local_folder: assets/love-top-1000/000746-4djSRW-Hash_without_Sine
render_sample: artifacts/render-samples/4djSRW-Hash_without_Sine.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是左右对照的噪声测试图，中间红线分隔。左边是新的无 sine hash，右边是传统 sine hash。它是算法验证图，不是艺术场景。

## 代码理解

有 Common、Image、Sound。Common 中定义了完整 hash 函数族：

- `hash11` 到 `hash44`
- 命名规则是输出维度 + 输入维度，例如 `hash12` 表示 float from vec2。

Image pass 把新 hash 和旧 sine hash 并排可视化。Sound pass 也用 hash 生成音频噪声，说明这些函数不仅用于图像，也可用于程序音频。

作者动机是避免不同 GPU/驱动上 `sin()` hash 精度差异造成不一致。

## 重写简介

一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。

## 可复用技巧

- 对工具 shader，要把函数签名和命名规则写清楚。
- 避免 `sin(dot())` 类 hash 可以减少跨平台差异。
- 同一套 hash 可用于图像和音频生成。

## 局限

- 视觉输出只是验证图，不适合作为艺术效果库条目。
- 需要后续单独评估统计质量和性能，而不只看截图。

