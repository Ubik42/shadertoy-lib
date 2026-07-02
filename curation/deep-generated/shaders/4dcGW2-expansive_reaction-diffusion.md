# Expansive Reaction-Diffusion

```yaml
id: 4dcGW2
name: expansive reaction-diffusion
author: Flexi
source_url: https://www.shadertoy.com/view/4dcGW2
local_folder: assets/love-top-1000/000954-4dcGW2-_expansive_reaction-diffusion
render_sample: artifacts/render-samples/4dcGW2-_expansive_reaction-diffusion.png
deep_status: reviewed_code_visual_inconclusive
```

## 视觉判断

本地截图不可信：当前 renderer 输出基本是一整块蓝色，说明 buffer 初始化、反馈链、等待时间或媒体映射没有复现出 Shadertoy 上应有的反应扩散图案。

这个条目必须优先按代码理解，后续需要单独修本地渲染验证。缩略图/线上截图应补充为视觉证据。

## 代码理解

这是多 buffer feedback shader，不是普通单 pass 图案：

- Buffer A 是主 reaction-diffusion loop。
- Buffer B 是水平 9-tap Gaussian blur。
- Buffer C 是垂直 9-tap Gaussian blur。
- Buffer D 目前注释说 not used yet，但参与反馈通道布局。
- Image pass 根据 buffer 梯度做最终着色和假光照。

Buffer A 读取模糊后的通道，计算梯度 `dx/dy`，用梯度偏移采样位置产生 morphological expansion，再对红色等通道做类似 Turing pattern 的 reaction-diffusion 更新。噪声纹理负责持续扰动和初始化。

## 重写简介

一个多 buffer 反应扩散系统。它把扩散拆成水平和垂直两个 Gaussian blur pass，再在主反馈 pass 中读取模糊场梯度，用形态扩张和差分反应更新多个通道，最后在 Image pass 中根据梯度和状态场做着色。它的价值在于“反馈模拟管线”，不是静态纹理生成。

## 可复用技巧

- 大半径扩散可拆成 separable blur：水平一次、垂直一次。
- 反应扩散状态适合放在 buffer 中跨帧保存。
- 梯度场不只用于法线，也能用来推开/扩张图案。
- 多通道状态可以同时保存几套扩散量。

## 局限和待修

- 当前本地截图失败，不能据此总结视觉效果。
- 需要检查 Shadertoy buffer 执行顺序、初始帧、纹理 noise 和等待帧数。
- 这是后续 renderer 验证的重点样本。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_visual_inconclusive`、多 pass feedback、Top 200 复杂模拟价值和蓝屏预览；需要把失败归因落到渲染流程，而不是视觉内容。
- Pass / 状态结构：Buffer B 是水平 9-tap Gaussian blur，Buffer C 是垂直 9-tap Gaussian blur；Buffer A 读取自身、Buffer C 和噪声纹理，基于模糊场 `dx/dy` 做梯度偏移 `uv_red`，再执行带随机扰动的 reaction-diffusion 更新；Buffer D 当前基本是布局占位；Image 读取状态和模糊梯度，做位移、高光和最终着色。
- 资源判断：没有模型资源，也没有音频资源；唯一外部输入是噪声 2D 纹理。核心资产是跨帧 feedback 状态和可分离 blur 链。
- 当前预览问题：单帧或短 settle 很容易只显示初始蓝场；需要确认 Buffer B/C 在每帧读取的是上一阶段正确结果，并等待反应扩散图案生长。
- 后续排查动作：增加 simulation settle 帧数和中间 pass 导出，分别保存 Buffer A 状态、Buffer B/C blur 和 Image；知识库拆“separable blur 扩散”“梯度驱动形态扩张”“多通道 Turing 更新”三个条目。
