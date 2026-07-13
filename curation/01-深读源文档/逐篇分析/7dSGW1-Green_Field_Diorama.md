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

## 简介

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

## 视觉理解

截图是一个低多边形/黏土质感的绿色地块 diorama：方形土块上有草地、圆冠树、石头和一小块蓝色水体，背景是干净的灰蓝色。材质柔和、边缘圆润，整体像玩具模型或 stylized clay render。

## 代码理解与教学拆解

### 当前代码阅读

三类 pass：Common 放 SDF、材质、raymarch 与水体逻辑；Buffer A 是主渲染；Buffer B 生成金字塔 bloom；Image pass 读取主图和 bloom 后做 ACES tonemap。

Common 中 `map` 用材质 id 组合地块、挖出的水坑、草层、树干、树叶、石头等。树干由 cone、ellipsoid root 和噪声位移构成；树叶用 polar repetition 生成三个圆冠；地块和水坑用 rounded boolean 操作。`mapWaterVolume` 单独描述可动画水体，`applyWaterVolume` 沿视线检查水体并混入蓝色吸收、高光和 fresnel。主 shading 由 `calcAO`、`calcSoftshadow`、`calcColor` 和 sky color 组成。

### 教学拆解建议

- 标签建议：multi-pass、SDF diorama、材质 ID、stylized clay、水体体积层、bloom、ACES。
- 手册中应画 pass graph：Common -> Buffer A 主渲染 -> Buffer B bloom -> Image tonemap。
- 可单独提炼“水体后混合”模式，与不透明 SDF boolean 区分。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个多 pass 的 stylized SDF diorama。它把树、草、土块、水坑和石头都写成距离场，并通过独立水体 marching、材质 id 着色、bloom 与 ACES tonemap 得到玩具模型感的绿色小场景。

学习要点：
- Common 是完整场景系统：`map` 用材质 ID 组织地块、水坑、草、树干、叶冠、石头，Buffer A 只负责相机和主渲染调用。
- Diorama 地块的玩具感来自 rounded boolean：盒体、挖出的水坑、草层和软边共同建立“可摆放模型”语义。
- 水体不是普通不透明 SDF，`mapWaterVolume/applyWaterVolume` 在主渲染后沿视线再次处理蓝色吸收、高光和 Fresnel。
- Stylized clay 材质依赖手调色、AO、软阴影、sky 混合和低复杂度形体，不需要追求 PBR。
- Buffer B 生成 bloom 金字塔，Image pass 合成主图、bloom 和 ACES tonemap，是小场景多 pass 后期的清晰范例。

练习方向：
- 第一阶段画出 Common、Buffer A、Buffer B、Image 的 pass graph，标明主图、bloom 金字塔、tonemap 和最终合成的数据流；先弄清小场景为什么要拆 pass。
- 第二阶段做一个 rounded box 地块，再用 ellipsoid/box difference 挖出水坑，比较硬边、软边和过度 smooth 的玩具模型读感。
- 第三阶段逐个添加草、树干、树冠、石头和水坑边缘，保持每次只新增一种 primitive。Diorama 的完整感来自少量对象的清晰语义，而不是无限堆细节。
- 第四阶段输出地块、草、树干、树冠、石头、水体的 material id、AO 和 shadow 调试色，确认 `map -> shade` 的语义贯穿，而不是每个物体单独手绘。
- 第五阶段先主渲染不透明场景，再用单独水体 pass 后混合吸收、Fresnel、蓝色体积感和水面高光；对比把水当普通不透明 SDF 的差异。
- 第六阶段关闭/开启 Buffer B bloom、ACES 和背景 sky 混合，记录 stylized 小场景里 bloom 对玩具感、柔和边缘和色彩统一的贡献。
- 第七阶段做三套色彩风格：黏土模型、低多边形游戏、湿润童话草地。保持几何不变，只调材质和后期，观察 stylized diorama 的风格可迁移性。
- 第八阶段教学中把它作为“SDF diorama + material id + 水体后混合 + bloom”组合案例；stylized clay 色彩是手调美术，不是 PBR 材质库。

