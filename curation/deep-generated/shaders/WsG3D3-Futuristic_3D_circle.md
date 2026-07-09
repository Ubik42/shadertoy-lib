# Futuristic 3D circle

```yaml
id: WsG3D3
name: Futuristic 3D circle
author: jaszunio15
source_url: https://www.shadertoy.com/view/WsG3D3
local_folder: assets/love-top-1000/000176-WsG3D3-Futuristic_3D_circle
render_sample: artifacts/render-samples/WsG3D3-Futuristic_3D_circle.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深色背景上的蓝色未来感圆形 HUD，中心像悬浮平台，周围有点阵、网格、虚线圆、旋转扇区和数据文本块。多级 blur 让 UI 有体积发光和焦外扩散感。

## 代码理解

六 pass。Buffer A 负责绘制原始 HUD，Common 提供 hash 和 3x3 blur。Buffer B/C/D 连续对上一层做 blur，Image 读取最后一层并 smoothstep 增强，所以最终是多级 glow pipeline。

Buffer A 并不是 raymarch 3D 物体，而是把相机 ray 投到多个不同高度的水平 plane。`raycastPlane` 得到各层 plane UV 后，分别画 `dottedGrid`、`lineGrid`、`dottedCircle`、`circle`、`dashedCircle`、`cutSector`、`writingsGrid` 等元素。相机围绕中心旋转并带俯仰/roll，多个 plane 高度略有差异，于是 2D HUD 元素有了透视层次。最后所有元素合成 `UI_COLOR * UIMerge`。

## 重写简介

一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。

## 可复用技巧

- 伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。
- HUD 元素要拆成 circle、dotted circle、sector、grid、writing 等小 primitive。
- 多级 ping-pong blur 能把普通线框变成有体积感的 glow。
- 随机伪文字块用 hash 控制行长度和闪动，成本低但很像数据流。

## 局限

- 多 buffer 只是做 blur 链，效果依赖 pass 顺序和分辨率。
- HUD 形态高度硬编码，通用编辑性不强。
- glow 没有 HDR 管线，只是多次模糊和 smoothstep 的视觉近似。

## 二次复查记录

这条应放进“伪 3D HUD 与多 pass glow”章节。Buffer A 的核心不是三维建模，而是把相机 ray 与多个 y 高度接近的水平 plane 求交。`raycastPlane` 返回平面 UV 和距离，随后同一套圆、虚线、点阵、网格、扇区、伪文字函数在不同 plane 高度上重复绘制，形成有透视差的科技圆盘。

HUD 元素的拆法很适合教学：`dottedCircle` 用角度量化放点，`dashedCircle` 用极角 `fract` 切出虚线，`cutSector` 按角度裁扇区，`writingsGrid` 用 hash 控制行块闪动。它说明 UI shader 不一定要准备贴图资产，很多“数据界面感”来自小型 2D primitive 的组合。

发光链路同样清晰。Buffer B、C、D 都只是对上一层调用 3x3 `blur`，blur 半径又随像素到屏幕中心距离增强。最终 Image 再 blur 一次并 `smoothstep(-0.2, 0.7, col)` 压阈值。手册里应把它作为“原始线稿 pass”和“多级后处理 pass”分离的例子，而不是把 glow 写进绘制函数内部。

## 后续复查重点

- 标签建议：HUD、ray-plane projection、多 pass blur、dotted circle、pseudo writing、blue glow。
- 手册中应画出 `Buffer A line art -> B/C/D blur cascade -> Image threshold` 的 pass 管线。
- 可与真实 3D UI 区分：本条是平面投影叠层，不是 mesh 或 SDF 立体结构。

## 质量审计记录

审计结论：这篇应归入 pseudo-3D HUD / ray-plane UI composition / blur cascade glow。它的“3D”来自多层平面投影和相机透视，不是 mesh、体积或 SDF 立体物体。

教学手册中建议明确两条主线：Buffer A 用 `raycastPlane` 把 ray 投到多个接近高度的平面，在不同平面 UV 上组合 `dottedGrid`、`lineGrid`、`dottedCircle`、`dashedCircle`、`cutSector`、`writingsGrid` 等 primitive；Common 的 `blur` 被 Buffer B/C/D 和 Image 串成级联 glow，最后 Image 再 `smoothstep(-0.2,0.7,col)` 压阈值。这样学生能看清“线稿 pass”和“发光后处理”是分离的。

质量边界：`shader.json` 标注 CC BY 3.0，并说明灵感来自 stock image；没有外部贴图。它适合作为 HUD primitive 与多 pass 发光的学习样本，但通用编辑能力弱，形态、颜色和视角都高度硬编码。
