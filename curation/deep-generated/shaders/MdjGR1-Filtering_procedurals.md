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

## 视觉判断

截图是一个铺满程序化棋盘/木纹地面的场景，中间有一颗带相同程序纹理的球体，画面中央用黑线分割左右两半。左侧纹理在远处更容易出现噪点和摩尔纹，右侧明显更稳定，这是一个程序纹理过滤对比演示。

## 代码理解

这个 shader 使用 MIT License。它不是为了展示复杂场景，而是演示如何把材质纹理采样和光照/可见性解耦。场景本身只有平面和几个球体，交点通过解析 sphere/plane 相交得到，光照包含软阴影、遮蔽和简单 specular。

关键在 `sampleTextureWithFilter`。主射线命中后，代码同时计算当前像素、右邻像素、上邻像素的相机射线，并把邻居射线与命中点切平面相交，得到 `ddx_pos`/`ddy_pos`。这些位置再转为程序纹理空间，形成该像素的纹理 footprint。程序纹理会根据 footprint 大小自适应做最多 10x10 次采样平均。分割线左边调用未过滤 `sampleTexture`，右边调用过滤版本。

## 重写简介

一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。

## 可复用技巧

- 对 raytraced/raymarched 场景，可以通过邻近像素射线与切平面交点估算纹理 footprint。
- 程序纹理过滤应独立于光照采样，避免把高成本乘到整个渲染路径上。
- 对比演示用屏幕分割线非常直观，适合技术说明类 shader。

## 局限

- 当前示例只处理 primary ray 的纹理 footprint，反射、折射和复杂间接路径需要额外推导。
- MIT 允许复用，但需要保留版权与许可声明。

## 二次复查记录

这条是“程序纹理过滤 / ray differentials”的重要教材条目。它解决的问题很具体：程序纹理没有硬件 mipmap，如果直接在远处采样棋盘、木纹、噪声等高频函数，会产生闪烁和摩尔纹；但全屏 10x10 超采样又会把光照和相交成本都乘上去。这里的解法是只对纹理函数自适应 supersampling。

关键在 footprint 估算。主像素、右邻像素、上邻像素各自生成 camera ray；命中主表面后，把邻居 ray 与该点切平面相交，得到 `ddx_pos/ddy_pos`。这些点再转换到程序纹理空间，形成 `ddx_uvw/ddy_uvw`，`sampleTextureWithFilter` 根据两个方向的长度决定 `sx/sy`，最多 10x10 次采样平均。

教学中应强调它把“可见性/光照采样”和“材质纹理采样”解耦。左半屏是未过滤 `sampleTexture`，右半屏是过滤版，这个对比非常适合解释为什么程序材质也需要 footprint，而不只是贴图需要 mipmap。

## 后续复查重点

- 标签建议：MIT、ray differentials、程序纹理过滤、footprint、自适应 supersampling、抗锯齿。
- 教学中应保留 primary-ray 限制，避免夸大到完整路径追踪 filtering。
- 可与 fwidth 等值线、texture mipmap、EWA/filtering 和 temporal aliasing 章节互相链接。

## 质量审计记录

审计结论：这篇应归入 procedural texture filtering / primary-ray differentials / MIT reference tutorial。它不是材质展示，而是非常明确地回答“ray traced/raymarched 程序纹理如何抗锯齿”的教学样本。

教学手册中建议保留公式链路：主像素、右邻像素和上邻像素分别生成 camera ray；主 ray 命中表面后，把邻居 ray 与主命中点的切平面相交，得到 `ddx_pos/ddy_pos`，再转成 `ddx_uvw/ddy_uvw` 作为纹理 footprint。`sampleTextureWithFilter` 根据 `length(ddx_uvw-uvw)` 和 `length(ddy_uvw-uvw)` 选择 `sx/sy`，最多 `10x10` 次只对 `mytexture` 平均；左半屏保留未过滤 `sampleTexture`，右半屏显示过滤版。这样只增加程序纹理采样成本，不把相交、阴影、光照整体乘上超采样倍数。

质量边界：源码明确 MIT License，复用要保留版权和许可声明。示例只覆盖 primary ray 的纹理 footprint；反射、折射、间接路径和时域过滤需要额外推导，学习书中不能把它写成完整路径追踪 filtering 方案。
