# Hexagone

```yaml
id: wsl3WB
name: Hexagone
author: BigWIngs
source_url: https://www.shadertoy.com/view/wsl3WB
local_folder: assets/love-top-1000/000192-wsl3WB-Hexagone
render_sample: artifacts/render-samples/wsl3WB-Hexagone.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的六角/三角线网，白色线条叠加紫色和绿色辉光，透视上像一张向远处延伸的发光网格。左下角标记显示依赖 `musicstream`，但本地预览仍然渲染出了稳定图案。

视觉属于 psychedelic hex grid：大量重复六角坐标、XOR 形状组合和音频/时间调制共同产生闪烁的舞台灯感。

## 代码理解

单 Image pass，输入 SoundCloud musicstream。`HexCoords` 把平面坐标转换到六角网格局部坐标和 cell id，`GetSize` 为每个 cell 生成随 seed 变化的尺寸，`Hexagon` 画六角距离，`Xor` 用形状组合得到线条交叠，`Layer` 生成一层六角结构。

`mainImage` 中对 `uv` 和鼠标矩阵做旋转、缩放和多层累加，`texture(iChannel0, ...)` 读取音频频谱/波形来改变节奏和亮度。截图中重复线网清晰，说明即使 musicstream 支持受限，默认采样也足以表现空间结构。

## 重写简介

一个音频反应的六角线网 shader。它用六角坐标系生成 cell-local 距离场，通过 XOR 组合多组邻近六角，再把音频和时间映射到层级缩放、旋转、颜色和亮度，得到迷幻发光网格。

## 可复用技巧

- `HexCoords` 是六角图案的核心，可复用于蜂窝 UI、地板网格和节奏视觉。
- XOR/差集式距离组合能让简单 primitive 产生复杂线框。
- 音频输入不要直接绑定全部结构，保留时间 fallback 可提升离线预览可用性。
- 多层缩放叠加比单层 tile 更容易形成纵深。

## 局限

- 真实效果依赖 musicstream，本地截图不能代表完整音频节奏。
- 高频线条密集，压缩或缩放后容易摩尔纹。
- 部分标签风格偏迷幻，复用到产品 UI 时需要大幅降低亮度和闪烁。

## 二次复查记录

这篇适合放在“六角坐标 / 音乐反应图案”的短案例。它的源码只有约 160 行，结构很干净：先把平面投到 hex grid，再生成邻近六角线框，最后通过相机投影、多层缩放和颜色循环做舞台感。

`HexCoords()` 是核心基础函数。它用两套错位矩形格子 `a/b` 比较距离，选最近的六角中心，返回 cell 局部坐标和 id。这个实现和 Favela 的 hex 思路相近，但用途不同：Favela 用 cell id 画城市对象，Hexagone 用 cell local distance 画发光线网。

线框由 `Layer()` 组织。它先画当前 cell 的 `Hexagon()`，再把六个邻居偏移后一起累加。函数名叫 `Xor()`，但当前实现实际是 `a+b`，所以效果更像多层线框叠亮，而不是真正布尔 XOR。`GetSize(id, seed)` 根据 cell 到中心距离和时间生成尺寸波动，制造向外扩散/呼吸感。

`mainImage()` 虽然设置了 3D 相机，但最终只是把射线打到水平面 `p=ro+rd*(ro.y/rd.y)`，再用 `p.xz` 作为图案坐标。三层循环 `i=0,1/3,2/3` 用不同 z 缩放和 `fade` 叠出纵深，颜色由 `Col(id,duv)` 随时间和屏幕半径变化。

音乐输入来自 metadata 和注释，但当前源码没有直接采样 `iChannel0`。这意味着它是“音乐语境/舞台风格”的 shader，不是必须依赖 FFT 的音频响应 shader。手册中应把它作为 hex grid 与节奏视觉设计案例，而不是作为音频采样案例。

## 后续复查重点

- 与 Favela 对照：同样 hex cell，前者做城市插画，后者做发光图案。
- 前端能力提示应识别未采样的 musicstream，避免误判为缺媒体不可看。
- 前端源码重点跳转 `HexCoords()`、`Layer()`、平面投影段。

## 质量审计记录

审计结论：这篇应归入 hex-grid stage pattern / CC BY-NC-SA planar projection / metadata-musicstream-not-sampled。它在前端应显示为“带 musicstream 元数据但源码未采样音频”的节奏视觉，而不是 FFT 音频反应案例。

教学手册中建议按图案管线讲：`HexCoords` 用两套错位格子选最近六角中心，返回 cell-local 坐标和 id；`GetSize` 根据 cell id 到中心距离、seed 和时间让每个六角呼吸；`Hexagon` 把局部坐标转成六角线框强度；`Layer` 叠当前 cell 和六个邻居。`Xor` 名字虽然叫异或，实际实现是 `a+b`，所以视觉上是线条叠亮。主函数用简单相机把 ray 打到水平面，再用 `p.xz` 作为二维图案坐标，三层缩放和 fade 形成向远处延伸的发光网格。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。metadata 有 SoundCloud `musicstream`，但当前源码没有 `texture(iChannel0,...)` 音频采样；知识库和前端能力标注应区分“媒体通道存在”和“shader 实际使用该通道”。
