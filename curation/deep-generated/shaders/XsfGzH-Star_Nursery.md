# Star Nursery

```yaml
id: XsfGzH
name: Star Nursery
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XsfGzH
local_folder: assets/love-top-1000/000224-XsfGzH-Star_Nursery
render_sample: artifacts/render-samples/XsfGzH-Star_Nursery.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红紫色星云带和发光星点，左下到中部有厚重暗红云团，右上有强烈粉白光照，背景里散布细小蓝白星点。它更像 Hubble 风格的星云育星区，而不是普通 2D 星空。

## 代码理解

源码说明它从 IQ 的 `Clouds` 基础改成 Star Nursery。`fbm` 用 3D noise 叠加多层云密度，`map` 把 `0.01-p.y` 与 fBm 结合成体密度，并把颜色在暖橙和深紫之间混合，再用 `pow(abs(.95-f),26.)` 制造亮星/高密度发光点。

`raymarch` 沿相机射线最多 130 步累积体积颜色和 alpha，步长随距离增加，提前在 alpha 足够或超出 y 范围时停止。主函数再生成背景天色、太阳方向高光和星点，最后把体积云按 alpha 混入背景。整体是“云层体积 march + 星点背景 + 强调色”的星云改写。

## 重写简介

一个基于 IQ Clouds 的星云育星区 shader。它用 3D fBm 噪声构造红紫体积云，在 raymarch 中累积密度与颜色，再叠加背景星点和太阳方向高光，形成 Hubble 风格的发光星云。

## 可复用技巧

- 云体积算法可以通过调色和星点后期转成星云视觉。
- `pow(abs(target-noise), high)` 能从连续噪声中提取稀疏亮点。
- 体积 march 的 alpha early exit 对厚云/星云非常有效。
- 背景星点最好在射线方向空间生成，避免随屏幕固定。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 明确基于 IQ 的 Clouds，需要保留派生来源。
- 物理上不是真实恒星形成模拟，主要是艺术化体积云。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 复杂体积样本、`musicstream` 缺口和 volume 资源审计；已有有效截图，但需要澄清声音和 3D 噪声输入的真实角色。
- Pass / 状态结构：单 Image pass 完成全部画面。`noise(vec3)` 从 `iChannel2` 的 volume 纹理采样 3D 噪声，`fbm` 叠加多层云密度；`map` 用 `0.01-p.y` 和 fBm 生成红紫星云密度/颜色，并用 `pow(abs(.95-f),26.0)` 提取稀疏发光点；`raymarch` 最多 130 步累积体积 alpha，主函数再叠加太阳高光和射线方向空间的背景星点。
- 资源判断：没有模型资源；volume 是 3D 噪声资源，ch0/ch3 是 2D 噪声/蓝噪声类辅助纹理。metadata 中的 SoundCloud musicstream 没有被当前 GLSL 读取，属于页面音乐/氛围资源，不是视觉核心输入。
- 当前预览问题：视觉样本可信，但缺音乐不影响核心画面；后续更重要的是把 volume texture 与 fBm 用法标清，避免误判为外部星云模型。
- 后续排查动作：拆成“IQ Clouds 改星云配色”“volume fBm 密度场”“噪声阈值提亮星点”三个学习条目；资源索引里把 musicstream 标为非核心依赖。

## 质量审计记录

审计结论：这篇应归入 volumetric nebula / IQ Clouds derivative / volume-or-LUT noise reference。它不是外部星云模型，视觉主体由 Clouds 风格的 3D fBm 密度、星点阈值和体积 alpha 累积生成。

教学手册中建议讲“云算法如何换语义”：`fbm` 叠加多层 3D 噪声，`map` 用 `0.01-p.y + 4*f` 得到云/星云密度，颜色在暖橙和深紫之间混合；`pow(abs(.95-f),26.0)` 从连续噪声中抽出稀疏亮点；`raymarch` 最多 130 步 front-to-back 累积体积。metadata 有 volume 和 musicstream；源码默认 `USE_3D_TEXTURE` 关闭时会用 2D texture LUT 模拟 3D 噪声，musicstream 未被 GLSL 读取。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并明确基于 IQ Clouds。教学书中应保留派生来源和许可，前端资源信息应把 musicstream 标为非核心视觉输入。
