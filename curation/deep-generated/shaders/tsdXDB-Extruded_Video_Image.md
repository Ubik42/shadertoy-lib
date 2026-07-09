# Extruded Video Image

```yaml
id: tsdXDB
name: Extruded Video Image
author: Shane
source_url: https://www.shadertoy.com/view/tsdXDB
local_folder: assets/love-top-1000/000159-tsdXDB-Extruded_Video_Image
render_sample: artifacts/render-samples/tsdXDB-Extruded_Video_Image.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

历史本地截图几乎全黑，未能得到原本应有的 extruded video/image 画面。源码明确依赖 `iChannel0` 视频/图像输入；当前索引层已识别 video 输入，旧截图更像是输入资源缺失或视频帧不可用时的输出。

## 代码理解

单 Image pass，但逻辑并不简单。注释说明它受 flockaroo 的 voxel video 启发，用 raymarched extrusion 做单 pass 版视频图像浮雕。源码默认开启 `SUBDIVIDE`、`SPARKLES` 和 `GRAYSCALE`，目标是把视频亮度变成立体方块高度。

`getTex(p)` 从 `iChannel0` 采样视频纹理，并做宽高适配和颜色平方；`hm(p)` 把采样色转成灰度高度。`blocks(q3)` 是核心建模函数：屏幕平面按 1/16 尺度分块，每个格子的高度来自对应视频像素。高度先量化到 15 级左右，再通过 IQ 风格 box SDF 和 `opExtrusion` 生成从地板向上的方形柱。

如果开启 `SUBDIVIDE`，函数还会采样当前大格四个角的高度。当高度差超过阈值时，把大格拆成四个小块，各自用对应高度挤出。这样平坦区域保持大像素块，高对比边缘自动细分，减少视频轮廓过糊。

`map(p)` 把地面和 blocks 合并，并记录 `gID`/`objID`。`trace` 用最多 64 步 raymarch，步长乘 0.7 稳定前进。命中后计算法线、软阴影、AO、灯光和相机光；物体颜色来自视频采样或灰度，高度块上还可用 hash 加闪烁 sparkles。

## 重写简介

一个把视频亮度转成 3D 挤出像素柱的 raymarch shader。它按网格采样输入视频，将亮度量化为高度，并在高对比区域自动细分小块，再用法线、阴影、AO 和 sparkle 做浮雕式视频画面。

## 可复用技巧

- 视频/图像的灰度可直接作为高度场或柱体 extrusion 数据。
- 大格按局部高度差自适应细分，能在成本固定时增强边缘细节。
- 对 box extrusion 使用 SDF raymarch，可把 2D 像素图变成立体建筑/浮雕。
- 用原图颜色回填物体表面，能保留视频内容识别度。

## 局限

- 历史本地自动预览未拿到有效视频输入，当前记录以源码阅读为主；需要重跑 video frame 上传路径。
- 单 pass raymarch 大量柱体，复杂输入下性能压力较高。
- 高度来自亮度，暗色但重要的图像区域会被压低。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 local preview issue 和 video 输入；静态 capability 为 `complete`。
- Pass / 输入：单 Image pass；`iChannel0` 是 `.webm` video。没有 texture 辅助、sound、volume 或 mesh/model 资源。
- 源码确认：`getTex()` 从 video 采样并做画面适配，`hm()` 转灰度高度；`blocks()` 以 1/16 网格生成 box extrusion，`SUBDIVIDE` 分支检查四角高度差并拆成四个小块；`map()` 合并地面和柱体，`trace()` 64 步 raymarch；表面再用 soft shadow、AO、sparkles 和灰度/原色模式着色。
- 当前预览判断：黑屏优先检查 video frame；如果 frame 有效但仍黑，下一步看相机和 `fract(p/2.-.5)` 的采样范围是否在本地视频纹理尺寸下取到黑边。
- 后续动作：视频输入稳定后补一张有效输出图；知识库可拆“video brightness extrusion”“adaptive block subdivision”“single-pass raymarched image relief”。

## 质量审计记录

审计结论：这是一个视频亮度挤出成 3D 浮雕的单 pass raymarch 案例，源码没有明确统一许可证。当前本地黑屏主要是 video input/帧上传问题，不代表算法失效。

教学拆解应按数据转换讲：`getTex` 获取视频帧并适配画幅，`hm` 把颜色转灰度高度，`blocks` 把 1/16 网格的像素亮度量化成 box extrusion；`SUBDIVIDE` 根据四角高度差自适应拆成小块，提高图像边缘细节。`map/trace` 再把这些柱体作为 SDF 浮雕渲染，并用视频原色或灰度回填材质。

质量边界：暗色重要内容会被压低，复杂视频性能压力高；预览必须先确认 video frame 非黑。手册中应把它归入 texture/media-driven geometry，而不是普通高度场地形。
