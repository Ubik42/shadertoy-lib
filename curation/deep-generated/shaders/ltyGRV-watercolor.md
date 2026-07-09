# watercolor

```yaml
id: ltyGRV
name: watercolor
author: flockaroo
source_url: https://www.shadertoy.com/view/ltyGRV
local_folder: assets/love-top-1000/000131-ltyGRV-watercolor
thumbnail: assets/love-top-1000/000131-ltyGRV-watercolor/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_watercolor_video_cc_by_nc_sa
draft_source: curation/generated/shaders/ltyGRV-watercolor.md
```

## 视觉判断

这是一个把视频人物处理成水彩纸面效果的后处理 shader。缩略图里人物轮廓被柔化，边缘有水墨晕开和铅笔般的灰色轮廓，背景带纸张颗粒和偏暖白底。它不是简单的 blur 或 posterize，而是在梯度方向上分别处理轮廓和颜色扩散，模拟水彩颜料沿纸面扩散、边缘被吸收的感觉。

适合归入“视频风格化”“水彩滤镜”“梯度导向采样”“纸张纹理合成”。源码标注 CC BY-NC-SA 3.0，复用时需要保留许可约束。

原始标签：effect, watercolor。

## 代码理解

Image pass 输入三类资源：`iChannel0` 是视频，`iChannel1` 是随机/噪声纹理，`iChannel2` 是纸张或底纹纹理。`getCol()` 和 `getCol2()` 会对视频做绿幕式颜色替换：一个把绿色区域推向灰色，一个推向亮白，用于轮廓和 wash 的不同阶段。

`getGrad()`/`getGrad2()` 用中心差分估算局部亮度梯度。主循环 `SampNum=24` 分两组位置推进：`pos`/`pos2` 沿梯度法线方向移动，生成边缘轮廓；`pos3`/`pos4` 沿梯度方向和反方向加噪声漂移，生成颜色 wash。注释里明确了原则：轮廓笔触垂直于梯度，颜色扩散平行于梯度。

最后，代码把轮廓层 `col` 和颜色层 `col2` 相乘，再乘纸张色 `vec3(.93,.93,.85)`、混合纸纹理，并加随机颗粒和 vignette。整体是“边缘抽取 + 方向性采样 + 纸纹合成”的完整风格化 pipeline。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2: texture `95b9...258.jpg`<br>1: texture `f735...cfb.png`<br>0: video `35c8...f17.webm` | 0: `4dfGRr` |

## 重写简介

watercolor 是一个视频水彩风格化 shader。它先从视频估算亮度梯度，再让轮廓采样沿梯度法线扩散、颜色采样沿梯度方向扩散，最后叠加纸张纹理、颗粒和暗角。适合作为“水彩后处理”“梯度导向滤镜”“视频风格迁移近似”的学习样本。

## 可复用技巧

- 轮廓和颜色 wash 可以使用不同的梯度版本分别推进。
- 沿梯度法线采样适合拉出水彩/素描边缘。
- 颜色层加入随机漂移和纸纹，比单纯模糊更像真实介质。
- 绿幕式预处理能把视频背景转成纸面或留白。

## 局限

- 复用受 CC BY-NC-SA 3.0 约束。
- 效果依赖输入视频内容；人物/绿幕视频表现好，不代表所有视频都稳定。
- 24 次循环包含多次视频和噪声采样，低端设备上成本不低。
- 它是屏幕空间风格化，不理解真实水彩流体、纸张吸水或颜料沉积物理。

## 二次复查记录

watercolor 应放在“视频风格化 -> 梯度导向采样 -> 纸面媒介合成”的分支。它和 `tripney spears` 同样使用视频输入，但路线不同：tripney 偏亮度量化和浮雕版画，本条偏梯度扩散、水彩 wash 和纸张颗粒。教学时应把两者并列，帮助学习者理解“同一个视频输入可以走不同风格化 pipeline”。

主循环的关键是四个位置同时推进：`pos/pos2` 负责轮廓，`pos3/pos4` 负责颜色 wash。`getGrad` 用把绿幕转灰的 `getCol` 求梯度，轮廓采样沿梯度法线 `N(gr)` 的正反方向推进，因此边缘会被拉成笔触；`getGrad2` 用把绿幕转亮白的 `getCol2` 求另一套梯度，颜色采样沿梯度方向和反方向漂移，并加入随机扰动，模拟颜料在纸面上扩散和丢失。

最终合成也很重要。轮廓层 `col` 不是简单叠加，而是和颜色层 `col2` 相乘；然后乘暖白纸色，混合纸纹理，再加入随机颗粒和 vignette。效果可信度来自“边缘抽取、颜色扩散、纸张介质”三层，不是某一个 blur 参数。

复刻时的最小版本可以只保留 8 到 12 次迭代：视频取色 -> 灰度梯度 -> 法线方向轮廓 -> 梯度方向颜色扩散 -> 纸纹叠加。真实水彩物理不是目标，目标是一个方向性屏幕空间滤镜。

## 后续复查重点

- 可作为“视频转水彩”的代表样本加入 texture-media 和 postprocessing 检索。
- 二次深读时可拆出“梯度方向”和“梯度法线方向”的采样图示。
- 本地运行时要确认 video 输入正常播放，否则只会得到静态水彩帧。
- 权利敏感标记应保留：流程可学，原视频素材不作为通用可复用资产。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ltyGRV-watercolor.md`
- Local folder: `assets/love-top-1000/000131-ltyGRV-watercolor`
- Thumbnail: `assets/love-top-1000/000131-ltyGRV-watercolor/thumbnail.jpg`

## 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的视频水彩风格化 pipeline，应放在 material.postprocess-color / gradient-guided media stylization 节点。它不是单纯 blur/posterize，而是把视频梯度、方向性采样、纸纹和颗粒组合成屏幕空间水彩媒介效果。

教学拆解应按三层讲：预处理层用 `getCol/getCol2` 对绿幕视频做不同背景替换；采样层用 `getGrad/getGrad2` 得到两套亮度梯度，`pos/pos2` 沿梯度法线拉出边缘笔触，`pos3/pos4` 沿梯度方向加噪声漂移生成颜色 wash；合成层把轮廓层和颜色层相乘，再叠加暖白纸色、纸张纹理、随机颗粒和暗角。它是学习“媒介质感由多个屏幕层叠成”的好样本。

质量边界：效果依赖视频素材和纸纹输入，对非绿幕素材未必稳定；24 次迭代成本也不低。手册中应保留授权约束，并把它和其它视频风格化条目按 pipeline 差异对照。
