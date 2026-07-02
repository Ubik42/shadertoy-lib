# 301's Fire Shader - Remix 3

```yaml
id: 4ttGWM
name: "301's Fire Shader - Remix 3"
author: mu6k
source_url: https://www.shadertoy.com/view/4ttGWM
local_folder: assets/love-top-1000/000193-4ttGWM-301_s_Fire_Shader_-_Remix_3
render_sample: artifacts/render-samples/4ttGWM-301_s_Fire_Shader_-_Remix_3.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图底部是一排强白黄色火焰源，上方升起橙红色烟火涡流，背景隐约是伦敦地铁或城市街景。火焰不是单纯噪声贴图，而是以亮度梯度、烟雾卷曲和暗背景共同制造热浪层次。

## 代码理解

单 pass 代码很短，核心函数是 `rand`、`noise`、`fbm`。它采样一张纹理作为背景或扰动来源，再用多层噪声沿垂直方向叠出火焰密度，最后按高度和密度映射到白黄橙红的火焰色带。

作为 remix，它的价值在于传统 plasma-fire 技法：少量 noise/fbm 加颜色曲线就能得到可用火焰，背景贴图让火焰更有场景感。

## 重写简介

一个短小的 plasma-fire remix shader。它用纹理采样和 fbm 噪声生成从底部升起的火焰密度，再用白黄到暗红的颜色梯度叠到城市背景上，适合作为快速火焰/热浪效果的基础模板。

## 可复用技巧

- 垂直坐标加 fbm 扰动是火焰上升感的核心。
- 白色高亮底部和暗红烟雾顶部能建立温度层次。
- 背景图即使很暗，也能让程序火焰有空间归属。
- 短 shader 更适合当素材效果模块，而不是完整场景。

## 局限

- 火焰是二维屏幕效果，不包含真实体积遮挡。
- 依赖一张背景/噪声纹理，纯程序复用时要替换输入。
- 作为 remix 作品，后续公开或训练用途要额外追踪原始作者链路。
