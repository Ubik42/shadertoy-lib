# Path traced GI

```yaml
id: Wt3XRX
name: Path traced GI
author: loicvdb
source_url: https://www.shadertoy.com/view/Wt3XRX
local_folder: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI
thumbnail: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI/thumbnail.jpg
render_sample: artifacts/render-samples/Wt3XRX-Path_traced_GI.png
deep_status: reviewed_visual_and_code_path_traced_gi_reprojection
```

## 简介

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。

## 视觉理解

缩略图是一个偏抽象的蓝灰色 fractal 岩体/云状结构，边缘有强烈直接光，阴影里有柔和的蓝色间接光和雾化散射。它不像 Cornell box 那样展示明确的彩色墙面反弹，而更像用复杂 SDF/fractal 表面验证“只重投影 GI 后，直接光和体积雾仍保持清晰”的效果。

本地截图是黑屏，不能代表作者效果。结合代码看，它依赖 Buffer B hit position、Buffer A previous hit、Buffer C GI history、Buffer D 体积雾合成和多帧重投影；当前预览链路很可能没有正确积累这些历史状态。

## 代码理解与教学拆解

### 当前代码阅读

Common 定义相机、SDF fractal scene、法线估计、Henyey-Greenstein 相函数、直接光和雾参数。SDF 是一个 Mandelbox/折叠类 fractal：多次 clamp、sphere inversion、缩放和旋转后返回距离。`directLight` 用 SDF shadow march 估计面光源可见性，雾使用 `Density`、`Anisotropy` 和 `FogSteps` 控制。

Buffer B 负责主射线追踪，输出每个像素的命中位置；Buffer A 把上一帧 Buffer B 线性拷贝成 previous hit buffer。Buffer C 才是 GI 核心：如果命中物体，就对法线半球做 cosine-weighted sample，沿随机方向继续 trace，命中后累计发光项和 `directLight`，未命中则返回背景雾光。这个 pass 只计算间接光，不负责最终直射和雾。

`previousSample(hit)` 是此作品的关键。它把当前世界空间 hit point 用上一帧相机投回屏幕，在 3x3 邻域内查 previous hit buffer，找与当前 hit 距离最接近的历史样本；如果距离低于随视距和焦距缩放的阈值，就读取上一帧 GI history。随后 Buffer C 用当前新采样和历史 GI 做逐样本平均，并用 sample count 限制过度累积。

Buffer D 把 GI、直接光、发光项和体积散射合成：命中物体时用材质色乘以 `GI + directLight`，未命中处走背景；再沿视线分 `FogSteps` 采样体积雾，把 direct light 通过 Henyey-Greenstein 相函数累入画面。Image pass 最后做 DOF gather、bloom 和 ACESFilm tonemap。

### 教学拆解

### 1. 为什么只重投影 GI

如果把最终图像整张做 temporal accumulation，直接光边缘、雾、高光和相机运动都会变糊。这个 shader 只让 Buffer C 的间接光走历史累积，Buffer D 每帧重新合成直接光和体积雾。这样噪声最大的部分被平均，清晰结构仍保留。

### 2. Hit buffer 是重投影的锚点

Buffer B 写当前 hit position，Buffer A 保存上一帧 hit position。历史样本是否可用，不靠屏幕坐标是否相近，而靠“上一帧邻域里的世界命中点是否和当前 hit 是同一个表面”。这比纯屏幕空间混合可靠，尤其是相机在移动时。

### 3. `previousSample` 的接受条件

当前 hit 用上一帧相机投回屏幕后，源码在周围 3x3 点里找 previous hit 距离最小的样本。阈值随视距、焦距和分辨率变化：远处允许更大误差，近处更严格。通过这个筛选，历史 GI 才不会被错误贴到另一个表面上。

### 4. 间接光采样是低样本路径追踪

`sampleIndirectLight` 用 cosine-weighted hemisphere 采样方向，最多走设定 bounce 数。命中表面就加 emissive 和材质乘 direct light，并用 diffuse color 更新 throughput；没命中就返回 background。默认 `IndirectSamples=1`、`Bounces=1`，所以单帧很噪，必须依赖历史。

### 5. 体积雾与 GI 分开合成

Buffer D 沿视线分 `FogSteps=8` 累积体积散射。雾采样不进入 GI history，而是最终合成阶段根据当前相机和当前光照重新算。这让体积效果可以随相机变化保持响应，不被 GI history 拖慢。

### 6. 黑屏排查要分 pass

这个 shader 的最终 Image 黑屏可能来自 Buffer B 没 hit、Buffer C history 为空、Buffer D 没合成、或 Image 的 DOF/bloom 输入为空。正确复查应先看 Buffer B 的 hit position，再看 Buffer C 的 sample count/间接光，再看 Buffer D 的 composite。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。

