# Spout

```yaml
id: lsXGzH
name: Spout
author: P_Malin
source_url: https://www.shadertoy.com/view/lsXGzH
local_folder: assets/love-top-1000/000305-lsXGzH-Spout
render_sample: artifacts/render-samples/lsXGzH-Spout.png
deep_status: reviewed_visual_and_code_transparent_sdf_spout_refraction_quality
```

## 视觉判断

截图是一个砖墙里的管口喷出透明水柱，水流弯曲落入地面水槽，管口和地面有明显反射/折射，水体里能看到扭曲的墙砖纹理。画面重点是 raymarch 透明材质，而不是粒子喷泉。

## 代码理解

单 Image pass。`GetDistanceScene` 建立墙、地面/沟槽、管口和水体距离场。水柱部分使用简单运动学：根据 `x / velocity` 得到时间 `t`，用 `s = 0.5*a*t*t` 把水柱 y 方向下落，形成从管口抛出的弧线；水的 SDF 是被这个轨迹变形后的圆柱/管状体，并叠加噪声产生表面波纹。

`Raymarch` 支持透明物体的正反方向步进。`GetReflection` 发出反射 ray，`GetTransmission` 对透明材质做折射 ray，并在 `DOUBLE_SIDED_TRANSPARENCY` 下追到水体背面再折出，同时按传播距离做吸收。`GetSceneColourPrimary` 把命中点的材质、反射、透射、Fresnel、Blinn-Phong、阴影、AO 和雾合成。

## 重写简介

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

## 可复用技巧

- 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。
- 透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。
- Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。
- `GetSceneColourPrimary/Secondary` 分层很适合递归反射/折射结构。

## 局限

- 水柱不是流体模拟，形状主要来自抛物线轨迹和噪声扰动。
- 透明折射成本较高，低质量宏会明显影响结果。
- 砖墙和水槽是专用 SDF 场景，不是通用材质库。

## 二次复查记录

这篇适合放在“透明 SDF 水体/折射物体”的章节。它很容易被误看成喷泉粒子效果，但源码完全不是粒子系统，而是把水柱作为一个会沿抛物线变形的距离场来 raymarch。这样做的优势是水体天然有连续表面，可以用法线、Fresnel、反射和双面折射来塑造透明材质。

`GetDistanceScene()` 中的水柱先把世界点移到管口局部坐标 `vWaterDomain`，再用 `t=max(x/velocity,0)` 得到沿水流方向的飞行时间，`s=0.5*a*t*t` 把 y 方向下落量扣掉。扣掉抛物线后，水流又变回局部圆柱距离 `length(vWaterDomain.yz)-kPipeRadius`。随后根据速度、沟槽位置和噪声坐标加入表面扰动，并把落地后的 trench water 与喷流合并。

透明渲染是第二个重点。主 ray 用 `Raymarch(..., kTransparency)` 找到透明水面；`GetTransmission()` 先折射进入水体，在 `DOUBLE_SIDED_TRANSPARENCY` 下继续用 `kInverseTransparency` 找到背面，再从背面折射出去采样场景颜色。传播距离还用于吸收，让水柱内部有轻微染色/衰减。`GetReflection()` 走反射 ray，最终用 Schlick/Fresnel 在反射、透射和局部高光之间混合。

手册中可把它和 `Buoy`、`RiverScape` 区分：`Buoy` 讲水面与物体交互，`RiverScape` 讲 path traced 水面 BSDF，`Spout` 讲透明 SDF 体的进出界面追踪。复用时最该保留的是“先用运动学路径改写局部坐标，再在局部坐标里造水体 SDF”的思路；如果要真实喷泉，则还需要粒子、断裂水滴或流体模拟。

## 学习地图定位

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：水体与海面、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

学习要点：
- 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。
- 透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。
- Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。
- GetSceneColourPrimary/Secondary 分层很适合递归反射/折射结构。

