# STELLAR CLOUDS

```yaml
id: DtdSz7
name: STELLAR CLOUDS
author: alro
source_url: https://www.shadertoy.com/view/DtdSz7
local_folder: assets/love-top-1000/000336-DtdSz7-STELLAR_CLOUDS
render_sample: artifacts/render-samples/DtdSz7-STELLAR_CLOUDS.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是白屏，说明当前预览链路没有正确复现最终画面，可能与多 buffer 分帧渲染、蓝噪声纹理加载或曝光累积有关。源码描述和 pass 结构指向的是体积星云/恒星云：一个在盒体体积内 raymarch 的发光云团场景。

## 代码理解

Image + Common + Buffer A + Buffer B。Image pass 很薄，只是读取 Buffer B 的结果。Buffer A 用前几个像素保存相机极角、鼠标状态、相机位置和分辨率变化标记，相当于把交互状态写进纹理。

Buffer B 是主体。它先用 AABB slab 方法求射线进入云体积盒的起止距离，然后在 `mainRay` 中进行主 raymarch。密度来自 gyroid/fbm 体积噪声，`lightRay` 沿太阳方向做二次光线步进来估计入射光和阴影，散射参数借用了 Rayleigh/Ozone 风格的系数并为画面效果放大。代码还使用 blue noise/dithering 降低条带，并把完整渲染拆成 tile/分帧方式，交互时用低步数，静止后逐步提高质量。

## 重写简介

一个多 buffer 体积星云渲染器。它把相机状态存在 Buffer A，在 Buffer B 中对 gyroid/fbm 密度场做盒体 raymarch，并为每个采样点追踪太阳方向光照、吸收、散射和辉光，最后通过 Image pass 输出累积好的恒星云画面。

## 可复用技巧

- 体积云可以放在有限 AABB 内，先求交区再 march，避免无意义步进。
- 主光线 + 次级光线的双层积分能做出云体内部透光和遮挡。
- gyroid/fbm 很适合生成星云这类连续、卷曲、带孔洞的体积结构。
- 多 buffer 分帧/分 tile 渲染适合高步数体积效果，但需要预览器正确支持历史帧。

## 局限

- 本地 render sample 当前白屏，报告中的视觉理解主要来自源码结构，而不是成功截图。
- 依赖 blue noise 纹理和历史 buffer，离线截图工具需要更长 settle 或更完整的多帧调度。
- 这是体积效果，不含可编辑的星云模型或粒子数据。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_render_limited`、多 pass feedback、白屏预览和 Top 200 体积云技术价值；需要明确它是体积积分案例。
- Pass / 状态结构：Buffer A 只在前几个 texel 保存相机极角、鼠标、相机位置、分辨率变化和鼠标按下状态；Buffer B 是主体渲染，先用 `intersectAABB`/slab 求云盒入口，再以 `mainRay` 积分 gyroid/fbm 密度，采样点通过 `lightRay` 沿太阳方向估算遮挡和入射光；Image 只读取 Buffer A/B 合成结果。Buffer B 还按屏幕 tile 分帧渲染，并在预览/交互阶段降低步数。
- 资源判断：没有模型资源；蓝噪声是降低体积 marching 条带的 2D 辅助纹理，云体本身来自 gyroid/fbm 程序密度场。没有可导出的星云网格或粒子表。
- 当前预览问题：白屏更像历史 buffer、blue noise 尺寸检测或 tile 分帧 settle 不足导致；源码中 `blueNoiseNotLoaded`、`renderPreview` 和 `framesToDraw` 都会影响第一帧质量。
- 后续排查动作：预览器为体积类 shader 增加 settle 帧数和 Buffer B tile 完成检测；知识库拆“有限盒体体积 raymarch”“主光线+太阳次级光线”“blue noise 起点抖动”三个学习页。
