# Danger Noodle

```yaml
id: wlVSDK
name: Danger Noodle
author: BigWIngs
source_url: https://www.shadertoy.com/view/wlVSDK
local_folder: assets/love-top-1000/000233-wlVSDK-Danger_Noodle
render_sample: artifacts/render-samples/wlVSDK-Danger_Noodle.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条绿色蛇的近景，头部偏左，身体向右后方延伸。鳞片不是简单噪声贴图，而是沿头部和身体排列的凸起结构；眼睛有金色竖瞳和高光，嘴线、鼻孔、颈部灰色过渡也能看清。背景是低饱和深绿，主体被柔和光照托出来。

## 代码理解

这是 SDF 生物建模。`sdBody` 负责弯曲身体和颈部过渡，`sdHead` 通过拉伸球体、平滑并集/差集塑造头部体块，`sdTongue` 也作为距离场参与但截图里不突出。`GetDist` 把舌头、头、身体合并，`RayMarch` 做标准距离场步进，`GetNormalAndCurvature` 通过四点采样同时估算法线和曲率。

鳞片是重要部分。`Scales`/`ScaleTex` 在 UV 空间生成重叠鳞片图案，身体和头部根据不同区域把鳞片高度加入距离/材质。`GetMat`/`Material` 再根据最近部位区分舌头、头、身体、眼睛等材质，并用曲率、环境 cubemap 和颜色渐变完成湿润表皮。鼠标控制视角，音频通道主要用于增强全屏观看时的氛围。

## 重写简介

一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。

## 可复用技巧

- 生物头部可由拉伸球体和平滑布尔组合建立基础体块。
- 鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。
- 曲率估计能帮助鳞片和头部边缘获得更自然的高光。
- 鼠标视角适合近景 SDF 生物展示，能突出建模连续性。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 该 shader 使用了明确的生物题材，后续分类应标记 reptile / creature close-up / SDF scales。
- 本地截图没有覆盖舌头和动态视角，完整效果仍需交互复看。
