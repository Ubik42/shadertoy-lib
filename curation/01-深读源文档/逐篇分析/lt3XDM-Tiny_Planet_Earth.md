# Tiny Planet: Earth

```yaml
id: lt3XDM
name: "Tiny Planet: Earth"
author: morgan3d
source_url: https://www.shadertoy.com/view/lt3XDM
local_folder: assets/love-top-1000/000422-lt3XDM-Tiny_Planet_Earth
render_sample: artifacts/render-samples/lt3XDM-Tiny_Planet_Earth.png
deep_status: reviewed_visual_and_code_tiny_planet_earth
```

## 简介

一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。

## 视觉理解

截图是一个夸张的小地球：陆地、海洋、云层、极冠和大气蓝色辉光都很明显，背景有星场。它不是真实比例地球，而是把地形和云夸张成玩具星球。

## 代码理解与教学拆解

### 当前代码阅读

这是多 pass 行星。Buffer A 是主行星 implicit surface ray tracer，`scene`/`distanceEstimator` 把球面高度场当作隐式表面，材质区分水、雪、沙、森林等。`intersectScene` 负责 raymarch，`renderPlanet` 做直射光、云影、环境反射和大气混合。

Buffer B 在云壳上低分辨率 raymarch，云密度来自 Common 的 `cloudDensity`。Buffer C 合成主行星、云和 bloom 历史，Image pass 做 bloom 模糊。Common 还定义了类型别名、hash/noise、球相交和 fbm。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。

学习要点：
- 程序行星的地表可以看成“球面基础半径 + fbm 高度扰动”；距离估计负责求交，材质规则负责把高度解释成海洋、陆地、雪和森林。
- Tiny planet 不追求真实比例，海陆边界、山脉、极冠和大气辉光都可以夸张，目标是让读者一眼读成 Earth-like 星球。
- 云层和地表最好拆 pass：低分辨率云壳独立积分，再把云影、透明度和地表颜色合成，比在主 pass 里混写更清楚。
- 大气边缘、星场、云影和 bloom 是完整行星读感的重要部分；只有球面高度场会显得像彩色石球。
- 多 pass temporal 合成意味着首帧和稳定帧可能不同，前端预览和学习说明都应标注 buffer 稳定需求。

练习方向：
- 第一阶段写球体基础。先做解析球体求交和基础行星着色，只区分海洋、陆地、冰雪三类材质，确认轮廓、昼夜光照、terminator 方向和背光边缘正确。没有清晰球体基础，后续高度场和云层都会变成混乱贴花。
- 第二阶段生成球面地理。把二维或三维 fbm 映射到球面坐标上生成大陆高度，调试海平面阈值、浅水带、山脉强度、森林阈值和极区雪线。每个阈值都输出材质 id 图，确认程序地理虽然夸张但语义稳定。
- 第三阶段加入高度扰动求交。在主 pass 中把球面高度场当作隐式表面 march，比较“直接球面贴图”和“带高度扰动求交”的边缘、地平线和山脉剪影差异。tiny planet 可以夸张地形，但距离估计仍要稳定。
- 第四阶段拆地表材质。分别输出海洋、浅水、陆地、山脉、雪线、森林和夜侧暗部，把高度、纬度、噪声和光照各自对材质的影响写清楚。程序行星学习重点是规则如何把高度解释成地理语义。
- 第五阶段单独实现云壳 pass。用较低分辨率积分云密度，再把云透明度、云影和运动合成到主行星上。对比无云、仅云层、云影叠地表三版，观察云层对星球尺度和真实感的贡献。
- 第六阶段加入大气与背景。给星球边缘加大气 tint、Fresnel 式辉光、星场背景和轻微 bloom，比较有无大气时“行星感”的差异。大气边缘和星场负责把彩色球体读成宇宙中的星球。
- 第七阶段处理多 pass 稳定。记录首帧、稳定帧、低分辨率云壳、历史合成、bloom 和交互旋转时的视觉差异。前端预览需要知道它不是单 pass 一帧即最终质量。
- 第八阶段做风格变体。基于同一结构尝试 toy Earth、火星、冰冻星球、海洋星球和幻想小行星，记录哪些参数控制海陆比例、云量、大气颜色和星球尺度感。

