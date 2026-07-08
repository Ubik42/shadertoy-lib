# Awesome star

```yaml
id: 4lfSzS
name: Awesome star
author: foxes
source_url: https://www.shadertoy.com/view/4lfSzS
local_folder: assets/love-top-1000/000160-4lfSzS-Awesome_star
render_sample: artifacts/render-samples/4lfSzS-Awesome_star.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图中心是一颗白黄高亮恒星，外圈有红橙色火焰纹理和紫红色日冕射线。背景是偏红蓝的星云空间，整体亮度集中在中心，外围有明显的辐射状流动感。

## 代码理解

单 Image pass，主体是噪声球壳和日冕射线的组合。代码包含一大段注释掉的 Unity SunShader 版本，实际运行的是 GLSL 版星体生成器。`noise4q` 是向量化 4D value noise，用 `vec4(p, time)` 做动画，支撑恒星表面的时间变化。

`noiseSpere` 先求射线与球的交点，再在球面附近多层采样噪声。它把交点方向、球半径和动画参数映射到不同尺度的噪声，叠加出核心表面和外层火焰。主函数中 `s1`/`s2` 是两套星体层：一层偏黄白，另一层偏红紫，并通过略不同半径和强度混合。

`ring` 和 `ringRayNoise` 负责日冕。前者按射线到球心的最近距离给出基础光环，后者把射线投影到星体周围的平面，用角向噪声和距离衰减生成放射状光芒。主函数还在核心外扣掉一圈暗带，让表面与日冕之间有层次。

背景由 `noiseSpace` 处理：射线与巨大球体相交后，在方向空间里采样噪声，混出红、蓝、黄的星云色。鼠标/时间旋转矩阵会改变视角，使恒星纹理和背景都有缓慢运动。

## 重写简介

一个程序化恒星 shader。它用动画 4D 噪声塑造发光球壳，用角向噪声生成日冕射线，再把巨大背景球上的噪声当成星云空间，形成明亮核心、火焰表面和辐射光环。

## 可复用技巧

- 球体表面效果不一定要 raymarch，射线球解析交点加球面噪声就能做出星体。
- 4D 噪声把时间作为一维输入，比简单平移噪声更适合做火焰流动。
- 日冕可以在射线垂直于视线的投影平面里按角度生成射线。
- 在核心与外环之间加入暗带，可显著提高星体层次。

## 局限

- 恒星是视觉模型，不模拟真实等离子体或散射。
- 高亮主要靠直接叠加，缺少独立 bloom pass。
- 背景空间与前景恒星共享风格化噪声，复用到真实天文场景时需要重新调色。

## 二次复查记录

这条应放进“程序化天体：解析球交、4D 噪声表面与日冕射线”章节。它没有 raymarch 恒星体积，而是用射线与球体的解析关系得到表面方向，再在 `noiseSpere` 里用 `noise4q(vec4(..., time))` 做多层动画噪声，构造恒星表面与火焰层。

主函数的 `s1`、`s2` 是两套球面噪声层：一套偏黄白核心，一套偏红紫火焰，半径和缩放略不同。`ring` 提供基础光环，`ringRayNoise` 则把射线投影到星体附近平面，按角向噪声和距离衰减生成日冕射线；中间再扣暗带，让核心、表面和外环有层次。

背景 `noiseSpace` 用巨大球体方向噪声做星云，不是独立天文模拟。手册中应强调它是“解析球体 + 噪声着色 + 光环叠加”的风格化恒星方案，适合做游戏/海报式星体，不适合当真实太阳物理模型。

## 后续复查重点

- 标签建议：procedural star、4D noise、analytic sphere、corona rays、nebula background、stylized astronomy。
- 手册中建议拆开讲 `noiseSpere` 表面层、`ringRayNoise` 日冕层和 `noiseSpace` 背景层。
- 可对比黑洞条目：两者都是宇宙视觉近似，但黑洞靠弯曲 ray，本条靠球面噪声。
