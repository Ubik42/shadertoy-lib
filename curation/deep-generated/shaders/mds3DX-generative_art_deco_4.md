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

## 二次复查记录

generative art deco 4 是“受限版权的 2D 装饰生成艺术”案例。它在学习上很有价值，但边界必须写在前面：源码声明作者是唯一版权拥有者，禁止托管、展示、分发、用于商业或非商业项目，允许作为教育材料链接 URL、署名并使用未修改截图。因此知识库可以解释思路，但不应把代码当作可复用模板或素材池。

技术上它不是 raymarch，也不是 SDF 3D，而是多轮 2D mask 迭代。`getColorComponent` 在 `mod(st, 1./modScale)` 的重复单元里计算局部距离，使用 `sin(dist * 3.0)` 和 `smoothstep` 得到软边形状。主循环 10 次，每轮用当前 `st` 和时间偏移生成 `center`，再分别对 RGB 采样 `center - st*CHROMATIC_ABBERATION`、`center`、`center + st*CHROMATIC_ABBERATION`，形成玻璃边缘的色差。

空间变换承担了装饰感。入口坐标先旋转、缩放，再乘 `log(length(st*.428))`，让中心与外圈形成非线性压缩；循环内部根据 shape mask 再缩放 `st`，并持续旋转，造成层层向中心堆叠的花窗结构。`luma` 每轮乘 0.6、`blur` 每轮乘 0.63，所以外层更软，中心更亮更锐。

源码里有 `texture(iChannel0, vec2(length(center), .25)).r` 的 FFT 采样意图，注释也提到音乐来源，但本地 shader.json 未声明输入，因此当前归档版本更应视为非音频驱动的视觉图案。最后用 `origDist` 混合上下两套动态 color grading，再以 vignette 压暗外缘。独特亮点是以很少的 2D 函数组合做出“玻璃花窗/金属珐琅”的高级观感。

## 后续复查重点

- 教学书中单列 rights-restricted examples，只讲概念，不纳入可复用代码清单。
- 可补“2D mask 迭代如何制造伪景深/玻璃层叠”的图解。
- 前端标签建议补 restricted-source、educational-reference-only、2d-decorative-generative-art、chromatic-aberration-mask。
## 质量审计记录

审计结论：这篇应归入 restricted 2D decorative generative art / chromatic aberration mask。它不是 3D raymarch，也不是可复用图案素材；主体是 2D 重复单元、迭代缩放旋转和 RGB 通道偏移形成的玻璃花窗式装饰图案。

教学手册中建议只讲结构：`getColorComponent` 在 `mod(st,1/modScale)` 重复坐标里用半径和 `sin(dist*3)` 生成软形状遮罩；主循环 10 次移动中心、三通道分别采样 `center - st*CHROMATIC_ABBERATION`、`center`、`center + st*CHROMATIC_ABBERATION`，再逐轮放大/旋转 `st`、降低 `luma` 与 `blur`，形成中心锐、外圈软的层叠感。源码有 FFT 采样和音乐说明，但当前归档样张更应按视觉图案而非已接入音频驱动分类。

质量边界：源码头部明确禁止托管、展示、分发、商用/非商用项目使用、销售和 NFT，只允许教育链接、署名和未修改截图。知识库应标为 educational reference only，不纳入复用模板清单。
