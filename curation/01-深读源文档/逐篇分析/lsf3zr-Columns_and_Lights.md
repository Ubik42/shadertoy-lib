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

## 简介

一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶构建 Moria/墓穴式空间，再用纹理 bump、AO、九个暖色移动点光和软阴影制造石材走廊的深度与光斑。

## 视觉理解

截图是地下石柱走廊：重复柱阵、低矮拱顶、地砖、墙面凹凸和暖色移动灯点构成类似矿坑/墓穴的空间。画面没有大面积天空，重点是近距离柱体、石材纹理和多点光在窄空间里的反射。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的 SDF raymarch。`column` 用多个 box SDF、smooth min/max 和坐标折叠构造柱身、柱脚、柱顶与装饰边。`map` 把整个世界缩放到 `SC`，重复地砖、天花、柱阵和底部 dirt/坑洞，并把材质 id 与 displacement 一起返回。`roundcube` 是 biplanar 风格纹理采样，用噪声/石材纹理给表面 bump 和颜色变化。

`render` 先 raycast 得到命中，再计算 normal、AO、bump map、材质颜色。场景里有 9 个移动点光源，`getLightPos` 会把光源从柱子中心推开，避免灯进入柱体；每盏灯都有衰减、softshadow、Fresnel/高光和雾化贡献。主函数还做了鱼眼式透视扭曲、绕柱阵运动的相机和 vignette。

### 教学拆解建议

- 标签建议：受限源码、建筑 SDF、重复柱阵、材质 id、biplanar bump、多点光、室内软阴影。
- 授权处理：只保留文字学习与来源链接，不纳入训练或可复用模板。
- 教学中可把 `map` 的返回通道画成流程图：距离命中、材质选择、displacement/粗糙度进入 shading。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶构建 Moria/墓穴式空间，再用纹理 bump、AO、九个暖色移动点光和软阴影制造石材走廊的深度与光斑。

学习要点：
- 这条是受限源码的建筑室内 SDF 案例，学习重点是结构分层与数据流，不是复制代码。
- `column` 用 box、smooth min/max、坐标折叠和周期 displacement 组合柱身、柱脚、柱顶和装饰石块。
- `map` 返回 `vec3(distance, sid, dsp)`，把距离命中、材质编号和 displacement 强度一起传给 shading。
- 世界坐标 `fract` 重复柱阵、地砖和拱顶，但 `getLightPos` 会把移动点光从柱心推开，避免穿模爆光。
- 窄室内的可信度主要由 AO、biplanar bump、九个暖色点光、softshadow、高光和雾化共同建立。

练习方向：
- 用盒体、圆柱或圆角盒 SDF 做一个原创单柱模块，拆出柱脚、柱身、柱顶和装饰槽四个调试色。先只验证比例、轮廓和局部构件关系，不直接复刻原作的具体距离函数。
- 将单柱扩展成 `fract` 重复柱阵，再加入地砖、天花和低矮拱顶，观察重复空间如何形成室内走廊。重点是建立“世界重复 -> 局部模块 -> 室内尺度”的层级，而不是堆更多独立物体。
- 让 `map` 同时返回距离、材质 ID 和 displacement/粗糙度提示，写一版材质 ID 调试输出。材质通道要覆盖地面、柱身、柱脚、天花、污渍等分支，这样 shading 阶段才能清楚接收结构信息。
- 给石材表面加入一版自写程序噪声 bump 或本地可用纹理 bump，并单独输出法线扰动强度。窄空间的材质可信度很大程度来自细小凹凸，而不是柱体 SDF 的几何数量。
- 加入 3 个移动点光，并实现避开柱心的偏移逻辑，比较避让前后的闪烁、穿模和过曝。再扩展到更多灯时，先保持每盏灯都有可见的衰减范围和 soft shadow。
- 按 AO、bump、soft shadow、specular、fog 的顺序逐项打开，记录石材空间可信度如何增加。最后在文档中标明这是受限源码案例，只学习建筑 SDF 数据流和光照组织，不把代码当模板复制。
- 增加室内尺度测试。改变柱间距、柱高、拱顶高度、相机高度和雾密度，保存“压迫墓穴”“宽阔大厅”“低矮地牢”三组构图，理解建筑 SDF 的比例比单个柱子公式更重要。
- 做灯光调试表。单灯、三灯、九灯、无阴影、多阴影五种版本并排，记录光斑、柱子遮挡和远处雾化如何共同制造空间深度。
- 整理原创替换路线。用自己的柱体模块、自己的石材 bump 和自己的灯位系统重建同类柱廊，不使用受限源码的形体和参数。

