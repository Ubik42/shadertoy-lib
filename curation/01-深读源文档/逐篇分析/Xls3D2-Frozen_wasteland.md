# Frozen wasteland

```yaml
id: Xls3D2
name: Frozen wasteland
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Xls3D2
local_folder: assets/love-top-1000/000365-Xls3D2-Frozen_wasteland
render_sample: artifacts/render-samples/Xls3D2-Frozen_wasteland.png
deep_status: reviewed_visual_and_code_frozen_wasteland_soundscape
```

## 简介

一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。

## 视觉理解

截图是冷灰蓝色的雪原/山地峡谷。近处和远处都被雾气压低对比度，地形像被冰雪覆盖的荒原，整体没有明确建筑或角色，重点在寒冷、风雾和开阔空间。

## 代码理解与教学拆解

### 当前代码阅读

这是 Image pass 加 Sound pass 的场景。Image pass 中 `height`/`camHeight` 生成大尺度地形起伏，`vine` 实际上给场景添加长条状起伏/冰脊结构；`map` 把地形高度、两组 vine 和三维噪声组合成距离场。这里的地表不是 mesh，而是高度场/SDF 混合。

`march` 在前进时不仅找地表，还在每个步进位置调用 `fogmap` 累积漂移雾量，所以雾会在靠近物体、步长较小的区域更厚。命中后用 `normal`、`bump`、`shadow`、`Occ`、`Sky` 和远雾合成冷色光照。Sound pass 生成噪声、风声/脚步感的合成音频，使这个 shader 不是纯视觉条目。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。

学习说明：

一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。

学习要点：
- `height/camHeight` 提供大尺度雪地地形，`vine` 叠出长条冰脊/峡谷结构，`map` 再把高度场、SDF 条带和 3D 噪声合成可 march 的荒原。
- `march` 在找地表的同时调用 `fogmap` 累积漂移雾量，因此雾与步进路径、地形细节和距离自然绑定。
- 命中后的 `normal`、`bump`、`shadow`、`Occ` 和冷色 `Sky` 共同压出冰雪荒地的低对比、低温感。
- Sound pass 是程序合成的环境声，不依赖外部 musicstream；它让这篇成为“视觉场景 + 氛围声音”的环境 shader 案例。
- 学习时应分开看地形结构、march-time fog、冷色光照和 soundscape，而不是只把它当一张雪地图。

练习方向：
- 第一阶段建立大尺度地形。用 `height/camHeight` 或自定义高度函数生成起伏雪地，镜头沿地表前进时保持合理高度。先输出高度图、相机高度、地表命中点和步数，确认行进路径稳定。
- 第二阶段加入冰脊/峡谷结构。用一到两组长条 SDF、噪声扭曲或 `vine` 式结构切进地形，观察平坦雪地如何长出可读的行进通道。调试时分别显示大地形、条带结构、细节噪声和最终 `map` 距离，避免结构互相覆盖后看不出来源。
- 第三阶段训练 march-time fog。在 raymarch 循环中同步累积 `fogmap`，并和“命中后按距离加雾”“屏幕空间简单雾”做对照。输出雾密度、累计 transmittance、地表颜色和最终混合图，学习为什么步进累积雾更能贴合峡谷和远景。
- 第四阶段做冷色光照。用冷灰蓝天空、低饱和 diffuse、soft shadow、AO、bump 和远雾压出荒原氛围，先不要添加太多岩石/冰面材质。重点是让低对比、寒冷、风雾和远景吞没感成立。
- 第五阶段补 Sound pass。用噪声包络合成风声、低频隆隆或雪地步进感，单独导出 waveform 和频谱，再把视觉镜头速度、雾强度和声音包络对齐。这个练习把它作为“环境 shader”，而不只是雪地图像。
- 第六阶段做时间截帧和边界记录。导出近景、远景、浓雾、低雾和声音开启/关闭几组状态，标明雾与雪不是物理散射模拟，地形材质也较统一。后续若扩展，可再加入冰层、裸岩、积雪层和更真实的风雪粒子。
- 增加地形/冰脊分层视图。原始 height、river/vine-like ridge、3D noise、最终 `map` 距离、命中点和 step count 分别输出。
- 做 march-time fog 日志。每条 ray 记录 sample 位置、fogmap 值、累计雾、命中距离和最终混合比例，解释雾为什么贴着地形细节。
- 建 cold lighting layer peel。base terrain color、bump、shadow、Occ、Sky、distance fog、final grade 分层开关，帮助学习寒冷低对比风格。
- 做 Sound pass 氛围面板。风声、noise、低频环境声的波形、频谱和视觉时间点并排，补上环境 shader 的声音维度。
- 前端展示建议：提供 terrain/ridge toggles、fog accumulation chart、cold-lighting layers、soundscape preview、time keyframes 和“环境场景非建筑”标签。

## 其他信息

### 可复用技巧

- 地形 march 时顺带采样雾密度，可以让雾自然集中在细节区域。
- 高度场和 SDF 条带结构混合，能快速产生峡谷/冰脊类地貌。
- Sound pass 可为环境 shader 添加可学习的“氛围声音”维度。

### 局限

- 雾与雪不是物理散射模拟，主要是视觉经验公式。
- 地形材质较统一，缺少岩石、冰面、积雪层的明确分层。
- 代码保留了作者改造说明，后续整理时需要把原始思路、当前实现和可复用结构分开标注。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、Sound pass、体积雾/地形 raymarch 和寒冷环境样本价值；需要补音频输出和体积雾累积路径。
- Pass / 状态结构：Image 单 pass 使用一张噪声 texture。`height/camHeight` 构建行进路径附近的大尺度地形，`vine` 生成长条冰脊/峡谷结构，`map` 把高度场、vine 和 3D noise 合成距离场；`march` 在步进时同步调用 `fogmap` 累积 drift/fog，命中后用 `normal`、`bump`、`shadow`、`Occ`、`Sky` 和远雾做冷色光照。Sound pass 独立生成环境噪声/风声氛围。
- 资源判断：没有模型资源；唯一 texture 是噪声材质/扰动辅助。Sound pass 是内置程序音频，不需要外部音频流。
- 预览边界：静帧可信，但未覆盖镜头行进、雾密度随步进变化和音频氛围；需要至少几个时间点截帧。
- 调试建议：导出近景/远景/浓雾三帧和 sound WAV；知识库拆“terrain SDF + ridge structures”“march-time fog accumulation”“environment Sound pass for landscape”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：画面是冷灰蓝雪原、冰脊峡谷和远雾，不是建筑/城市/室内场景；“没有明确建筑”是视觉排除描述，不能作为建筑分类证据。
- 分类结论：视觉主分类应是“自然与环境 / 地形 / 雪地_冰面”，学习主章节应是“地形、山谷、沙漠与自然场景”，辅助章节覆盖体积云雾和音频交互。
- 源码证据：`height`/`camHeight` 生成大尺度地形，`vine` 提供长条冰脊/峡谷结构，`map` 混合高度场、SDF 条带和三维噪声；`march` 在前进中调用 `fogmap` 累积雾量，命中后用 `normal`、`bump`、`shadow`、`Occ`、`Sky` 做冷色光照。
- 运行能力：Image pass 依赖噪声 texture，Sound pass 通过 `mainSound` 程序合成环境声音；没有模型、video、musicstream 或 mic 资源。
