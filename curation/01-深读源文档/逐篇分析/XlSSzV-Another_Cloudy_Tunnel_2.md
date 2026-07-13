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
```

## 简介

一个基于噪声纹理的体积云隧道样本。它适合学习“沿路径飞行的 tunnel camera”和“无明确表面的密度累积”两类技巧，尤其适合作为云雾、洞穴和高速通道的参考。

## 视觉理解

画面像相机在柔雾隧道中前进：几何边界不清晰，中心区域被蓝白色云气吞没，四角暗处保留一点洞穴/管道感。它更偏体积密度累积和雾化通道，不是硬表面的隧道建模。

原始标签包括：3d, raymarching, tunnel, cloud, cloudy。原始描述说明这是作者另一条 cloudy tunnel 的更浓云版本，鼠标 y 轴可调 cloudy precision。源码内写明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，`iChannel0` 是噪声纹理：`_media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png`。`pn()` 通过 2D texture lookup 模拟 3D 噪声，`fpn()` 做多层噪声叠加。

场景路径由 `cosPath()` 和 `sinPath()` 给出，`cam()` 用时间推进相机沿弯曲通道前进。`getCylinder()` 和 `map()` 把多个沿 z 方向变化的圆柱/管道距离与噪声密度混在一起，生成非稳定边界。`mainImage()` 中 `t = iTime * 2.5` 控制高速前进，默认 `var = .03`，鼠标按下时 y 坐标会影响步进/精度。

渲染不是命中单一表面后着色，而是在最多 200 步中检测 `s < h` 的密度条件，逐步累积颜色和透明度。颜色由距离、步数、时间和 fog/vignette 共同控制，因此缩略图呈现为柔散的蓝白云洞。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `_media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png` | - |

### 教学拆解建议

- 与 volumetric cloud、tunnel 和 texture-noise 条目建立交叉引用。
- 前端主题补充 `volume-like-march`, `noise-texture`, `mouse-precision`, `cc-by-nc-sa`。
- 后续可抽检鼠标 y 轴对画面密度和性能的影响。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching。难度 3，定位：核心样本。

学习说明：

一个基于噪声纹理的体积云隧道样本。它适合学习“沿路径飞行的 tunnel camera”和“无明确表面的密度累积”两类技巧，尤其适合作为云雾、洞穴和高速通道的参考。

学习要点：
- 2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。
- 相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。
- 云隧道不必求精确表面命中，可以用密度阈值在 march 中累积颜色。
- 鼠标 y 轴绑定到 precision 参数，适合交互调试云层厚度和步进成本。

练习方向：
- 先实现 `pn()` / `fpn()`，用 2D 噪声纹理模拟 3D noise，并输出不同 z slice 的密度变化；确认纹理缺失时会直接影响云层细节。
- 单独跑 `cosPath()`、`sinPath()` 和 `cam()`，确认相机飞行方向与弯曲云隧道中心一致；路径和相机不同步会让飞行感破裂。
- 用 `getCylinder()` 和 `map()` 构造路径圆柱 + 噪声密度，调试硬管道边界如何被云雾化；先显示硬 cylinder，再叠云密度。
- 在最多 200 步 march 中根据 `s < h` 累积颜色和透明度，用鼠标 y 改 `var` 观察 precision、成本、厚度和噪声颗粒变化。
- 输出累计 alpha、步数和局部密度热力图，帮助区分“走到隧道深处”和“只是透明度不够”的问题。
- 最后加入 fog、vignette、时间推进和蓝白调色，并与硬表面 cave/tunnel 案例对比“无明确表面”的视觉差异。
- 做一个无鼠标 fallback 参数，方便前端截图时不依赖交互位置；同时标注鼠标 y 是精度/密度调试入口。
- 保留 CC BY-NC-SA 和纹理依赖说明；本条是 density tunnel，不是严格体积散射或硬表面隧道。
- 增加路径同步错误案例。让相机路径和 tunnel 中心路径故意错相位，观察眩晕、撞墙和空间漂移问题，说明云隧道的可信度来自相机和密度场共享路径。
- 做云/洞穴对照版。保持同一条路径，一版用硬 SDF 岩洞命中，一版用密度阈值累积，比较表面法线、阴影、透明度和速度感，帮助学习者区分 cave 与 cloudy tunnel。

## 其他信息

### 可复用技巧

- 2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。
- 相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。
- 云隧道不必求精确表面命中，可以用密度阈值在 march 中累积颜色。
- 鼠标 y 轴绑定到 precision 参数，适合交互调试云层厚度和步进成本。

### 局限

- 视觉依赖外部噪声纹理，纹理缺失时云层细节会明显变化。
- 体积累积是经验写法，透明度和光照不遵循真实散射。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### 二次复查记录

这条属于“体积感通道”而不是硬表面 tunnel。`pn` 用 2D 噪声纹理模拟 3D noise，`fpn` 叠加多层噪声；`cosPath`、`sinPath` 和 `getCylinder` 则让多个圆柱/通道中心随 z 摆动。`map` 把路径圆柱距离和噪声密度混在一起，得到不稳定、雾化的边界。

主循环不是标准表面命中后 shading，而是在最多 200 步里根据 `s = map(p)` 和精度参数 `var` 逐步推进并累积颜色。鼠标 y 可以改变 `var`，相当于调云层 precision/步长。视觉上因此更像穿过一团蓝白云雾，而不是看见清楚墙面。

它适合和 `The Cave` 对照：`The Cave` 是几何边界 + triplanar 岩壁材质，这条是噪声密度 + 体积感累积。授权为 CC BY-NC-SA 3.0，复用要遵守限制。教学里要强调它不是物理散射，而是经验 density march，适合快速云洞、能量通道和雾化隧道。

### 质量审计记录

审计结论：这是噪声密度累积的云雾隧道案例，源码标注 CC BY-NC-SA 3.0 且依赖外部噪声纹理。它应放在 natural.clouds-fog-volume / density tunnel 节点，而不是硬表面隧道或严格体积散射。

教学拆解应分三块：`pn/fpn` 用 2D 噪声纹理模拟 3D 噪声密度；`cosPath/sinPath/getCylinder` 让通道中心沿 z 摆动并随相机前进；主循环不求单一表面命中，而是在 march 过程中根据 `map` 和 precision 参数逐步累积蓝白雾色。鼠标 y 影响 `var`，可作为步长/密度精度调试入口。

质量边界：透明度和光照是经验 density march，不是物理散射；纹理缺失会显著改变云层细节。手册中应和 `The Cave` 对照：一个是硬边界 triplanar 岩洞，一个是无明确表面的云雾通道。
