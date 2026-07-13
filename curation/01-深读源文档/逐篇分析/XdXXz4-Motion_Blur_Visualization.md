# Motion Blur Visualization

```yaml
id: XdXXz4
name: Motion Blur Visualization
author: HLorenzi
source_url: https://www.shadertoy.com/view/XdXXz4
local_folder: assets/love-top-1000/000184-XdXXz4-Motion_Blur_Visualization
render_sample: artifacts/render-samples/XdXXz4-Motion_Blur_Visualization.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。

## 视觉理解

截图是白底上的六个红色圆盘，按列展示不同帧率下的无模糊与有模糊结果。锐利圆盘的位置跳变感强，模糊列则把运动路径积累成半透明拖影，用最小元素解释 motion blur 的感知差异。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。画面被 `iResolution.xy / vec2(6,1)` 切成六个横向 view，每个 view 对应 60、30、15 FPS 的 sharp / blur 对比。`scene` 只画一个按时间在 y 方向振荡的圆，`circle` 用 `smoothstep` 生成带 alpha 的红色圆盘。

`mainImage` 先把时间量化到当前 view 的模拟帧率，再画 sharp `mainCol`。Blur 版本在一个 1/15 秒窗口内最多采样 32 次历史 `scene`，不同 view 通过条件限制采样数，再归一化叠加。鼠标点击可隐藏某类列，方便对比。

### 教学拆解建议

- 标签建议：motion blur、时间积分、帧率量化、教学可视化、曝光窗口、2D scene sampling。
- 手册中应把 `scene(uv,t-dt)` 多次叠加解释成 shutter integration。
- 可补充说明该例没有遮挡顺序和深度问题，不能直接代表 3D velocity blur。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。

学习说明：

一个极简 motion blur 教学 shader。它把同一个运动圆盘分成六列，分别展示不同帧率下的离散采样和时间积分结果，用 32 次历史采样近似曝光时间内的模糊。

学习要点：
- 这篇把同一个红色圆盘拆成六列对比，说明教学 shader 可以用并排实验减少文字解释。
- 时间量化能模拟低帧率位置跳变，不需要真的降低 Shadertoy 渲染帧率。
- 运动模糊的本质是曝光窗口积分；多次调用 `scene(uv, t - dt)` 并归一化，是最直观的 shutter integration 演示。
- 代码第三组实际是 20 FPS，而非元描述里的 15 FPS；教学文档应以源码中的 `60/(floor(view/2)+1)` 为准。
- 它没有 velocity buffer、深度遮挡和相机运动，因此适合作概念图，不适合作实时 3D motion blur 工程模板。

练习方向：
- 做一个只包含移动圆盘的 `scene(uv,time)`，再把屏幕分成 sharp 和 blur 两列，保持场景元素足够简单；教学图不需要复杂场景。
- 对 sharp 列量化时间，对 blur 列在固定曝光窗口内采样 8、16、32 次历史场景，比较拖影平滑度和采样成本。
- 把模拟帧率改成 60、30、20、15 四档，观察帧率跳变、曝光窗口长度和物体速度对读感的区别；源码第三组实际是 20 FPS，要按代码标注。
- 显示每个历史采样点的位置或 alpha，帮助理解 motion blur 是曝光时间内多次积分，不是简单拉伸贴图。
- 增加一个鼠标开关隐藏某些列，用于课堂或前端里做 A/B 对比；同时标注源码第三组是 20 FPS，不要沿用错误元描述。
- 做速度扫描：同一曝光窗口下低速、中速、高速圆盘的拖影长度不同，说明 blur 取决于速度和 shutter，不只取决于帧率。
- 最后补一张“教学版 vs 工程版”说明：本例是多次重画场景的 shutter integration，不包含 velocity buffer、深度遮挡、透明排序或相机运动。
- 文档中归为 temporal sampling visualization，不要把它当作实时 3D motion blur 工程模板。
- 第九阶段加入 shutter 参数。用 180 度、90 度、360 度快门概念改变曝光窗口长度，说明同一帧率下也能有不同模糊量。
- 第十阶段做遮挡反例。让两个圆盘交叉运动，比较简单历史重画和真实带深度遮挡的 motion blur 差异，明确本例没有处理可见性变化。
- 第十一阶段做前端教学控件。把帧率、采样数、速度、shutter 做成滑条，保留六列对照布局，适合作为 motion blur 概念交互页。

## 其他信息

### 可复用技巧

- 教学 shader 可以把多个条件并排画在同一屏，减少文字解释。
- 时间量化能模拟低帧率抖动，不需要真的降低渲染帧率。
- 运动模糊的本质是曝光窗口积分；用多次 `scene(uv, t - dt)` 叠加最直观。
- 鼠标隐藏对比列是很轻量的交互检查方式。

### 局限

- 这里只处理 2D 形状的时间采样，不涉及深度、遮挡或 velocity buffer。
- 32 次采样是教学近似，真实实时渲染通常会用更便宜的屏幕空间速度模糊。
- Shadertoy 必须接近 60 FPS，低性能环境会影响原描述中的帧率比较。

### 二次复查记录

这条应放进“时间采样与运动模糊可视化”章节。画面被切成 6 列，`view=floor(fragCoord.x/resol.x)` 决定列索引；`floor(view/2)+1` 对应 60、30、20 这几档模拟帧率，偶数列显示锐利采样，奇数列显示曝光窗口内的时间积分。

`scene` 只有一个上下振荡红圆，故意去掉所有复杂因素。锐利版本把 `iTime+3` 量化到当前模拟帧率，展示低帧率下物体位置跳变；模糊版本在 `1/15` 秒窗口内最多回看 32 个历史时间点，并按列限制采样数量，最后用与帧率相关的分母归一化。

教学时应强调它讲的是概念而非工程实现。真实游戏常用 velocity buffer、reprojection 或 shutter interval 近似，而这条用多次重画场景的方式直观显示“motion blur = 曝光时间内的图像积分”。鼠标点击隐藏同类列，是用于课堂对比的小交互。

### 质量审计记录

审计结论：这篇应归入 temporal sampling visualization / shutter integration demo / 2D motion blur teaching aid。它用极简圆盘解释时间积分，不是工程上的 velocity-buffer motion blur。

教学手册中建议按六列对比讲：`view=floor(fragCoord.x/resol.x)` 把屏幕拆为三组 sharp/blur；源码中的模拟帧率实际是 `60/(floor(view/2)+1)`，也就是 60、30、20 FPS，而 blur 的曝光回看窗口固定为 `1/15` 秒并最多 32 次重画 `scene(uv,t-dt)`。锐利列只显示时间量化后的圆盘位置，模糊列则把曝光窗口内的历史圆盘叠加成拖影。

质量边界：源码未见明确许可证。元描述提到 60/30/15 FPS，但当前代码第三组计算为 20 FPS；教学文档应以代码为准并注明这个差异。该例没有深度、遮挡、透明排序、相机运动或速度缓冲，只适合作为“motion blur 是时间积分”的概念演示。
