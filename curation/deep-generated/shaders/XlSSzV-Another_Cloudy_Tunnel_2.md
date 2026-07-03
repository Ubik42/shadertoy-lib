# Another Cloudy Tunnel 2

```yaml
id: XlSSzV
name: Another Cloudy Tunnel 2
author: aiekick
source_url: https://www.shadertoy.com/view/XlSSzV
local_folder: assets/love-top-1000/000139-XlSSzV-Another_Cloudy_Tunnel_2
thumbnail: assets/love-top-1000/000139-XlSSzV-Another_Cloudy_Tunnel_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cloudy_tunnel_cc_by_nc_sa
draft_source: curation/generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md
```

## 视觉判断

画面像相机在柔雾隧道中前进：几何边界不清晰，中心区域被蓝白色云气吞没，四角暗处保留一点洞穴/管道感。它更偏体积密度累积和雾化通道，不是硬表面的隧道建模。

原始标签包括：3d, raymarching, tunnel, cloud, cloudy。原始描述说明这是作者另一条 cloudy tunnel 的更浓云版本，鼠标 y 轴可调 cloudy precision。源码内写明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。

## 代码理解

这是单 Image pass，`iChannel0` 是噪声纹理：`_media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png`。`pn()` 通过 2D texture lookup 模拟 3D 噪声，`fpn()` 做多层噪声叠加。

场景路径由 `cosPath()` 和 `sinPath()` 给出，`cam()` 用时间推进相机沿弯曲通道前进。`getCylinder()` 和 `map()` 把多个沿 z 方向变化的圆柱/管道距离与噪声密度混在一起，生成非稳定边界。`mainImage()` 中 `t = iTime * 2.5` 控制高速前进，默认 `var = .03`，鼠标按下时 y 坐标会影响步进/精度。

渲染不是命中单一表面后着色，而是在最多 200 步中检测 `s < h` 的密度条件，逐步累积颜色和透明度。颜色由距离、步数、时间和 fog/vignette 共同控制，因此缩略图呈现为柔散的蓝白云洞。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png` | - |

## 重写简介

一个基于噪声纹理的体积云隧道样本。它适合学习“沿路径飞行的 tunnel camera”和“无明确表面的密度累积”两类技巧，尤其适合作为云雾、洞穴和高速通道的参考。

## 可复用技巧

- 2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。
- 相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。
- 云隧道不必求精确表面命中，可以用密度阈值在 march 中累积颜色。
- 鼠标 y 轴绑定到 precision 参数，适合交互调试云层厚度和步进成本。

## 局限

- 视觉依赖外部噪声纹理，纹理缺失时云层细节会明显变化。
- 体积累积是经验写法，透明度和光照不遵循真实散射。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

## 后续复查重点

- 与 volumetric cloud、tunnel 和 texture-noise 条目建立交叉引用。
- 前端主题补充 `volume-like-march`, `noise-texture`, `mouse-precision`, `cc-by-nc-sa`。
- 后续可抽检鼠标 y 轴对画面密度和性能的影响。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md`
- Local folder: `assets/love-top-1000/000139-XlSSzV-Another_Cloudy_Tunnel_2`
- Thumbnail: `assets/love-top-1000/000139-XlSSzV-Another_Cloudy_Tunnel_2/thumbnail.jpg`
