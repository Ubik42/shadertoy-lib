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

## 简介

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

## 视觉理解

截图是色彩强烈的异星有机走廊。红色柱状/肉质结构从上下或两侧伸出，背景有蓝绿雾和强 bloom，通道向前延伸。表面有噪声 bump，像湿润的生物洞穴或外星飞船内部。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 负责真正的 raymarch。`distfunc` 先按 z 轴扭曲坐标，把平面走廊和重复柱体混合。走廊主体由 `planesDistance - abs(pos.y)` 控制上下边界，叠加高度贴图造成不平；柱体通过重复空间 `mod` 放置小球/椭球，尺寸随时间和 z 变化。`smin` 把走廊与柱体平滑融合，得到有机连接。

命中后，代码用噪声贴图做 heightmap/bumpmap，按高度和 mask 在绿蓝地面色与红色柱体之间混合。光照包含 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是三个半径递增的 5x5 blur pass，Image 再把原图和模糊结果按暗角混合，形成 bloom 和 vignette。

### 教学拆解建议

- 标签建议：多 pass、异星走廊、有机 SDF、噪声 bump、rim light、bloom blur chain、vignette。
- 教学中应把 Buffer A 的几何/材质和 B/C/D/Image 的后期流程分开。
- 可与 Biomine、Cloudy Shapes、后处理 bloom 章节互相索引。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个多 pass 异星有机走廊。主 pass 用扭曲坐标、平面走廊和重复柱体的 SDF 平滑融合生成隧道，再用噪声 bump、rim light、雾和红绿材质塑造湿润生物感；后续 blur 链和最终 bloom/暗角让画面更像发光的外星内部空间。

学习要点：
- Buffer A 的几何核心很直接：上下平面距离形成走廊，重复椭球柱体形成有机肋骨，`smin` 把两者融合成湿润外星内部。
- z 方向扭曲、分段旋转和纹理 heightmap 共同打破直管感，让走廊在空间和表面上都更像生物洞穴。
- 噪声 bump、材质 mask、近相机光、rim light、specular、雾和高度雾一起塑造红绿湿润表面；它不是单靠 SDF 几何成立。
- Buffer B/C/D 是半径递增 blur 链，Image pass 再用模糊图平方叠加 bloom，构成清楚的多 pass 后期模板。
- 教学上应把主渲染和后期分开：先理解走廊 SDF 与材质，再看 blur/bloom 如何强化强色彩氛围。

练习方向：
- 第一阶段做基础走廊 SDF。用 `planesDistance - abs(pos.y)` 控制上下平面通道厚度，再在重复空间加入椭球柱体，用 `smin` 调整柱体与墙面的有机融合半径。先输出白模距离和材质 mask。
- 第二阶段加入空间扭曲。按 z 做连续扭曲，再加入分段旋转或分段相位偏移，截图比较直管、平滑扭曲和分段打乱三种空间读感。走廊不应只是直管贴纹理。
- 第三阶段接表面 height/bump。用噪声纹理或程序噪声做 heightmap 改变墙体边界，再用 bumpmap 扰动法线；输出红色柱体 mask、蓝绿色墙体 mask、高度图和扰动法线。
- 第四阶段拆主 pass 光照。逐项打开近相机光、rim light、specular、高度雾和距离雾，确认湿润生物感来自材质/光照组合，而不是单纯几何复杂。
- 第五阶段整理颜色语义。分别调红色肋骨、蓝绿色墙面、暗部雾和高光颜色，观察外星内部空间的情绪如何由互补色、湿润高光和局部发光组成。
- 第六阶段搭 blur/bloom 链。建立三段递增 blur pass，把原图、低半径模糊、高半径模糊、平方 bloom 和 vignette 分层显示。后期链要和主渲染分开调。
- 第七阶段做依赖对照。替换噪声纹理、关闭 heightmap、关闭 bump、关闭 bloom，记录哪一层最影响有机表面。它的表面强依赖噪声纹理，不是纯函数无贴图洞穴。
- 第八阶段写模板边界。整理成“主 SDF + 纹理 height/bump + 光照雾 + 多 pass bloom”的异星走廊模板，和无贴图有机洞穴、真实生物内部建模分开。
- 增加 organic-corridor SDF inspector。显示上下平面通道、重复椭球柱体、z 扭曲、分段旋转、`smin` 融合半径和材质 mask。
- 做 texture-driven surface 面板。分别展示 heightmap、bumpmap、红色肋骨 mask、蓝绿墙体 mask、扰动法线和噪声纹理替换效果。
- 建 lighting/fog 分层。单独开关近相机光、rim light、specular、高度雾、距离雾、色彩语义和最终湿润有机表面。
- 做 blur-chain 后期图。显示 Buffer A 原图、B/C/D 三个递增半径 blur、平方 bloom、vignette 合成和关闭 bloom 的对照。
- 前端展示建议：提供 SDF corridor/column layer viewer、height-bump texture inspector、lighting/fog toggles、multi-pass blur-chain graph、texture-dependency compare 和“有机走廊多 pass 模板非无贴图真实洞穴生成”提示。

