# generative art deco 4

```yaml
id: mds3DX
name: generative art deco 4
author: morisil
source_url: https://www.shadertoy.com/view/mds3DX
local_folder: assets/love-top-1000/000229-mds3DX-generative_art_deco_4
render_sample: artifacts/render-samples/mds3DX-generative_art_deco_4.png
deep_status: reviewed_visual_and_code_restricted_source
```

## 视觉判断

截图是暗蓝黑背景上的放射状玻璃花形结构。中心有高亮白色尖瓣，外圈像 art deco 装饰玻璃或金属珐琅的重复瓣片，边缘有轻微色散和景深感，整体偏抽象装饰图案。

## 代码理解

`getColorComponent` 在局部重复坐标 `modSt` 里根据半径、角度和正弦形状生成单通道形状遮罩。主循环进行 10 次迭代，每次移动中心、采样可能的音频/纹理幅值，然后分别对 RGB 使用 `center - st*CHROMATIC_ABBERATION`、`center`、`center + st*CHROMATIC_ABBERATION`，制造色散边缘。每轮还缩放和旋转 `st`，让形状向中心堆叠成放射花形。

后半段用极坐标距离混合上下两套 color grading，并用 vignette 压暗外缘。这个 shader 的几何不来自 SDF raymarch，而是 2D 迭代形状遮罩和色差采样形成的装饰图案。

## 重写简介

一个 2D 迭代 art deco 图案 shader。它在重复极坐标空间中生成软边形状遮罩，通过多轮缩放旋转和 RGB 偏移色差叠加，得到类似玻璃花窗/装饰金属的放射状抽象图案。

## 可复用技巧

- 对 RGB 三通道使用微小坐标偏移，是快速制造玻璃/镜头像差的办法。
- 迭代缩放旋转的 2D shape mask 能产生类似景深堆叠的中心结构。
- 以原始极径混合两套调色，可以让中心和边缘色彩分区更自然。
- 版权声明本身也应作为元数据保存，因为它决定后续使用边界。

## 局限

- 源码明确声明不能托管、展示、分发，不能用于商业或非商业项目，不能销售或 mint NFT；作者只允许作为教育材料链接 URL、注明归属并使用未修改截图。
- 未看到明确 AI 训练条款，但它仍不应进入可复用素材/代码池。
- 分类时应标记 restricted source / educational reference only / 2D decorative generative art。
