# Sculpture III

```yaml
id: XtjSDK
name: Sculpture III
author: iq
source_url: https://www.shadertoy.com/view/XtjSDK
local_folder: assets/love-top-1000/000195-XtjSDK-Sculpture_III
render_sample: artifacts/render-samples/XtjSDK-Sculpture_III.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一团银白、黑红相间的光滑抽象雕塑，像被拉伸扭曲的陶瓷/金属片互相卷曲。材质有强反射和柔和阴影，背景是简洁灰色，重点集中在形体轮廓、凹陷和高光。

## 代码理解

这是 iq 的单 pass 程序雕塑。`map`/`mapP` 定义变形后的几何距离场，`intersect` 做 raymarch，`calcNormal`、`calcAO`、`calcAO2` 估算法线和环境遮蔽。原始描述说是对球体做 sine/cosine deformation，截图中的薄片和卷曲结构就是球面被三角函数场反复扰动后的结果。

纹理输入通过 `texCube` 参与环境或材质采样，不是主体形体来源。复用价值在于：一个简单基元加周期形变、AO、反射就能变成有雕塑感的复杂体块。

## 重写简介

一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。

## 可复用技巧

- 简单 SDF 基元加周期形变可以快速产生有机雕塑。
- AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。
- 中性背景能突出高光轮廓，适合展示几何本身。
- 环境采样可作为材质层，而不是形体建模层。

## 局限

- 形体高度抽象，可控语义不强。
- 依赖硬编码三角形变参数，局部编辑比较困难。
- 权利标记包含再分发/商业限制，后续公开数据集或训练用途需要过滤。

## 二次复查记录

这条应作为“受限源码的程序雕塑 / 周期形变 SDF”案例。源码头部明确禁止托管、展示、分发、商业/非商业项目使用、NFT 和神经网络训练，因此它只能作为文字学习索引，不应进入模板库或训练语料。

技术核心是 `mapP`。它把输入点叠加多层 `sin(p.yzx * frequency)` 形变：2、4、8、16 倍频分别乘以 `grow` 权重。`map` 再对变形后的点求 `length(p)-1`，所以表面本质仍来自球，但球的坐标空间被周期波形折皱成卷曲雕塑。`q=mapP(pos)` 后还被用于材质判断和颜色变化，几何形变与材质信号相互关联。

渲染层由正常 SDF 组件组成：`intersect`、差分 normal、两组 AO、`texCube` 环境/纹理采样、Fresnel 和天空反射。教学上它适合说明“复杂雕塑感不一定需要复杂 primitive，坐标形变 + AO + 环境反射可以放大一个简单球体的表现力”。

## 后续复查重点

- 标签建议：受限源码、程序雕塑、周期坐标形变、球体变形、AO、环境反射、不可训练。
- 授权处理：只保留文字分析和来源链接，不复制代码进可复用库。
- 可与 Shaderdough、Monster、folding fractal 案例对比不同的抽象形体生成方式。

## 质量审计记录

审计结论：这篇应归入 restricted-source procedural sculpture / sine-deformed sphere SDF / AO-reflection material study。它的教学价值很高，但授权边界必须比普通条目更醒目。

教学手册中建议只讲思想链路：`mapP` 对点坐标叠加 2、4、8、16 倍频 `sin(p.yzx)` 形变，再由 `map` 对变形后的点求 `length(p)-1.5`，所以复杂雕塑本质是“球体的坐标空间被周期波形折皱”。`intersect` 做长步数 raymarch，命中后用差分 normal、`calcAO`/`calcAO2` 两组采样增强凹陷层次，`texCube` 提供三平面环境/材质采样，Fresnel、天空项和高光把形体推成陶瓷/金属质感。

质量边界：源码头部明确限制托管、展示、分发、商用/非商用项目使用、NFT 和 neural network training。知识库中只保留文字分析、来源链接和截图定位；不要抽代码、不要做模板化复用、不要进入训练材料。