### 学习拆解与前端展示补充

- 这篇应作为程序行星的多 pass 标准案例。前端要把地表高度场、云壳、大气、星场、bloom 和历史合成分开显示，否则用户会把完整小地球误看成单个球面贴图。
- 地表学习应从材质 id 图开始：海洋、浅水、陆地、森林、山脉、雪线、夜侧和云影分别显示。这样能说明程序地理不是随机调色，而是高度、纬度、噪声、光照和阈值共同解释出的语义。
- 云层必须独立成 pass 讲：低分辨率云壳积分、云透明度、云影和与地表的合成顺序都要展示。前端应给“无云/仅云/云影叠地表/稳定帧”四个对照。
- 多 pass temporal 需要标注首帧和稳定帧差异。学习页可以显示 Buffer A/B/C/Image 的小缩略图和依赖箭头，让用户理解预览质量为什么会随时间稳定。
- 前端展示建议：做成“Tiny Planet 行星实验台”，包含 pass 管线图、地表材质 id、球面高度场、云壳积分、大气边缘、星场/bloom、首帧/稳定帧对比和 Earth/Mars/Ice/Ocean 风格 preset。

## 其他信息

### 可复用技巧

- 球面高度场可以作为行星 SDF 的距离估计基础。
- 云层可以低分辨率单独 pass 渲染，再与主球体合成。
- 小行星/玩具星球适合夸张特征，不必追求真实比例。

### 局限

- 行星特征是程序噪声，不对应真实地理。
- 多 pass 合成需要稳定 buffer；单帧早期可能云层不足。
- 适合归入“程序行星/球面高度场/云壳合成”。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂程序行星和 多 pass 反馈；截图完整，但需要把地表、云层和历史合成拆开。
- Pass / 状态结构：Buffer A 是主行星 raymarch，读取 cubemap；Buffer B 是低分辨率云壳 raymarch，读取 Buffer A；Buffer C 合成地表、云、历史帧和 bloom 相关状态；Image pass 从 Buffer C 输出最终图像。Common 提供 hash/noise/fbm、球相交、云密度和大气颜色辅助函数。
- 核心算法：Buffer A 的 `scene()`/`distanceEstimator()` 把球面高度场当作隐式表面，材质区分岩石、森林、沙地、冰雪、浅水和深水，并在 `renderPlanet()` 中加入直射光、云影、大气 tint 与环境反射。Buffer B 的 `renderClouds()` 在云层壳上约 80 步积分，使用 `cloudDensity` 与方向导数做云体明暗。Buffer C 使用历史帧做时间稳定和合成。
- 资源判断：没有模型、视频、音乐、声音或 volume；外部资源主要是 cubemap 和 buffer 链路。地形、海水、云和星空都是程序生成。
- 当前预览状态：本地预览可作为完整视觉样本；但它仍是多 pass temporal 合成，首帧和稳定帧质量会不同。
- 知识库用途：适合作为“球面高度场行星 SDF”“低分辨率云壳合成”“玩具星球式夸张地貌”“小型行星大气/云影”的学习条目。

### 质量审计记录

审计日期：2026-07-08

主分类应进入“宇宙与科幻 / 行星_月球”，不是地形山脉。地形高度场是行星表面生成方式，但画面主体是完整小地球：球体轮廓、海陆、云层、大气辉光和星场共同构成 Earth-like tiny planet。

技术标签保留“高度场追踪”“SDF_Raymarching”“体积渲染/云壳积分”“Cubemap”“Bloom_Glow”“反馈 Buffer”“多 Pass 管线”“时间累积”。移除普通 path tracing 误判：`intersectScene` / `renderPlanet` 是球面高度场 raymarch 和材质着色，Buffer B 的 `renderClouds()` 是云壳积分，不是 Monte Carlo path tracer。

教学定位：这是程序行星章节的高价值样本。它把“球面高度场地表”和“低分辨率云壳”分到不同 pass，再用历史合成和 bloom 输出完整星球，可作为后续做 tiny planet、程序地球和云影合成的模板。