学习要点：
- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。

练习方向：
- 第一阶段按 pass 调试。Buffer B 只显示当前 hit position/depth、normal 和主射线命中状态，确认 fractal SDF 主射线确实命中。
- 第二阶段建立历史 hit 缓存。Buffer A 只复制上一帧 hit buffer，再把当前 hit 投影回上一帧屏幕，画出 previous UV、屏幕速度和 3x3 邻域搜索范围。
- 第三阶段实现 `previousSample(hit)`。用世界距离筛选历史样本，分别显示 history accepted/rejected、sample count 和拒绝原因，防止旧 GI 贴错表面。
- 第四阶段只做 noisy GI。Buffer C 只采 1 次 cosine hemisphere indirect light，再比较 current-only GI、history averaged GI、不同 bounce 数和不同邻域半径。
- 第五阶段重新合成清晰项。Buffer D 每帧重新合成 direct light、emissive、GI 和 `FogSteps` 体积雾，验证只累积 noisy GI、不累积最终整张画面的取舍。
- 第六阶段做稳定性测试。移动相机、改变 SDF 形体、切换分辨率，观察重投影历史何时拖影、闪烁或断裂，并记录 settle 帧数。
- 第七阶段写教程边界。本地预览黑屏不能代表作者效果，后续应按 Buffer B/C/D/Image 分阶段截图验证；它是实时 GI 稳定性实验，不是离线路径追踪精度范例。

## 其他信息

### 可复用技巧

- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- `previousSample` 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。
- 低样本 path tracing 可以只稳定噪声项，把 direct lighting、fog、postprocess 留在当前帧。

### 局限

- 当前本地预览黑屏，文档只记录代码结构；后续应修复 preview 对反馈 buffer 的支持后重截。
- 单帧 GI 噪声高，必须依赖多帧积累。
- 未在源码中看到明确许可声明。
- 默认 bounce/sample 数很低，目标是实时稳定感，不是离线路径追踪精度。
- fractal SDF 场景适合展示复杂遮挡，但不代表通用 mesh 场景的重投影成本。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：预览受限、多 buffer path traced GI、体积雾、reprojection 和 history accumulation；需要明确黑屏不是普通媒体缺失，而是反馈/历史链路问题。
- Pass / 状态结构：Common 定义 fractal SDF scene、材质、直接光、相机和雾参数。Buffer B 输出当前 hit position/depth；Buffer A 只是把上一帧 Buffer B 线性拷贝成 previous hit buffer。Buffer C 是 GI 历史层，读取当前 hit、previous hit 和上一帧 GI，`previousSample` 用上一帧相机投回屏幕并在 3x3 邻域筛选历史，`sampleIndirectLight` 做 cosine hemisphere indirect samples。Buffer D 合成 GI、directLight、emissive 和 `FogSteps` 体积散射。Image 做 bloom 和 ACESFilm。
- 资源判断：没有模型、音频或外部媒体资源；唯一 texture 是噪声/抖动辅助。效果成败取决于 buffer feedback 顺序、历史重投影和足够帧数。
- 预览边界：黑屏应优先查 Buffer B hit、Buffer C history、Buffer D composite 是否逐层有值，而不是按单 Image shader 调试。
- 教学定位：放入“路径追踪 GI / 世界空间重投影 / GI-only temporal accumulation / 体积雾合成”章节；后续导出 Buffer B/C/D 和 Image 的分阶段截图，补“历史 buffer settle 帧数”测试。

### 质量审计记录

审计结论：这篇应作为 path traced GI architecture / hit reprojection 的高阶参考，而不是靠单张截图学习的视觉 shader。当前本地预览黑屏，问题更可能在多 buffer feedback、历史帧和合成链路，而不是媒体资源缺失。

教学手册中建议用 pass 图讲：Buffer B 输出当前 hit position；Buffer A 保存上一帧 hit；Buffer C 只计算 noisy indirect GI，并通过 `previousSample` 把当前 world hit 投回上一帧相机，在 3x3 邻域按世界距离筛选历史样本；Buffer D 每帧重新合成 direct light、emissive 和 `FogSteps` 体积雾；Image 再做 DOF、bloom 和 ACES。这个结构的关键是只稳定 GI，不把整张最终图做 temporal blur。

质量边界：源码未见明确许可证；本地截图不能代表作者效果。后续应按 Buffer B/C/D/Image 分阶段截图和 settle 帧数验证，再写更完整教程。默认 `IndirectSamples=1`、`Bounces=1`，它是实时稳定性实验，不是离线路径追踪精度范例。