练习方向：
- 先把管口局部坐标和抛物线水流轨迹画成 debug 线，验证 `t=x/velocity` 与 `s=0.5*a*t*t`；运动学路径正确后再做透明材质。轨迹错了，折射再好也会像硬管而不是喷流。
- 在扣掉抛物线位移后的局部空间里构造圆柱 SDF，先显示圆柱距离和法线，再逐步加入噪声扰动、落地沟槽水面和管口连接。这个局部空间转换是把简单圆柱弯成水柱的关键。
- 分别实现 `GetReflection` 与 `GetTransmission`，比较只反射、只折射、反射+折射的水柱；透明水体的可读性来自两者与 Fresnel 的混合。只折射会薄，只反射会像金属/玻璃皮。
- 打开 `DOUBLE_SIDED_TRANSPARENCY`，检查进入水体、内部传播、背面出射和吸收距离；输出内部路径长度，观察厚水体如何变色。双面追踪是这篇区别普通透明表面近似的核心。
- 调 Schlick Fresnel、吸收色、折射率和表面法线扰动，记录水柱从玻璃管、清水、蓝绿厚水到脏水的变化。把这些参数写成表，便于以后复用到液态玻璃或宝石。
- 修改速度、重力、管口半径和吸收色，做细水流、粗水柱、弯曲喷流三个变体；每个变体都保存轨迹 debug 和最终透明效果。几何轨迹和材质吸收要一起看。
- 把砖墙、管口、地面水槽和水体分层显示，说明场景 SDF 与水材质互相配合，不是一个孤立通用水材质函数。水柱要靠周围环境提供反射/折射参照物。
- 标清它是运动学轨迹 + 透明 SDF 近似，不是流体模拟；没有粒子飞溅、体积流体求解或真实表面张力。学习重点是路径变形后的透明材质追踪。

## 学习拆解与前端展示补充

- 这篇应作为透明 SDF 水体的核心案例。前端要明确展示它不是粒子喷泉，而是把点先变换到管口局部坐标，再用运动学抛物线把圆柱 SDF 弯成水柱。
- 学习拆解建议先显示轨迹，再显示材质：`t=x/velocity`、`s=0.5*a*t*t`、扣掉下落后的局部圆柱距离、噪声扰动、沟槽水面合并。只有先看懂路径变形，后面的折射才有几何基础。
- 透明追踪需要做成可视化流程：主 ray 命中前表面、折射进入水体、内部传播、命中背面、折射离开、采样环境、按距离吸收、与反射/Fresnel 混合。这个流程比最终水柱截图更有学习价值。
- 材质参数可以组织成“玻璃/清水/厚蓝水/脏水”预设，分别调折射率、吸收色、Fresnel 强度、法线扰动和水柱半径。前端同时显示内部路径长度和透射颜色，帮助用户理解厚度吸收。
- 前端展示建议：做成“透明水柱 raymarch 实验台”，包含轨迹 debug、SDF 分层、前后表面折射路径、反射/透射/Fresnel/吸收开关、环境参照层和管口/墙面/水槽分层显示。

## 质量审计记录

这篇应放在“透明 SDF / 折射水体”章节。它不是粒子喷泉，也不是流体求解；水柱是被抛物线运动学变形后的连续 SDF 管状体，因此可以用法线、Fresnel、反射、折射和吸收做透明材质。

`GetDistanceScene()` 同时构建砖墙、地面、水槽、管口和水体。水柱先进入管口局部坐标，再用 `t=max(x/velocity,0)` 与 `s=0.5*a*t*t` 表示下落，扣掉抛物线位移后回到圆柱距离 `length(yz)-radius`。水面扰动来自噪声，落地沟槽水面与喷流通过距离场合并。

透明追踪是核心。`Raymarch()` 支持透明缩放参数；`GetTransmission()` 先折射进水体，在 `DOUBLE_SIDED_TRANSPARENCY` 下继续追到背面，再从背面折射出去采样场景颜色，同时用内部传播距离做吸收。`GetReflection()` 与 Schlick/Fresnel 再把反射、透射和高光混合。

源码未发现标准许可声明。教材可以复用“路径变形后的透明 SDF + 双面折射追踪”方法，直接代码复用需谨慎。
