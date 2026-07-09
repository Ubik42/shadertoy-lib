# Alien corridor

```yaml
id: 4slyRs
name: Alien corridor
author: zguerrero
source_url: https://www.shadertoy.com/view/4slyRs
local_folder: assets/love-top-1000/000201-4slyRs-Alien_corridor
render_sample: artifacts/render-samples/4slyRs-Alien_corridor.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是色彩强烈的异星有机走廊。红色柱状/肉质结构从上下或两侧伸出，背景有蓝绿雾和强 bloom，通道向前延伸。表面有噪声 bump，像湿润的生物洞穴或外星飞船内部。

## 代码理解

Buffer A 负责真正的 raymarch。`distfunc` 先按 z 轴扭曲坐标，把平面走廊和重复柱体混合。走廊主体由 `planesDistance - abs(pos.y)` 控制上下边界，叠加高度贴图造成不平；柱体通过重复空间 `mod` 放置小球/椭球，尺寸随时间和 z 变化。`smin` 把走廊与柱体平滑融合，得到有机连接。

命中后，代码用噪声贴图做 heightmap/bumpmap，按高度和 mask 在绿蓝地面色与红色柱体之间混合。光照包含 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是三个半径递增的 5x5 blur pass，Image 再把原图和模糊结果按暗角混合，形成 bloom 和 vignette。

## 重写简介

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

## 可复用技巧

- 有机走廊可由“上下平面距离 + 重复椭球柱体 + 平滑并集”快速搭建。
- 将相机附近光源和 rim light 结合，能让窄走廊的表面轮廓更清晰。
- 三段模糊链再平方叠加，是简单但有效的 bloom 做法。

## 局限

- 贴图噪声对表面质感贡献较大，脱离通道资源后需要替换。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应放在“多 pass 后期 / 有机走廊 SDF”的案例里。Buffer A 的场景距离函数很直接：上下走廊来自 `planesDistance - abs(pos.y)`，生物柱来自重复空间中的缩放球体，二者通过 `smin(corridor, columns, 0.25)` 融合。坐标先按 z 扭曲/旋转，再按分段旋转 `floor(p2.z*2.0)*twist.y` 打乱柱子方向，走廊因此有扭转的异星内部感。

材质主要靠噪声资源塑造。`heightmap` 改变走廊边界，`bumpmap` 通过两组不同速度/尺度纹理叠加后进入 `doBumpMap`，最后用 mask `m` 在蓝绿色地面和红色柱体之间混合。光照不是复杂 PBR，而是近相机光、rim、specular、雾和高度雾的组合，目标是把湿润轮廓和强色彩推出来。

后期链值得单独讲。Buffer B/C/D 分别用 5x5 kernel 做 2、4、8 像素半径 blur，Image pass 再把原图和模糊图按 vignette 混合，并额外叠加 `texBlurred*texBlurred*0.5` 做 bloom。它是一个清楚的“主渲染 + 递增 blur + bloom 合成”的 Shadertoy 多 pass 模板。

## 后续复查重点

- 标签建议：多 pass、异星走廊、有机 SDF、噪声 bump、rim light、bloom blur chain、vignette。
- 教学中应把 Buffer A 的几何/材质和 B/C/D/Image 的后期流程分开。
- 可与 Biomine、Cloudy Shapes、后处理 bloom 章节互相索引。

## 质量审计记录

审计结论：这篇应归入 organic corridor SDF / texture-driven bump material / multi-pass bloom blur chain。它的主价值是把简单走廊几何、重复柱体和递增 blur 后期组合成强色彩异星空间。

教学手册中建议按 pass 组织：Buffer A 的 `distfunc` 先按 z 扭曲/旋转空间，走廊由 `planesDistance - abs(pos.y)` 加 heightmap 形成上下边界，柱体由重复空间中的缩放球体生成，再用 `smin(corridor, columns, 0.25)` 平滑融合；材质读取噪声纹理做 `heightmap` 和 `bumpmap`，用 mask `m` 在蓝绿地面与红色柱体间混合，并叠加 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是半径递增的 blur，Image pass 把原图与模糊图按 vignette 混合，并用 `texBlurred*texBlurred` 增强 bloom。

质量边界：源码未见明确许可证，且表面质感强依赖噪声纹理。它不是复杂场景布局或真实洞穴生成，而是“主 SDF + 纹理 bump + bloom 后期”的多 pass 模板；学习书中应把它和 Biomine 的无贴图函数材质区分。