## 其他信息

### 可复用技巧

- 有机走廊可由“上下平面距离 + 重复椭球柱体 + 平滑并集”快速搭建。
- 将相机附近光源和 rim light 结合，能让窄走廊的表面轮廓更清晰。
- 三段模糊链再平方叠加，是简单但有效的 bloom 做法。

### 局限

- 贴图噪声对表面质感贡献较大，脱离通道资源后需要替换。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应放在“多 pass 后期 / 有机走廊 SDF”的案例里。Buffer A 的场景距离函数很直接：上下走廊来自 `planesDistance - abs(pos.y)`，生物柱来自重复空间中的缩放球体，二者通过 `smin(corridor, columns, 0.25)` 融合。坐标先按 z 扭曲/旋转，再按分段旋转 `floor(p2.z*2.0)*twist.y` 打乱柱子方向，走廊因此有扭转的异星内部感。

材质主要靠噪声资源塑造。`heightmap` 改变走廊边界，`bumpmap` 通过两组不同速度/尺度纹理叠加后进入 `doBumpMap`，最后用 mask `m` 在蓝绿色地面和红色柱体之间混合。光照不是复杂 PBR，而是近相机光、rim、specular、雾和高度雾的组合，目标是把湿润轮廓和强色彩推出来。

后期链值得单独讲。Buffer B/C/D 分别用 5x5 kernel 做 2、4、8 像素半径 blur，Image pass 再把原图和模糊图按 vignette 混合，并额外叠加 `texBlurred*texBlurred*0.5` 做 bloom。它是一个清楚的“主渲染 + 递增 blur + bloom 合成”的 Shadertoy 多 pass 模板。

### 质量审计记录

审计结论：这篇应归入 organic corridor SDF / texture-driven bump material / multi-pass bloom blur chain。它的主价值是把简单走廊几何、重复柱体和递增 blur 后期组合成强色彩异星空间。

教学手册中建议按 pass 组织：Buffer A 的 `distfunc` 先按 z 扭曲/旋转空间，走廊由 `planesDistance - abs(pos.y)` 加 heightmap 形成上下边界，柱体由重复空间中的缩放球体生成，再用 `smin(corridor, columns, 0.25)` 平滑融合；材质读取噪声纹理做 `heightmap` 和 `bumpmap`，用 mask `m` 在蓝绿地面与红色柱体间混合，并叠加 rim、近相机光、specular、雾和高度雾。Buffer B/C/D 是半径递增的 blur，Image pass 把原图与模糊图按 vignette 混合，并用 `texBlurred*texBlurred` 增强 bloom。

质量边界：源码未见明确许可证，且表面质感强依赖噪声纹理。它不是复杂场景布局或真实洞穴生成，而是“主 SDF + 纹理 bump + bloom 后期”的多 pass 模板；学习书中应把它和 Biomine 的无贴图函数材质区分。
