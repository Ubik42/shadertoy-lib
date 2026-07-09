# [2TC 15] Mystery Mountains

```yaml
id: llsGW7
name: "[2TC 15] Mystery Mountains"
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/llsGW7
local_folder: assets/love-top-1000/000458-llsGW7-_2TC_15_Mystery_Mountains
render_sample: artifacts/render-samples/llsGW7-_2TC_15_Mystery_Mountains.png
deep_status: reviewed_visual_and_code_tiny_texture_heightfield_mountain_quality
```

## 视觉判断

截图是层层叠叠的山脉剪影，前景深蓝黑，中远景逐渐变成青蓝和浅灰，右侧强光把远山冲成雾白。画面没有细小材质，但空间层次很强，像中国山水/雾中高山的程序化版本。

## 代码理解

这是 259 字符挑战风格的极短 shader。核心宏 `F` 对同一张纹理做不同频率/幅度采样，循环里不断推进 `p += d`，把纹理高度层当作山体高度。`t = F F F F F F` 把 6 层频率叠起来，`if(t.x > p.y*.007+1.3) break` 相当于沿视线撞到高度场。

颜色也被压缩在循环中：`c = 1. + d.x - t*i; c.z -= .1`，随着步进深度 `i` 变化得到远近层次和蓝色通道差异。

## 重写简介

一个极限压缩的程序化山脉 shader。它用多频纹理采样近似高度场，在单个循环中同时完成视线推进、山体命中和颜色层次，最终得到雾化的多层山脉剪影。

## 可复用技巧

- 多频纹理高度可以快速伪造连绵山脊。
- 步进深度天然可转成雾化和远近明暗。
- 极短 shader 适合学习“最小可行视觉结构”，不适合直接扩展维护。

## 局限

- 几乎没有可读命名，真正理解要把宏展开看。
- 依赖纹理输入，不是纯数学山体。
- 没有地表材质、相机控制或真实光照。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、missing musicstream、2TC 极短代码、山脉/雾化主题和 preview capability gap；需要区分视觉依赖和观看语境。
- Pass / 状态结构：单 Image pass，源码只有 468 字符。宏 `F` 连续对 `iChannel0` 做多频采样并累加到 `t`，循环里 `p += d` 做固定步进，`if(t.x > p.y*.007+1.3) break` 把纹理高度当山体命中条件；颜色 `c = 1. + d.x - t*i` 直接用步进深度和高度层叠出蓝灰远山。
- 资源判断：`iChannel0` 纹理是视觉必需输入；外部 musicstream ch1 在 `shader.json` 中声明，但源码没有采样 `iChannel1`，不参与山体或色彩。
- 当前预览问题：静帧可信；外部音频缺口不影响画面复查，真正的复现风险是极短代码可读性和纹理依赖。
- 后续排查动作：保存宏展开版，导出不同纹理/步数下的山脊对照；知识库拆“tiny height-field raymarch”“texture octave macro compression”“depth-as-mountain-fog coloring”三个条目。

## 质量审计记录

这篇应归到“极短代码 / 纹理高度场山脉 / 深度雾化构图”。它不是完整地形系统，也没有真实光照、法线和材质；画面的山脊层次来自纹理高度场和步进深度映射。教学价值在于极小代码如何保留“山体剪影、远近层次、雾化颜色”三个必要结构。

源码只有一个 Image pass。宏 `F` 每次对 `iChannel0` 以不同频率采样并让 `s+=s`，`t = F F F F F F` 等于把 6 层纹理高度累加；循环中 `p += d` 固定推进，`if(t.x > p.y*.007+1.3) break` 把高度场当成命中条件。颜色 `c = 1. + d.x - t*i; c.z -= .1` 直接绑定步进深度和高度，使远山变浅、近山变暗。

资源审计上，`meta.json` 声明了 `musicstream` 通道，但源码没有采样 `iChannel1`，所以当前本地无音频不影响画面复现；真正必需的是噪声/纹理通道 `iChannel0`。源码没有标准许可证声明，适合学习压缩技巧和视觉结构，不适合直接作为可复用库代码。
