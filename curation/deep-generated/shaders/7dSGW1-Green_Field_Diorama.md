# Green Field Diorama

```yaml
id: 7dSGW1
name: Green Field Diorama
author: Gallo
source_url: https://www.shadertoy.com/view/7dSGW1
local_folder: assets/love-top-1000/000183-7dSGW1-Green_Field_Diorama
render_sample: artifacts/render-samples/7dSGW1-Green_Field_Diorama.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个低多边形/黏土质感的绿色地块 diorama：方形土块上有草地、圆冠树、石头和一小块蓝色水体，背景是干净的灰蓝色。材质柔和、边缘圆润，整体像玩具模型或 stylized clay render。

## 代码理解

三类 pass：Common 放 SDF、材质、raymarch 与水体逻辑；Buffer A 是主渲染；Buffer B 生成金字塔 bloom；Image pass 读取主图和 bloom 后做 ACES tonemap。

Common 中 `map` 用材质 id 组合地块、挖出的水坑、草层、树干、树叶、石头等。树干由 cone、ellipsoid root 和噪声位移构成；树叶用 polar repetition 生成三个圆冠；地块和水坑用 rounded boolean 操作。`mapWaterVolume` 单独描述可动画水体，`applyWaterVolume` 沿视线检查水体并混入蓝色吸收、高光和 fresnel。主 shading 由 `calcAO`、`calcSoftshadow`、`calcColor` 和 sky color 组成。

## 重写简介

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

## 可复用技巧

- 小型场景可以用材质 id 贯穿 `map -> shade`，避免每个物体单独渲染。
- Diorama 地块适合用 box 减去 ellipsoid 水坑，再用 rounded difference 做软边。
- 水体可独立于主 SDF marching，作为体积/透明层后混合。
- Bloom 单独放 Buffer B，Image pass 只负责合成和 tonemap，结构清晰。

## 局限

- 代码量较大，树、草、水和后期强耦合在同一 Common 文件里。
- stylized 材质依赖手调颜色，不是可复用 PBR 材质库。
- 自动截图只覆盖一个相机时刻，不能展示水面动画和鼠标视角控制。

## 二次复查记录

这条应作为“多 pass stylized SDF 小场景”重点案例。Common 承担真正的场景系统：`map` 组合地块、水坑、草、树干、叶冠、果实、石头等材质 ID；`calcColor` 根据 ID 输出手调 clay/stylized 色彩；`render` 负责 raymarch、法线、AO、软阴影、Fresnel 和 sky 混合。Buffer A 只设置相机并调用 `render` 得到主图。

水体是单独链路，不是普通透明材质。`mapWaterVolume` 定义带动画扰动的水体距离，`applyWaterVolume` 在主 SDF 渲染后沿视线再次检查水体命中，并混入蓝色吸收、高光和 Fresnel；这让水坑作为透明体积层覆盖在地块里，而不是被合并成普通不透明 primitive。

后期结构也值得保留：Buffer B 对主图做 downsample/blur 生成 bloom 金字塔，Image pass 从主图和 bloom 读取，再做 ACES tonemap。教学上它可以展示一个 Shadertoy 小场景如何从 Common 场景定义、Buffer A 主渲染、Buffer B 后期、Image 合成拆成清晰 pass，而不是把所有东西塞进一个 fragment。

## 后续复查重点

- 标签建议：multi-pass、SDF diorama、材质 ID、stylized clay、水体体积层、bloom、ACES。
- 手册中应画 pass graph：Common -> Buffer A 主渲染 -> Buffer B bloom -> Image tonemap。
- 可单独提炼“水体后混合”模式，与不透明 SDF boolean 区分。

## 质量审计记录

审计结论：这篇应归入 multi-pass stylized SDF scene / material-id scene organization / water post-volume and bloom pipeline。它是完整小场景组织参考，不只是单个 SDF primitive 展示。

教学手册中建议按 pass graph 讲：Common 是场景系统，`map` 用材质 ID 组织地块、水坑、草、树干、叶冠、石头等；Buffer A 设置相机并调用 `render` 做 raymarch、法线、AO、软阴影、材质着色和 sky；Buffer B 做 pyramid bloom；Image 合成主图与 bloom 并 ACES tonemap。水体应单独成节：`mapWaterVolume/applyWaterVolume` 在主不透明渲染后沿视线再次检查水体，混入蓝色吸收、高光和 Fresnel，而不是把水并进普通 opaque SDF。

质量边界：源码未见明确许可证，Buffer B bloom 引用 Pyramid Bloom 示例。代码体量大且 Common 强耦合，不适合直接抽成通用库；它的价值在结构教学，尤其是材质 ID、后混合水体、bloom/tonemap 多 pass 分工。
