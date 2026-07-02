# LEGO Denoising

```yaml
id: msG3zG
name: LEGO Denoising
author: Mathis
source_url: https://www.shadertoy.com/view/msG3zG
local_folder: assets/love-top-1000/000188-msG3zG-LEGO_Denoising
render_sample: artifacts/render-samples/msG3zG-LEGO_Denoising.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图是黑屏式预览，只显示 pass 标签，不能代表最终画面。该 shader 依赖 cubemap、四个 buffer、keyboard 和跨帧 denoising 历史；自动截图没有跑出可见 LEGO 场景。

从代码和原描述看，它是一个用 SDF LEGO 场景展示 TAA、SVGF、反射和软阴影降噪的高级实时渲染实验。

## 代码理解

结构包括 Common、四个 Buffer、Cube A 和 Image。Common 定义天空采样、TBN、随机半球采样、Schlick Fresnel，以及大量 LEGO 距离函数：`DFBrick`、`DFStud`、`DFPanel`、`DFDoor` 等。Cube pass 构建/采样 SDF volume，把 LEGO 场景压入可查询结构以提高性能。

Buffer A/B 负责主采样、G-buffer、SDF tracing、间接光、反射和阴影初始估计；Buffer C/D 继续做 SVGF 与 wavelet 风格的多轮滤波。Image pass 只读取最终颜色，应用 ACES filmic tone mapping 和 gamma。

## 重写简介

一个大型 LEGO 场景 denoising pipeline。它用 SDF volume 表达积木几何，主 buffer 生成 noisy path tracing/GI/反射/阴影数据，再通过 SVGF 和专门的反射、软阴影滤波 pass 逐步清理，最终做 ACES 输出；当前本地预览未成功呈现画面。

## 可复用技巧

- 复杂 SDF 场景可先预计算成 volume/cubemap，换取主 raymarch 性能。
- 降噪文档要区分 G-buffer、历史重投影、SVGF、wavelet pass 和最终合成。
- LEGO 积木是 SDF primitive 组合教学的好案例：brick、stud、panel 都可拆成小距离函数。
- Image pass 保持薄层，只负责 tone mapping，有利于分析前面 buffer。

## 局限

- 当前 render sample 不可信，需要更长时间、多帧历史或修复 cubemap 资源后复查。
- 代码规模大，单篇只能整理架构，不能覆盖所有 denoiser 权重细节。
- 依赖历史 buffer 与高分辨率限制，自动批量截图容易失败。