### 学习拆解与前端展示补充

- 学习入口应是“建筑 SDF 数据流与多点光实验”。这篇源码受限，前端应讲结构分层和光照组织，不展示可复制实现。
- 前端应提供三组调试视图：几何层显示重复柱阵、地砖、拱顶和材质 ID；材质层显示 displacement、biplanar bump、石材颜色；光照层显示 1/3/9 点光、soft shadow、AO、雾和高光。
- 调试图建议包括 `distance/sid/dsp` 三通道、柱模块构件、world repeat cell、灯位避让、单灯贡献、shadow factor、bump normal 和最终合成。`map` 返回通道是这篇最值得学的接口设计。
- 可交互参数建议包括柱间距、柱高、材质 ID 显示、bump 强度、灯光数量、灯位避让开关、光源宽度、雾密度和受限源码提示。所有复用练习应引导用户做原创柱廊。
- 前端展示建议：详情页做“受限源码学习卡”，左侧最终图和调试图，右侧只给概念链路与函数名；底部固定显示不可托管/不可训练/不可作为模板复制的授权边界。

## 其他信息

### 可复用技巧

- 室内柱阵可用世界坐标 `fract` 重复，但光源位置要避开柱心，否则会产生穿模/爆光。
- 返回距离时顺带返回材质 id 和 displacement，后续 shading 会清楚很多。
- 窄空间的可信度主要来自 AO、bump map、点光衰减和软阴影共同作用。

### 局限

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。

### 二次复查记录

这条应作为“建筑室内 SDF 场景 / 多点光照”的教学案例。它不是单个柱子 demo，而是把重复建筑模块、材质 id、bump、AO、软阴影和移动灯光整合成一个窄空间。`map` 返回 `vec3(distance, sid, dsp)`，其中 `sid` 决定地砖、天花、柱身、柱脚、dirt 等材质分支，`dsp` 则把局部 displacement/纹理强度带到 shading 阶段。

柱子的建模值得单独拆解。`column` 用 box SDF、坐标折叠、smooth max/min 和周期性装饰 displacement 组合柱身、柱脚、柱顶和斜向石块。整个世界又用 `SC` 缩放，并通过 `fract(pos.xz + 128.5) - 0.5` 重复柱阵。对学习者来说，这说明建筑类 SDF 通常不是一个巨大距离函数，而是“可重复模块 + 局部构件 + 材质编号”的层级结构。

光照是这条的第二个重点。9 个点光源由 `getLightPos` 动态生成，并主动避开柱心；每个灯都有颜色闪烁、指数衰减、softshadow、高光和近镜头光斑贡献。窄空间的可信度主要来自这些灯光和 AO/bump 的叠加，而不是几何数量本身。

### 质量审计记录

审计结论：这篇应归入 restricted architectural SDF scene / material-id raymarch / multi-point-light interior。它不是单柱体 primitive 展示，而是建筑模块、材质通道、石材 bump、AO 和移动点光的完整室内场景。

教学手册中建议围绕 `map -> raycast -> render` 的数据流讲：`column` 用 box、smooth min/max、坐标折叠和周期 displacement 生成柱身/柱脚/柱顶；`map` 以 `SC` 缩放世界，重复地砖、拱顶、柱阵和 dirt，并返回 `vec3(distance, sid, dsp)`；`calcColor` 根据 `sid` 选材质，`roundcube` 做 biplanar 纹理/bump。9 个 `getLightPos` 点光会主动避开柱心，再进入衰减、softshadow、高光和雾化贡献。

质量边界：源码明确限制托管、展示、分发、商业/非商业项目、NFT 和 AI 训练。知识库只能保存链接、截图和文字分析；教学书可学习建筑 SDF 分层与光照组织，但不要复制代码或作为训练样本。
