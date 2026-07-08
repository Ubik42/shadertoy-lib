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

## 视觉判断

截图是一个夸张的小地球：陆地、海洋、云层、极冠和大气蓝色辉光都很明显，背景有星场。它不是真实比例地球，而是把地形和云夸张成玩具星球。

## 代码理解

这是多 pass 行星。Buffer A 是主行星 implicit surface ray tracer，`scene`/`distanceEstimator` 把球面高度场当作隐式表面，材质区分水、雪、沙、森林等。`intersectScene` 负责 raymarch，`renderPlanet` 做直射光、云影、环境反射和大气混合。

Buffer B 在云壳上低分辨率 raymarch，云密度来自 Common 的 `cloudDensity`。Buffer C 合成主行星、云和 bloom 历史，Image pass 做 bloom 模糊。Common 还定义了类型别名、hash/noise、球相交和 fbm。

## 重写简介

一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。

## 可复用技巧

- 球面高度场可以作为行星 SDF 的距离估计基础。
- 云层可以低分辨率单独 pass 渲染，再与主球体合成。
- 小行星/玩具星球适合夸张特征，不必追求真实比例。

## 局限

- 行星特征是程序噪声，不对应真实地理。
- 多 pass 合成需要稳定 buffer；单帧早期可能云层不足。
- 适合归入“程序行星/球面高度场/云壳合成”。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、复杂程序行星和 multi-pass feedback；截图完整，但需要把地表、云层和历史合成拆开。
- Pass / 状态结构：Buffer A 是主行星 raymarch，读取 cubemap；Buffer B 是低分辨率云壳 raymarch，读取 Buffer A；Buffer C 合成地表、云、历史帧和 bloom 相关状态；Image pass 从 Buffer C 输出最终图像。Common 提供 hash/noise/fbm、球相交、云密度和大气颜色辅助函数。
- 核心算法：Buffer A 的 `scene()`/`distanceEstimator()` 把球面高度场当作隐式表面，材质区分岩石、森林、沙地、冰雪、浅水和深水，并在 `renderPlanet()` 中加入直射光、云影、大气 tint 与环境反射。Buffer B 的 `renderClouds()` 在云层壳上约 80 步积分，使用 `cloudDensity` 与方向导数做云体明暗。Buffer C 使用历史帧做时间稳定和合成。
- 资源判断：没有模型、视频、音乐、声音或 volume；外部资源主要是 cubemap 和 buffer 链路。地形、海水、云和星空都是程序生成。
- 当前预览状态：本地预览可作为完整视觉样本；但它仍是多 pass temporal 合成，首帧和稳定帧质量会不同。
- 知识库用途：适合作为“球面高度场行星 SDF”“低分辨率云壳合成”“玩具星球式夸张地貌”“小型行星大气/云影”的学习条目。

## 质量审计记录

审计日期：2026-07-08

主分类应进入“宇宙与科幻 / 行星_月球”，不是地形山脉。地形高度场是行星表面生成方式，但画面主体是完整小地球：球体轮廓、海陆、云层、大气辉光和星场共同构成 Earth-like tiny planet。

技术标签保留“高度场追踪”“SDF_Raymarching”“体积渲染/云壳积分”“Cubemap”“Bloom_Glow”“反馈 Buffer”“多 Pass 管线”“时间累积”。移除普通 path tracing 误判：`intersectScene` / `renderPlanet` 是球面高度场 raymarch 和材质着色，Buffer B 的 `renderClouds()` 是云壳积分，不是 Monte Carlo path tracer。

教学定位：这是程序行星章节的高价值样本。它把“球面高度场地表”和“低分辨率云壳”分到不同 pass，再用历史合成和 bloom 输出完整星球，可作为后续做 tiny planet、程序地球和云影合成的模板。
