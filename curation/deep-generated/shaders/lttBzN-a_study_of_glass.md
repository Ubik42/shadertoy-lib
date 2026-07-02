# a study of glass

```yaml
id: lttBzN
name: a study of glass
author: mrange
source_url: https://www.shadertoy.com/view/lttBzN
local_folder: assets/love-top-1000/000170-lttBzN-a_study_of_glass
render_sample: artifacts/render-samples/lttBzN-a_study_of_glass.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图几乎是白色背景里的低对比玻璃形体，中央有淡淡的圆形折射/反射痕迹。它不是黑屏，而是一个高亮、低对比的玻璃研究场景，当前时间点处于淡入/淡出或透明度很高的阶段。

## 代码理解

单 Image pass，声明了 musicstream 输入但图像代码主要自足。核心是 9 个 `PERIODTIME=25` 秒的场景周期，`distanceField` 根据 `PERIOD` 在多个 impulse 之间切换：圆角立方体包球、重复小球挖空、mandelbulb 切割、bubble field 等。每个 impulse 不只返回距离，还输出 `col/ref/trans/absorb`，也就是颜色、反射率、透射率和 Beer 吸收。

`render` 最多 `MAX_BOUNCES=8` 次折反射。每次 raymarch 时用 `dmod=inside?-1:1` 支持从物体内部向外 marching；命中后计算 Fresnel，把反射 `ref` 提高、透射 `trans` 降低。若在物体内部，使用 `beer = exp(-absorb*t)` 做吸收，并在 `reflect`/`refract` 之间更新 `inside` 状态。未命中时采样 procedural sky。最后按周期前后 `FADETIME=4` 秒混到白色，形成不同玻璃实验的切换。

## 重写简介

一个多阶段玻璃折射研究 shader。它把不同 SDF impulse 作为周期性实验对象，在 raymarch 循环中追踪反射、折射、Fresnel、透射和 Beer-Lambert 吸收，展示透明物体内部结构与环境折射。

## 可复用技巧

- 距离函数可以同时返回材质参数，方便折射 raymarch 在命中点直接获取透射/吸收。
- `inside` 状态配合 `dmod=-1` 是处理透明物体内部 marching 的关键。
- Beer 吸收 `exp(-absorb*t)` 能让玻璃厚度和颜色相关联。
- 用周期切换多个 impulse，是整理材质实验合集的简单框架。

## 局限

- 当前本地截图接近白色，单帧不易观察所有玻璃阶段。
- 折射边界处作者也标注仍有 artifact，`mint/minstep` 需要谨慎调。
- 代码是学习型 glass study，物理正确性和视觉稳定性仍有折中。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 complex-technique、musicstream missing-media 和 preview-capability-gap；需要区分玻璃渲染主体与音乐通道缺口。
- Pass / 状态结构：单 Image pass，声明 SoundCloud musicstream 输入 `https://soundcloud.com/levipatel/as-she-passes`。图像渲染主体不依赖模型、贴图、视频、volume 或反馈 buffer。
- 核心算法：`PERIODTIME=25`，`PERIOD` 在 9 个玻璃实验阶段之间切换；`distanceField()` 调用多个 impulse，距离函数同时输出 `col/ref/trans/absorb`。`render()` 最多 `MAX_BOUNCES=8`，用 `inside` 与 `dmod=-1` 处理透明物体内部 marching，并在出入介质时做 Fresnel、reflect/refract 和 Beer-Lambert `exp(-absorb*t)` 吸收。
- 资源判断：缺失的是 musicstream 音频，不是 shader 源码或视觉资源。视觉主体是纯程序 glass/raymarching，可继续纳入知识库分析；前端应把它标成“视觉可分析，音频缺失”。
- 当前预览问题：单帧可能处于 white fade 或透明度很高的阶段，缩略图容易误判成空白；应允许跳到多个时间点抓图，覆盖不同 impulse。
- 知识库用途：适合作为“透明介质 inside marching”“SDF 返回材质参数”“Beer 吸收玻璃厚度”“多阶段材质实验合集”的案例。
