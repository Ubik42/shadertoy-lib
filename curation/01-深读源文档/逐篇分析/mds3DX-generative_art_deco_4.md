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

## 简介

一个 2D 迭代 art deco 图案 shader。它在重复极坐标空间中生成软边形状遮罩，通过多轮缩放旋转和 RGB 偏移色差叠加，得到类似玻璃花窗/装饰金属的放射状抽象图案。

## 视觉理解

截图是暗蓝黑背景上的放射状玻璃花形结构。中心有高亮白色尖瓣，外圈像 art deco 装饰玻璃或金属珐琅的重复瓣片，边缘有轻微色散和景深感，整体偏抽象装饰图案。

## 代码理解与教学拆解

### 当前代码阅读

`getColorComponent` 在局部重复坐标 `modSt` 里根据半径、角度和正弦形状生成单通道形状遮罩。主循环进行 10 次迭代，每次移动中心、采样可能的音频/纹理幅值，然后分别对 RGB 使用 `center - st*CHROMATIC_ABBERATION`、`center`、`center + st*CHROMATIC_ABBERATION`，制造色散边缘。每轮还缩放和旋转 `st`，让形状向中心堆叠成放射花形。

后半段用极坐标距离混合上下两套 color grading，并用 vignette 压暗外缘。这个 shader 的几何不来自 SDF raymarch，而是 2D 迭代形状遮罩和色差采样形成的装饰图案。

### 教学拆解建议

- 教学书中单列 rights-restricted examples，只讲概念，不纳入可复用代码清单。
- 可补“2D mask 迭代如何制造伪景深/玻璃层叠”的图解。
- 前端标签建议补 restricted-source、educational-reference-only、2d-decorative-generative-art、chromatic-aberration-mask。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。

学习说明：

一个 2D 迭代 art deco 图案 shader。它在重复极坐标空间中生成软边形状遮罩，通过多轮缩放旋转和 RGB 偏移色差叠加，得到类似玻璃花窗/装饰金属的放射状抽象图案。

学习要点：
- 这条是受限源码的 2D 装饰生成艺术案例，只适合做教育分析和链接引用。
- `getColorComponent` 在重复局部坐标中用半径、角度、正弦和 `smoothstep` 生成软形状 mask。
- 主循环多次缩放、旋转和移动中心，让简单 2D mask 产生层层向中心堆叠的 art deco 花窗结构。
- RGB 三通道分别用微小坐标偏移采样，是低成本制造玻璃色差/镜头像差的关键。
- `origDist` 调色、逐轮 `luma/blur` 衰减和 vignette 共同制造中心锐、外圈软的装饰摄影感。

练习方向：
- 第一阶段写原创软边 mask。只在重复 cell 中用半径、角度、正弦和 `smoothstep` 生成单通道装饰图案，并把半径、角度、边缘宽度、cell id 做成调试视图。
- 第二阶段做缩放/旋转迭代。对同一 mask 做 5-10 次中心移动、缩放、旋转和 luma/blur 衰减，逐轮输出结果；观察中心堆叠与伪景深如何从简单 2D 重复中出现。
- 第三阶段加入 RGB 通道偏移。对 RGB 使用 `center - offset`、`center`、`center + offset` 三次采样，调出不同强度的色差边缘；记录轻微玻璃感和过度错位的临界差别。
- 第四阶段拆色彩分区。用极径混合两套 color grading，再加 vignette，形成中心/外圈色彩差异；同时做灰度版，确认图案结构不依赖高饱和配色。
- 第五阶段测试音频/FFT 语境。源码中存在 FFT/音乐说明，但当前归档应先按视觉图案学习；如要音频化，只让 luma、blur 或迭代速度受音频控制。
- 第六阶段写受限源码边界。只记录概念、来源、截图、参数观察和授权限制，不纳入复用模板，也不迁移代码片段到本地示例库。
- 第七阶段做可复用原创练习。另写一个原创 mask 迭代版本，只保留“重复格子、旋转缩放、RGB 偏移、边缘暗角”的设计思想，并替换图案语言。
- 最后把它归为受限 2D decorative generative art/chromatic aberration mask，不当作 3D 场景、可商用图案素材或音频可视化主案例。

### 学习拆解与前端展示补充

