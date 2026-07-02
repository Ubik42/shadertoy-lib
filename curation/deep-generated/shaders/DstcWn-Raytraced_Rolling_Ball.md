# Raytraced Rolling Ball

```yaml
id: DstcWn
name: Raytraced Rolling Ball
author: Shane
source_url: https://www.shadertoy.com/view/DstcWn
local_folder: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball
thumbnail: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/thumbnail.jpg
render_sample: artifacts/render-samples/DstcWn-Raytraced_Rolling_Ball.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/DstcWn-Raytraced_Rolling_Ball.md
```

## 视觉判断

本地截图显示一条黑色高反射走廊，墙面、地面和滚动球体上铺满彩色发光方块。画面有明显 Monte Carlo 噪声、景深模糊、bloom 和强反射，中心球体反射周围灯块，远处通道逐渐暗下去。

它不是普通后处理滤镜，而是 Buffer A 中实时伪路径追踪出带深度的场景，Image pass 再做景深和廉价 bloom。推荐归入 path-tracing、lighting-materials、multi-pass-feedback、postprocessing、patterns-geometry 和 visual-composition。

## 代码理解

结构是 Buffer A + Image。Buffer A 负责渲染和时间积累。场景求交由 `intersect` 在一个滚动球和盒状走廊内表面之间取最近命中，球用解析 sphere intersection，走廊用改造的 box intersection。球和墙面的图案来自 `distField` / `distField2`，用随机 cell、旋转条纹和方格生成 emissive 面板。

每个像素每帧做 `sampNum=12` 个采样，每条路径最多 3 次 bounce。命中表面后先把当前 emissive 乘以 throughput 累加，再把 throughput 乘以表面颜色，下一跳用 `reflect` 和 cosine hemisphere 方向按 roughness 混合。这样可以让彩色发光格子通过反射和多跳把颜色带到球体、墙面和地面上。

Buffer A 的 alpha 存第一跳距离，颜色和上一帧同像素结果混合做 temporal accumulation。源码也说明没有 camera reprojection，因此运动时会有时间模糊。Image pass 读取 Buffer A，用 `DpthFld` 按 alpha 深度做 25 taps 景深，再用 `HARDWARE_BLOOM` 从 mip/随机偏移采样亮部，最后做彩色暗角和 gamma。

## 重写简介

Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。

## 可复用技巧

- 简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。
- emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。
- 通过 `throughput *= surfaceColor` 可以模拟彩色反射对后续 bounce 的染色。
- alpha 通道存线性距离，后处理阶段就能做景深。
- 用上一帧 buffer 混合能降低路径追踪噪声，但运动画面会产生拖影。

## 局限

- 这是实时伪路径追踪，采样数和 bounce 数都较低，噪声明显。
- temporal accumulation 没有重投影，球体和相机运动时会产生模糊。
- bloom 使用 mip/jitter 的硬件近似，便宜但不可精确控制亮部扩散。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/DstcWn-Raytraced_Rolling_Ball.png`
- 本地源码：`assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/buffer_a.glsl`、`image.glsl`
- 输入资源：`buffer` feedback x2、`texture` x2，本地预览可加载。