### 学习拆解与前端展示补充

- 增加 diorama pass graph。显示 Common 场景系统、Buffer A 主渲染、Buffer B bloom 金字塔、Image 合成/ACES tonemap 的数据流。
- 做 material-id scene inspector。输出地块、水坑、草、树干、树冠、果实、石头、水体的 ID、距离、法线、AO、soft shadow 和最终 stylized 色彩。
- 建 water-post-volume panel。单独展示 `mapWaterVolume`、主 SDF 命中后水体再检测、蓝色吸收、Fresnel、高光和与普通 opaque 水面的对照。
- 做 rounded-diorama builder。逐步开关 rounded box 地块、ellipsoid 水坑差集、草层软边、树/石头 primitive 和玩具感色彩。
- 前端展示建议：提供 Common/BufferA/BufferB/Image graph、material-id debug tabs、water volume overlay、bloom/ACES toggles、rounded boolean controls、stylized palette presets、license-unknown badge 和“多 pass SDF diorama 小场景非单一 primitive”提示。

## 其他信息

### 可复用技巧

- 小型场景可以用材质 id 贯穿 `map -> shade`，避免每个物体单独渲染。
- Diorama 地块适合用 box 减去 ellipsoid 水坑，再用 rounded difference 做软边。
- 水体可独立于主 SDF marching，作为体积/透明层后混合。
- Bloom 单独放 Buffer B，Image pass 只负责合成和 tonemap，结构清晰。

### 局限

- 代码量较大，树、草、水和后期强耦合在同一 Common 文件里。
- stylized 材质依赖手调颜色，不是可复用 PBR 材质库。
- 自动截图只覆盖一个相机时刻，不能展示水面动画和鼠标视角控制。

### 二次复查记录

这条应作为“多 pass stylized SDF 小场景”重点案例。Common 承担真正的场景系统：`map` 组合地块、水坑、草、树干、叶冠、果实、石头等材质 ID；`calcColor` 根据 ID 输出手调 clay/stylized 色彩；`render` 负责 raymarch、法线、AO、软阴影、Fresnel 和 sky 混合。Buffer A 只设置相机并调用 `render` 得到主图。

水体是单独链路，不是普通透明材质。`mapWaterVolume` 定义带动画扰动的水体距离，`applyWaterVolume` 在主 SDF 渲染后沿视线再次检查水体命中，并混入蓝色吸收、高光和 Fresnel；这让水坑作为透明体积层覆盖在地块里，而不是被合并成普通不透明 primitive。

后期结构也值得保留：Buffer B 对主图做 downsample/blur 生成 bloom 金字塔，Image pass 从主图和 bloom 读取，再做 ACES tonemap。教学上它可以展示一个 Shadertoy 小场景如何从 Common 场景定义、Buffer A 主渲染、Buffer B 后期、Image 合成拆成清晰 pass，而不是把所有东西塞进一个 fragment。

### 质量审计记录

审计结论：这篇应归入 multi-pass stylized SDF scene / material-id scene organization / water post-volume and bloom pipeline。它是完整小场景组织参考，不只是单个 SDF primitive 展示。

教学手册中建议按 pass graph 讲：Common 是场景系统，`map` 用材质 ID 组织地块、水坑、草、树干、叶冠、石头等；Buffer A 设置相机并调用 `render` 做 raymarch、法线、AO、软阴影、材质着色和 sky；Buffer B 做 pyramid bloom；Image 合成主图与 bloom 并 ACES tonemap。水体应单独成节：`mapWaterVolume/applyWaterVolume` 在主不透明渲染后沿视线再次检查水体，混入蓝色吸收、高光和 Fresnel，而不是把水并进普通 opaque SDF。

质量边界：源码未见明确许可证，Buffer B bloom 引用 Pyramid Bloom 示例。代码体量大且 Common 强耦合，不适合直接抽成通用库；它的价值在结构教学，尤其是材质 ID、后混合水体、bloom/tonemap 多 pass 分工。