- 这篇应作为受限源码的 2D 装饰生成艺术案例。前端要把授权边界放在条目头部，只展示概念拆解、来源链接、截图和学习笔记。
- 形状层要拆：重复 cell、局部半径、角度、正弦边缘、`smoothstep` mask、单轮形状输出。用户要先看懂一个 cell，再看十轮叠加。
- 迭代层要显示每轮贡献：center 移动、缩放、旋转、`luma/blur` 衰减、中心锐度和外圈软化。这样能解释伪景深/玻璃层叠从哪里来。
- 色差页要分 RGB 三通道：`center - offset`、`center`、`center + offset`、合成色差边缘和过强色差失败例。音频/FFT 只作为可选语境，不当作当前主分类。
- 前端展示建议：做成“Art Deco Mask 迭代拆解页”，包含受限源码提示、单 cell mask、逐轮叠加、RGB 色差分解、极径调色/vignette 对照和原创练习入口。

## 其他信息

### 可复用技巧

- 对 RGB 三通道使用微小坐标偏移，是快速制造玻璃/镜头像差的办法。
- 迭代缩放旋转的 2D shape mask 能产生类似景深堆叠的中心结构。
- 以原始极径混合两套调色，可以让中心和边缘色彩分区更自然。
- 版权声明本身也应作为元数据保存，因为它决定后续使用边界。

### 局限

- 源码明确声明不能托管、展示、分发，不能用于商业或非商业项目，不能销售或 mint NFT；作者只允许作为教育材料链接 URL、注明归属并使用未修改截图。
- 未看到明确 AI 训练条款，但它仍不应进入可复用素材/代码池。
- 分类时应标记 受限源码 / educational reference only / 2D decorative generative art。

### 二次复查记录

generative art deco 4 是“受限版权的 2D 装饰生成艺术”案例。它在学习上很有价值，但边界必须写在前面：源码声明作者是唯一版权拥有者，禁止托管、展示、分发、用于商业或非商业项目，允许作为教育材料链接 URL、署名并使用未修改截图。因此知识库可以解释思路，但不应把代码当作可复用模板或素材池。

技术上它不是 raymarch，也不是 SDF 3D，而是多轮 2D mask 迭代。`getColorComponent` 在 `mod(st, 1./modScale)` 的重复单元里计算局部距离，使用 `sin(dist * 3.0)` 和 `smoothstep` 得到软边形状。主循环 10 次，每轮用当前 `st` 和时间偏移生成 `center`，再分别对 RGB 采样 `center - st*CHROMATIC_ABBERATION`、`center`、`center + st*CHROMATIC_ABBERATION`，形成玻璃边缘的色差。

空间变换承担了装饰感。入口坐标先旋转、缩放，再乘 `log(length(st*.428))`，让中心与外圈形成非线性压缩；循环内部根据 shape mask 再缩放 `st`，并持续旋转，造成层层向中心堆叠的花窗结构。`luma` 每轮乘 0.6、`blur` 每轮乘 0.63，所以外层更软，中心更亮更锐。

源码里有 `texture(iChannel0, vec2(length(center), .25)).r` 的 FFT 采样意图，注释也提到音乐来源，但本地 shader.json 未声明输入，因此当前归档版本更应视为非音频驱动的视觉图案。最后用 `origDist` 混合上下两套动态 color grading，再以 vignette 压暗外缘。独特亮点是以很少的 2D 函数组合做出“玻璃花窗/金属珐琅”的高级观感。

### 质量审计记录

审计结论：这篇应归入 restricted 2D decorative generative art / chromatic aberration mask。它不是 3D raymarch，也不是可复用图案素材；主体是 2D 重复单元、迭代缩放旋转和 RGB 通道偏移形成的玻璃花窗式装饰图案。

教学手册中建议只讲结构：`getColorComponent` 在 `mod(st,1/modScale)` 重复坐标里用半径和 `sin(dist*3)` 生成软形状遮罩；主循环 10 次移动中心、三通道分别采样 `center - st*CHROMATIC_ABBERATION`、`center`、`center + st*CHROMATIC_ABBERATION`，再逐轮放大/旋转 `st`、降低 `luma` 与 `blur`，形成中心锐、外圈软的层叠感。源码有 FFT 采样和音乐说明，但当前归档样张更应按视觉图案而非已接入音频驱动分类。

质量边界：源码头部明确禁止托管、展示、分发、商用/非商用项目使用、销售和 NFT，只允许教育链接、署名和未修改截图。知识库应标为 educational reference only，不纳入复用模板清单。
