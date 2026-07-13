# Filtering procedurals

```yaml
id: MdjGR1
name: Filtering procedurals
author: iq
source_url: https://www.shadertoy.com/view/MdjGR1
local_folder: assets/love-top-1000/000199-MdjGR1-Filtering_procedurals
render_sample: artifacts/render-samples/MdjGR1-Filtering_procedurals.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。

## 视觉理解

截图是一个铺满程序化棋盘/木纹地面的场景，中间有一颗带相同程序纹理的球体，画面中央用黑线分割左右两半。左侧纹理在远处更容易出现噪点和摩尔纹，右侧明显更稳定，这是一个程序纹理过滤对比演示。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 使用 MIT License。它不是为了展示复杂场景，而是演示如何把材质纹理采样和光照/可见性解耦。场景本身只有平面和几个球体，交点通过解析 sphere/plane 相交得到，光照包含软阴影、遮蔽和简单 specular。

关键在 `sampleTextureWithFilter`。主射线命中后，代码同时计算当前像素、右邻像素、上邻像素的相机射线，并把邻居射线与命中点切平面相交，得到 `ddx_pos`/`ddy_pos`。这些位置再转为程序纹理空间，形成该像素的纹理 footprint。程序纹理会根据 footprint 大小自适应做最多 10x10 次采样平均。分割线左边调用未过滤 `sampleTexture`，右边调用过滤版本。

### 教学拆解建议

- 标签建议：MIT、ray differentials、程序纹理过滤、footprint、自适应 supersampling、抗锯齿。
- 教学中应保留 primary-ray 限制，避免夸大到完整路径追踪 filtering。
- 可与 fwidth 等值线、texture mipmap、EWA/filtering 和 temporal aliasing 章节互相链接。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：Hash、随机、噪声与 fBM、相机射线与解析几何求交。难度 4，定位：参考样本。

学习说明：

一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。

学习要点：
- 对 raytraced/raymarched 场景，可以通过主像素、右邻像素、上邻像素射线与命中切平面的交点估算纹理 footprint。
- 程序纹理过滤应独立于光照采样，只 supersample 纹理函数，避免把相交、阴影和光照成本整体乘上采样倍数。
- `sampleTextureWithFilter` 根据 `ddx_uvw/ddy_uvw` footprint 自适应决定采样数，最多 10x10 平均。
- 对比演示用屏幕分割线非常直观，适合技术说明类 shader；左侧未过滤、右侧过滤能直接暴露远处摩尔纹差异。
- 示例只覆盖 primary ray，反射、折射和间接路径 filtering 需要额外推导。

练习方向：
- 第一阶段建立混叠基线。做一个解析 sphere/plane 场景，写高频程序棋盘、木纹或条纹函数，故意让远处和斜视角区域出现摩尔纹并保留未过滤图。
- 第二阶段生成三条相机射线。对主像素、右邻像素、上邻像素分别生成 ray，主 ray 命中后，用邻居 ray 与命中点切平面相交，输出三个交点。
- 第三阶段得到纹理 footprint。把三个交点转成程序纹理空间，计算 `ddx_uvw/ddy_uvw`、footprint 矩形大小、自适应采样数，并用颜色显示 footprint 随距离和视角变大。
- 第四阶段只过滤纹理函数。对 `mytexture` 做自适应 supersampling，保留相交、光照、阴影单采样，用屏幕分割线对比过滤前后。
- 第五阶段调采样参数。调整最大 10x10 采样、采样分布、阈值和最小采样数，记录抗锯齿收益、模糊程度和性能成本。
- 第六阶段换纹理频率。测试棋盘、细线、噪声、木纹四种程序纹理，观察哪些纹理最需要 footprint 过滤，哪些只需要普通 smoothstep。
- 第七阶段和全屏超采样对比。用 2x/4x 全渲染超采样作参照，说明程序纹理过滤的价值在于不把相交、阴影、光照整体乘上采样倍数。
- 第八阶段写边界。示例只覆盖 primary ray 纹理 footprint；反射、折射、间接路径和时域过滤需要额外传递或估计 footprint，不能写成完整路径追踪 filtering。

### 学习拆解与前端展示补充

- 这篇应作为程序纹理过滤和 ray differentials 教学页。前端要并排显示未过滤、过滤、footprint 热力图、采样点分布和左/右分割线。
- 公式链路要可视化：主像素 ray、右邻 ray、上邻 ray、主命中点切平面、邻居 ray 与切平面交点、`ddx_pos/ddy_pos`、`ddx_uvw/ddy_uvw`。
- 采样成本要讲清：只 supersample 程序纹理函数，不重复相交、阴影和光照。前端应对比全屏超采样、只纹理过滤、无过滤三种成本/画质。
- 纹理类型测试应包含棋盘、木纹、细线、噪声和 HDR/透明边缘，帮助用户判断哪些程序纹理需要 footprint 过滤。
- 前端展示建议：做成“Procedural Filtering 实验台”，包含 ray differential 示意、footprint 可视化、自适应采样数、纹理家族对照、primary-ray 限制说明和 MIT 许可提示。

## 其他信息

### 可复用技巧

- 对 raytraced/raymarched 场景，可以通过邻近像素射线与切平面交点估算纹理 footprint。
- 程序纹理过滤应独立于光照采样，避免把高成本乘到整个渲染路径上。
- 对比演示用屏幕分割线非常直观，适合技术说明类 shader。

### 局限

- 当前示例只处理 primary ray 的纹理 footprint，反射、折射和复杂间接路径需要额外推导。
- MIT 允许复用，但需要保留版权与许可声明。

### 二次复查记录

这条是“程序纹理过滤 / ray differentials”的重要教材条目。它解决的问题很具体：程序纹理没有硬件 mipmap，如果直接在远处采样棋盘、木纹、噪声等高频函数，会产生闪烁和摩尔纹；但全屏 10x10 超采样又会把光照和相交成本都乘上去。这里的解法是只对纹理函数自适应 supersampling。

关键在 footprint 估算。主像素、右邻像素、上邻像素各自生成 camera ray；命中主表面后，把邻居 ray 与该点切平面相交，得到 `ddx_pos/ddy_pos`。这些点再转换到程序纹理空间，形成 `ddx_uvw/ddy_uvw`，`sampleTextureWithFilter` 根据两个方向的长度决定 `sx/sy`，最多 10x10 次采样平均。

教学中应强调它把“可见性/光照采样”和“材质纹理采样”解耦。左半屏是未过滤 `sampleTexture`，右半屏是过滤版，这个对比非常适合解释为什么程序材质也需要 footprint，而不只是贴图需要 mipmap。

### 质量审计记录

审计结论：这篇应归入 procedural texture filtering / primary-ray differentials / MIT reference tutorial。它不是材质展示，而是非常明确地回答“ray traced/raymarched 程序纹理如何抗锯齿”的教学样本。

教学手册中建议保留公式链路：主像素、右邻像素和上邻像素分别生成 camera ray；主 ray 命中表面后，把邻居 ray 与主命中点的切平面相交，得到 `ddx_pos/ddy_pos`，再转成 `ddx_uvw/ddy_uvw` 作为纹理 footprint。`sampleTextureWithFilter` 根据 `length(ddx_uvw-uvw)` 和 `length(ddy_uvw-uvw)` 选择 `sx/sy`，最多 `10x10` 次只对 `mytexture` 平均；左半屏保留未过滤 `sampleTexture`，右半屏显示过滤版。这样只增加程序纹理采样成本，不把相交、阴影、光照整体乘上超采样倍数。

质量边界：源码明确 MIT License，复用要保留版权和许可声明。示例只覆盖 primary ray 的纹理 footprint；反射、折射、间接路径和时域过滤需要额外推导，学习书中不能把它写成完整路径追踪 filtering 方案。
