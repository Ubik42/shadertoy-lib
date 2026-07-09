# Columns and Lights

```yaml
id: lsf3zr
name: Columns and Lights
author: iq
source_url: https://www.shadertoy.com/view/lsf3zr
local_folder: assets/love-top-1000/000209-lsf3zr-Columns_and_Lights
render_sample: artifacts/render-samples/lsf3zr-Columns_and_Lights.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是地下石柱走廊：重复柱阵、低矮拱顶、地砖、墙面凹凸和暖色移动灯点构成类似矿坑/墓穴的空间。画面没有大面积天空，重点是近距离柱体、石材纹理和多点光在窄空间里的反射。

## 代码理解

这是单 Image pass 的 SDF raymarch。`column` 用多个 box SDF、smooth min/max 和坐标折叠构造柱身、柱脚、柱顶与装饰边。`map` 把整个世界缩放到 `SC`，重复地砖、天花、柱阵和底部 dirt/坑洞，并把材质 id 与 displacement 一起返回。`roundcube` 是 biplanar 风格纹理采样，用噪声/石材纹理给表面 bump 和颜色变化。

`render` 先 raycast 得到命中，再计算 normal、AO、bump map、材质颜色。场景里有 9 个移动点光源，`getLightPos` 会把光源从柱子中心推开，避免灯进入柱体；每盏灯都有衰减、softshadow、Fresnel/高光和雾化贡献。主函数还做了鱼眼式透视扭曲、绕柱阵运动的相机和 vignette。

## 重写简介

一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶构建 Moria/墓穴式空间，再用纹理 bump、AO、九个暖色移动点光和软阴影制造石材走廊的深度与光斑。

## 可复用技巧

- 室内柱阵可用世界坐标 `fract` 重复，但光源位置要避开柱心，否则会产生穿模/爆光。
- 返回距离时顺带返回材质 id 和 displacement，后续 shading 会清楚很多。
- 窄空间的可信度主要来自 AO、bump map、点光衰减和软阴影共同作用。

## 局限

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

## 二次复查记录

这条应作为“建筑室内 SDF 场景 / 多点光照”的教学案例。它不是单个柱子 demo，而是把重复建筑模块、材质 id、bump、AO、软阴影和移动灯光整合成一个窄空间。`map` 返回 `vec3(distance, sid, dsp)`，其中 `sid` 决定地砖、天花、柱身、柱脚、dirt 等材质分支，`dsp` 则把局部 displacement/纹理强度带到 shading 阶段。

柱子的建模值得单独拆解。`column` 用 box SDF、坐标折叠、smooth max/min 和周期性装饰 displacement 组合柱身、柱脚、柱顶和斜向石块。整个世界又用 `SC` 缩放，并通过 `fract(pos.xz + 128.5) - 0.5` 重复柱阵。对学习者来说，这说明建筑类 SDF 通常不是一个巨大距离函数，而是“可重复模块 + 局部构件 + 材质编号”的层级结构。

光照是这条的第二个重点。9 个点光源由 `getLightPos` 动态生成，并主动避开柱心；每个灯都有颜色闪烁、指数衰减、softshadow、高光和近镜头光斑贡献。窄空间的可信度主要来自这些灯光和 AO/bump 的叠加，而不是几何数量本身。

## 后续复查重点

- 标签建议：受限源码、建筑 SDF、重复柱阵、材质 id、biplanar bump、多点光、室内软阴影。
- 授权处理：只保留文字学习与来源链接，不纳入训练或可复用模板。
- 教学中可把 `map` 的返回通道画成流程图：距离命中、材质选择、displacement/粗糙度进入 shading。

## 质量审计记录

审计结论：这篇应归入 restricted architectural SDF scene / material-id raymarch / multi-point-light interior。它不是单柱体 primitive 展示，而是建筑模块、材质通道、石材 bump、AO 和移动点光的完整室内场景。

教学手册中建议围绕 `map -> raycast -> render` 的数据流讲：`column` 用 box、smooth min/max、坐标折叠和周期 displacement 生成柱身/柱脚/柱顶；`map` 以 `SC` 缩放世界，重复地砖、拱顶、柱阵和 dirt，并返回 `vec3(distance, sid, dsp)`；`calcColor` 根据 `sid` 选材质，`roundcube` 做 biplanar 纹理/bump。9 个 `getLightPos` 点光会主动避开柱心，再进入衰减、softshadow、高光和雾化贡献。

质量边界：源码明确限制托管、展示、分发、商业/非商业项目、NFT 和 AI 训练。知识库只能保存链接、截图和文字分析；教学书可学习建筑 SDF 分层与光照组织，但不要复制代码或作为训练样本。
