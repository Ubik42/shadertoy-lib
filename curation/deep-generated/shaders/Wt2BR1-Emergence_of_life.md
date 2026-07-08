# Emergence of life

```yaml
id: Wt2BR1
name: Emergence of life
author: michael0884
source_url: https://www.shadertoy.com/view/Wt2BR1
local_folder: assets/love-top-1000/000206-Wt2BR1-Emergence_of_life
render_sample: artifacts/render-samples/Wt2BR1-Emergence_of_life.png
deep_status: reviewed_visual_and_code_emergent_life_particle_slime_fluid
```

## 视觉判断

截图是蓝色细胞/纹理状图案，斜向出现许多分叉和波纹，局部有黄绿色高亮，像反应扩散、黏菌路径和浅水高度场混在一起。它不是静态纹理，而是多 buffer 模拟的某个时间截面。

## 代码理解

这是 Common + Buffer A/B/C/D + Image 的状态模拟。Common 定义数据打包：把二维 offset/velocity 用 `PACK/UNPACK` 编进 float，从而在纹理通道中存局部位置 `X`、速度 `V` 和质量/密度 `M`。Buffer A 做保守质量搬运：对邻域内上一帧粒子分布积分，计算落入当前像素的质量、中心和速度，并把密度向目标值归一化。空格可重置初始条件。

Buffer B 计算动力：压力梯度来自邻近密度，速度场可算 div/curl；同时以当前速度方向为中心发散出 slime mold sensors，从 Buffer C 的平滑密度/速度中采样，并添加转向力。Buffer C 对 A 的状态做高斯平滑，输出平滑速度和密度。Buffer D 负责颜色/场的 normal advection，根据速度回溯采样上一帧颜色。Image 默认不是 3D heightmap，而是直接用密度 `r` 的三次方进入 `sin(vec4(1,2,3,4)*25*r^3)` 上色。

## 重写简介

一个粒子-流体-黏菌混合的多 buffer 生命涌现模拟。它把位置、速度和质量打包在纹理中，先保守搬运密度，再用压力梯度与 slime-mold 感知力更新速度，随后平滑密度并平流颜色，最终把密度场映射成蓝色有机纹理。

## 可复用技巧

- 复杂 2D 模拟可以把 position offset、velocity 和 mass 打包在 RGBA texture 中循环更新。
- 保守搬运时从邻域反向收集“会落入当前像素的质量”，比直接前向写入更适合 fragment shader。
- slime mold sensors 与压力/流体项混合，会产生比单一 CA 更有生命感的分叉纹理。

## 局限

- 参数很多，稳定性和视觉结果高度依赖分辨率、帧数和反馈初始化。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

复查日期：2026-07-03

已按源码再次确认：这条是粒子搬运、SPH-like 压力项、slime mold sensor 和颜色 advection 混合的多 buffer 生命涌现模拟。它不是单纯 reaction diffusion，也不是纯 CA；知识库里应归到“流体/黏菌/粒子状态打包”的交叉案例。

补充源码依据：

- Common 的 `PACK/UNPACK`、`ENCODE/DECODE` 把二维 offset/velocity 打进 float，说明它在普通 RGBA buffer 里模拟结构化状态。
- Buffer A 反向收集邻域分布落入当前像素的质量，做保守搬运和 `density_target` 归一化。
- Buffer B 读取四邻域压力梯度、div/curl，并按 `sense_num=12` 的扇形 sensor 从 Buffer C 采样，加入 slime-mold 转向力。
- Buffer C 平滑密度和速度；Buffer D 根据速度回溯采样颜色场，Space 会重置。
- Image 默认用密度 `r` 的三次方进入正弦调色；源码里也保留了 heightmap/3D 展示分支。

学习价值：

- 很适合讲解“fragment shader 如何实现保守搬运”。
- `PACK/UNPACK` 是本库后续做 shader 状态数据库时值得重点索引的技巧。
- 这条的视觉结果强依赖时间演化，单帧截图只能当作状态样本。

## 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张是蓝色浮雕状群体纹理，带黄绿色局部高亮和斜向分叉；它更像粒子/流体/黏菌反馈模拟的一个时间截面，不是静态噪声贴图。
- 分类结论：学习主章节“流体、粒子、反应扩散与元胞自动机”正确；视觉上可保留在“液体_黏液_凝胶/有机流体纹理”一侧，但知识库讲解必须强调状态打包、保守搬运和 slime mold sensor，而不是只讲材质表面。
- 源码证据：Common 的 `PACK/UNPACK`、`ENCODE/DECODE` 把二维 offset/velocity 打入 float；Buffer A 反向收集邻域质量并归一化到 `density_target`；Buffer B 计算压力梯度、`div`/`curl` 和 `sense_num=12` 的黏菌感知力；Buffer C 平滑速度/密度，Buffer D 做颜色/normal advection。
- 运行能力：依赖 keyboard、cubemap/texture 和多级反馈 buffer；Space/reset 与足够帧数会显著影响状态。后续前端预览应支持 settle 帧和重置键，而不是只抓单帧。
