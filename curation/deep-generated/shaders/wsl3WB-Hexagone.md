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
