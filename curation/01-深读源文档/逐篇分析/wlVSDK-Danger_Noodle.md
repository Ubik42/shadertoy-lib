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

## 简介

一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。

## 视觉理解

截图是一条绿色蛇的近景，头部偏左，身体向右后方延伸。鳞片不是简单噪声贴图，而是沿头部和身体排列的凸起结构；眼睛有金色竖瞳和高光，嘴线、鼻孔、颈部灰色过渡也能看清。背景是低饱和深绿，主体被柔和光照托出来。

## 代码理解与教学拆解

### 当前代码阅读

这是 SDF 生物建模。`sdBody` 负责弯曲身体和颈部过渡，`sdHead` 通过拉伸球体、平滑并集/差集塑造头部体块，`sdTongue` 也作为距离场参与但截图里不突出。`GetDist` 把舌头、头、身体合并，`RayMarch` 做标准距离场步进，`GetNormalAndCurvature` 通过四点采样同时估算法线和曲率。

鳞片是重要部分。`Scales`/`ScaleTex` 在 UV 空间生成重叠鳞片图案，身体和头部根据不同区域把鳞片高度加入距离/材质。`GetMat`/`Material` 再根据最近部位区分舌头、头、身体、眼睛等材质，并用曲率、环境 cubemap 和颜色渐变完成湿润表皮。鼠标控制视角，音频通道主要用于增强全屏观看时的氛围。

### 教学拆解建议

- 可补“鳞片 UV -> 距离扰动 -> 材质 id”的图解。
- 前端源码重点跳转 `ScaleTex()`、`sdBody()`、`sdHead()`、`Material()`。
- 交互预览应提示鼠标视角和舌头动画，单帧截图不能覆盖完整行为。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。

学习要点：
- 蛇身由沿 z 弯曲的管状 SDF 建立，接近表面时把身体鳞片高度反馈到距离场。
- 蛇头由拉伸球体、smooth boolean、软裁剪、眼睛、鼻孔和嘴线组成，属于清晰的 SDF 生物分件建模。
- 身体鳞片用重复 cell 的局部 UV 生成，头部鳞片用角度空间和邻域随机点生成，两者不是普通贴图。
- `GetMat` 重新评估舌头、头、身体和眼睛距离，返回材质 id 与局部坐标，材质判断和几何判断保持一致。
- `GetNormalAndCurvature` 的曲率配合 cubemap 反射，能让鳞片和湿润表皮获得更自然的边缘高光。

练习方向：
- 第一阶段做头部基础体块。用拉伸球体、smooth boolean 和软裁剪组合头部大形，单独输出头顶、脸颊、下颚、嘴线和鼻孔的距离贡献，先确认 SDF 生物分件结构清晰。
- 第二阶段接入眼睛和嘴部。把眼球、眼眶、眼角高光、嘴缝作为独立距离子项和材质子项接入，输出材质 ID 图，检查几何最近项和材质判断是否一致。
- 第三阶段建立弯曲身体 `sdBody`。沿 z 方向用正弦偏移制造蜿蜒，用管状距离控制半径过渡，并单独观察头身连接处的法线连续、体积重叠和遮挡关系。
- 第四阶段实现身体鳞片。用重复 cell 的局部 UV 生成重叠鳞片高度，把高度轻量反馈到距离场，再显示鳞片高度图、扰动后距离和法线变化。
- 第五阶段实现头部鳞片。改用局部角度空间和邻域随机点生成不规则小鳞片，和身体规则鳞片并排比较，理解同一生物材质在不同部位需要不同坐标。
- 第六阶段统一材质判断。用 `GetMat` 重新评估舌头、头、身体和眼睛距离，返回材质 id、局部坐标、眼球信息和鳞片参数，保证材质选择和最近几何一致。
- 第七阶段加入湿润表皮。用 `GetNormalAndCurvature` 得到法线和曲率，叠加 cubemap 反射、半角高光、绿色渐变、暗部 AO 和局部高光，测试粗糙/湿润两组参数。
- 第八阶段练动态附属结构。单独实现 `sdTongue` 的伸缩、分叉和 early-out，对比舌头开启/关闭时的构图和成本；文档中说明 musicstream 不驱动形体，核心是 SDF 生物近景、程序鳞片和反射材质。

## 其他信息

### 可复用技巧

- 生物头部可由拉伸球体和平滑布尔组合建立基础体块。
- 鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。
- 曲率估计能帮助鳞片和头部边缘获得更自然的高光。
- 鼠标视角适合近景 SDF 生物展示，能突出建模连续性。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 该 shader 使用了明确的生物题材，后续分类应标记 reptile / creature close-up / SDF scales。
- 本地截图没有覆盖舌头和动态视角，完整效果仍需交互复看。

### 二次复查记录

这篇适合放在“生物 SDF / 程序鳞片材质”的章节。它比普通 smooth union 生物更有学习价值，因为几何体块、表面鳞片、材质区分和环境反射都写在一个相对清晰的 SDF renderer 里。

蛇身由 `sdBody()` 建立。它先用 `sin(p.z*.15-t)`、`sin(p.z*.1-t)` 弯曲身体，再用 `length(p.xy)-radius` 得到沿 z 延伸的管状体，并在接近表面时把 `ScaleTex()` 生成的鳞片高度加回距离。鳞片函数先在二维 UV 上做重复 cell，再比较相邻两片的形状，得到重叠鳞片的 id 与高度。

蛇头由 `sdHead()` 建立。主体是拉伸球体 `sdSph()`，再用 `smax()` 做顶部、脸颊、口线和鼻孔的软裁剪；眼睛作为单独的球形距离参与 `min()`。`GetHeadScales()` 则在头部局部角度空间做 3x3 邻域随机点采样，给头部加入不规则颗粒/鳞片扰动。

材质判断非常适合教学。`GetMat()` 重新评估 tongue/head/body 三个距离，按最近项返回材质 id；眼睛还会返回局部眼球坐标。`Material()` 再用 `GetNormalAndCurvature()` 同时获得法线和曲率，曲率用于边缘阴影和鳞片高光，反射向量采样 cubemap 形成湿润表皮。

舌头是一个独立小亮点：`sdTongue()` 根据时间做伸缩 early-out，沿 z 方向弯曲并用 `sabs()` 分叉，说明动态附属结构也可以作为 SDF 子对象接入主距离场。

### 质量审计记录

审计结论：这篇应归入 SDF creature close-up / procedural scales / reflective biological material。它不是贴图模型展示；蛇头、身体、眼睛、舌头和鳞片高度都由距离场、局部 UV 与材质判断组成，是生物 SDF 建模的高质量案例。

教学手册中建议按四层拆解：`sdBody` 先用随 z 变化的正弦弯曲建立身体管状体，并把 `ScaleTex` 鳞片高度加回距离；`sdHead` 用拉伸球体、软裁剪、鼻孔、嘴线、眼球和头部随机鳞片塑造头部；`GetMat` 重新评估舌头、头、身体距离，给材质 id 与局部坐标；`Material` 用曲率、半角高光和 cubemap 反射构造湿润鳞片。舌头 `sdTongue` 的 early-out、分叉和平滑绝对值也适合做动态附属结构示例。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。样张通道里出现 musicstream，但核心代码只读取环境 cubemap 用于反射，音乐更像观看伴随资源，不是驱动鳞片/形体的分析入口。
