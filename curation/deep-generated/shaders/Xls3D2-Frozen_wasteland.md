# Frozen wasteland

```yaml
id: Xls3D2
name: Frozen wasteland
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Xls3D2
local_folder: assets/love-top-1000/000365-Xls3D2-Frozen_wasteland
render_sample: artifacts/render-samples/Xls3D2-Frozen_wasteland.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是冷灰蓝色的雪原/山地峡谷。近处和远处都被雾气压低对比度，地形像被冰雪覆盖的荒原，整体没有明确建筑或角色，重点在寒冷、风雾和开阔空间。

## 代码理解

这是 Image pass 加 Sound pass 的场景。Image pass 中 `height`/`camHeight` 生成大尺度地形起伏，`vine` 实际上给场景添加长条状起伏/冰脊结构；`map` 把地形高度、两组 vine 和三维噪声组合成距离场。这里的地表不是 mesh，而是高度场/SDF 混合。

`march` 在前进时不仅找地表，还在每个步进位置调用 `fogmap` 累积漂移雾量，所以雾会在靠近物体、步长较小的区域更厚。命中后用 `normal`、`bump`、`shadow`、`Occ`、`Sky` 和远雾合成冷色光照。Sound pass 生成噪声、风声/脚步感的合成音频，使这个 shader 不是纯视觉条目。

## 重写简介

一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。

## 可复用技巧

- 地形 march 时顺带采样雾密度，可以让雾自然集中在细节区域。
- 高度场和 SDF 条带结构混合，能快速产生峡谷/冰脊类地貌。
- Sound pass 可为环境 shader 添加可学习的“氛围声音”维度。

## 局限

- 雾与雪不是物理散射模拟，主要是视觉经验公式。
- 地形材质较统一，缺少岩石、冰面、积雪层的明确分层。
- 代码基于其他模型改造，后续整理时需要把来源和改写部分分开标注。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、sound pass、体积雾/地形 raymarch 和寒冷环境样本价值；需要补音频输出和体积雾累积路径。
- Pass / 状态结构：Image 单 pass 使用一张噪声 texture。`height/camHeight` 构建行进路径附近的大尺度地形，`vine` 生成长条冰脊/峡谷结构，`map` 把高度场、vine 和 3D noise 合成距离场；`march` 在步进时同步调用 `fogmap` 累积 drift/fog，命中后用 `normal`、`bump`、`shadow`、`Occ`、`Sky` 和远雾做冷色光照。Sound pass 独立生成环境噪声/风声氛围。
- 资源判断：没有模型资源；唯一 texture 是噪声材质/扰动辅助。Sound pass 是内置程序音频，不需要外部音频流。
- 当前预览问题：静帧可信，但未覆盖镜头行进、雾密度随步进变化和音频氛围；需要至少几个时间点截帧。
- 后续排查动作：导出近景/远景/浓雾三帧和 sound WAV；知识库拆“terrain SDF + ridge structures”“march-time fog accumulation”“environment sound pass for landscape”三个条目。
