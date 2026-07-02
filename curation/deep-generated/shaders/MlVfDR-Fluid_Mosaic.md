# Fluid Mosaic

```yaml
id: MlVfDR
name: Fluid Mosaic
author: wyatt
source_url: https://www.shadertoy.com/view/MlVfDR
local_folder: assets/love-top-1000/000232-MlVfDR-Fluid_Mosaic
render_sample: artifacts/render-samples/MlVfDR-Fluid_Mosaic.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅蓝灰背景上的两组彩虹流线，边缘有深色扩散晕和细小马赛克/粒子纹。流体不是连续烟雾，而像许多带颜色身份的 Voronoi 粒子被速度场拖动后形成的彩带。

## 代码理解

它把流体和粒子追踪拆开。Buffer A 和 Buffer D 都来自作者常用的 fluid algorithm：读取前一帧速度/压力，沿速度反向采样，通过四邻域 `X` 更新速度和压力，并加入若干固定喷口以及鼠标线段扰动。Buffer C 只记录当前和上一帧鼠标位置，供流体和粒子使用。

Buffer B 是关键的 Voronoi particle tracking。每个像素存一个粒子位置和颜色参数，先沿流体速度回溯，再检查四邻域中哪个粒子离当前像素更近。`swap` 使用带随机性的 mix，让粒子有概率“繁殖”到更合适的位置，注释里也说明可以改成非 self-healing 版本。最后粒子位置再按流体速度前进，并在固定喷口或鼠标处赋予不同颜色。Image pass 读取粒子 buffer，用相邻粒子距离差制造边缘/马赛克明暗，再用音频纹理调制彩色正弦调色。

## 重写简介

一个流体驱动的自修复 Voronoi 粒子 shader。双流体 buffer 维护速度场，粒子 buffer 通过邻域竞争和概率复制保持 Voronoi 分区连续，再由喷口、鼠标和音频调色生成彩虹色流线马赛克。

## 可复用技巧

- 流体速度场和粒子身份场分离，可以同时获得平滑运动和清晰 mosaic 边界。
- 让粒子在邻域中按距离竞争，并允许概率复制，可以自动修补空洞。
- 鼠标轨迹可以作为速度扰动，也可以直接生成新粒子。
- 用粒子邻域距离差做暗边，能把抽象流体转成有结构的彩色带。

## 局限

- 源码中未看到明确许可声明。
- 依赖历史 buffer，静帧只代表某一时刻的流线结构。
- 更适合归入 fluid particles / Voronoi advection / self-healing mosaic，而不是普通流体彩带。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 missing musicstream、四 buffer feedback、流体/粒子混合结构、Voronoi mosaic 和音频调色；需要记录 buffer 依赖顺序与音乐影响范围。
- Pass / 状态结构：Buffer C 只保存当前/上一帧鼠标坐标。Buffer A 和 Buffer D 是同一套 fluid step，读取速度/压力 feedback，`X` 对四邻域做压力/速度更新，加入固定喷口和鼠标线段扰动。Buffer B 是 Voronoi particle tracking：先沿速度场回溯，从四邻域用 `swap` 竞争/概率复制更近粒子，再用喷口和鼠标写颜色身份，最后按速度推进粒子。Image 读取 Buffer A/B，用邻域粒子距离差生成 mosaic 暗边，并采样 musicstream ch2 调制颜色相位。
- 资源判断：没有模型资源；外部 musicstream 真实参与最终颜色，但不决定流体速度场和粒子拓扑。缺音频时仍能复核 feedback/particle 结构，只是彩色相位不准确。
- 当前预览问题：静帧无法说明自修复 Voronoi 粒子如何随时间填洞，也无法覆盖鼠标扰动；需要序列或中间 buffer 截图。
- 后续排查动作：导出 Buffer A velocity/pressure、Buffer B particle identity、Image 三阶段；知识库拆“fluid velocity field + identity field 分离”“self-healing Voronoi tracking”“audio color-phase render”三个条目。
