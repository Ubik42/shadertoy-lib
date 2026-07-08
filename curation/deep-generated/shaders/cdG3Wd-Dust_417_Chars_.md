# Dust [417 Chars]

```yaml
id: cdG3Wd
name: Dust [417 Chars]
author: Xor
source_url: https://www.shadertoy.com/view/cdG3Wd
local_folder: assets/love-top-1000/000294-cdG3Wd-Dust_417_Chars_
thumbnail: assets/love-top-1000/000294-cdG3Wd-Dust_417_Chars_/thumbnail.jpg
render_sample: artifacts/render-samples/cdG3Wd-Dust_417_Chars_.png
deep_status: reviewed_visual_and_code_codegolf_dust_volume_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一个高反差、强噪点、带轻微色散的黑白废墟/室内空间。左上大面积过曝，右侧和下方压黑，画面里有重复盒体、断裂建筑、平台和柱状结构的暗示。它像一张低清摄影或胶片扫描，空气中充满颗粒尘埃，体积光把场景冲成粗粝的明暗块。

这个效果的重点不是几何可读性，而是“尘埃中的空间感”。很多结构只是重复盒分形和体积累积带来的错觉，风格上的噪声、抖动和色差是作品有意保留的 code-golf 气质。

## 代码理解

这个 shader 的重点是极限压缩。Common 定义了旋转矩阵宏 `R`、缩写版 `mainImage` 宏 `M` 和贴图读取宏 `T`，把常用样板代码压到很短。Image pass 只负责 `O = T`，也就是把 Buffer A 的结果显示出来；真正的体积效果全在 Buffer A。

Buffer A 的相机也写得很短：`d = vec3(I+I,r)-r` 从屏幕坐标和分辨率构造朝向，`p = iTime/r/.3-6.` 同时作为相机位置/起点，随后用 `d.yz *= R-.3` 把镜头向下俯一点。这里的代码不追求清晰变量名，而是用最短表达式完成相机、时间推进和旋转。

主体 raymarch 外层约 100 次。每步把 `p` 沿 `d` 前进，再进入一个内层分形距离估计：`i` 从 100 逐级乘 `.4` 缩小，`mod(v,i+i)-i` 把空间折进重复 cell，`abs` 让盒体对称，`min/max` 组合出重复盒子/建筑残骸状的距离。这个距离场不是精确建筑模型，但足够提供废墟轮廓和遮挡节奏。

最有意思的是作者注释里的 dust trick：在 100 次正常 raymarch 后，把 ray 位置随机拉回到“相机与交点之间”的某个点，随机量来自 `iChannel1` 噪声纹理；然后把 ray direction 设成 `vec3(1,1,1)` 继续 march。这样最终深度/亮度不只来自表面命中，也来自沿相机到命中点之间随机抽到的尘埃位置，于是出现了颗粒状体积光。

最后 `O.rg = T.gb` 把上一帧/当前 buffer 的通道错开，形成基本色差。Image pass 读取 Buffer A；metadata 里的 musicstream 挂在 Image ch1，但当前 Image 代码没有采样它，视觉核心依赖的是 feedback buffer 和噪声纹理。

## 重写简介

一个把体积光、重复盒分形、随机尘埃采样和色散压缩进极短代码的 shader。Common 用宏压缩样板，Buffer A 在重复盒距离场中 raymarch，并在命中后把采样点随机拉回相机路径制造 dust 体积分布，Image pass 只显示反馈结果。最终画面像一张高噪点、高对比的体积光废墟照片。

## 教学拆解

建议按五层阅读：

1. 先把 Common 的宏展开。`M` 是 `mainImage` 壳，`R` 是旋转矩阵，`T` 是读取 `iChannel0`。
2. 再读相机。`d`、`p`、`c` 同时承担方向、位置和相机备份，变量复用是 code golf 的主要压缩手段。
3. 再读内层重复盒距离。`mod/abs/min/max` 用很短表达式制造建筑废墟感。
4. 再读 dust trick。命中后用噪声把位置拉回相机路径，再换方向继续 march，这是“尘埃体积感”的核心。
5. 最后读 feedback 和色差。Buffer A 产出画面，Image 只是显示；通道错位给低清颗粒画面增加摄影瑕疵。

练习时可以先把源码按变量展开重写成可读版；再关掉随机拉回那一行，观察画面会如何变成普通重复盒 raymarch；最后切换注释里的静态噪声/动画噪声版本，比较尘埃稳定性。

## 可复用技巧

- 在极简 shader 里，宏可以把 `mainImage`、resolution、texture sample 全部缩成短符号。
- 用 `mod` 和 `abs` 重复折叠空间，可以用很少代码生成复杂建筑/盒体结构。
- 第一次 march 中用随机贴图把点拉回相机方向，是一种低成本的尘埃体积分布技巧。
- 反馈 buffer 可以承接主要渲染结果，Image pass 只做显示和轻量后处理。

## 局限

- 为了字符数牺牲了可读性，很多变量语义只能靠执行路径和注释反推。
- 画面是高度风格化的噪声/体积光，不适合需要稳定几何语义的场景。
- 本地截图有强烈低清颗粒感，这是作品风格的一部分，不是渲染错误。
- musicstream 没有参与当前视觉计算；缺音频不影响核心效果判断。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：P0 来自 Top 200、musicstream 缺口、Buffer A feedback 和 417 字符 code-golf 技术价值；需要区分音频缺口与核心渲染资源。
- Pass / 状态结构：Common 用宏缩短 `mainImage`、resolution 和 texture 读取；Buffer A 是主体，读取自身 feedback 和 ch1 噪声纹理，在重复盒分形场中做短代码 raymarch、尘埃采样、亮度累积和色差；Image pass 只显示 Buffer A，musicstream 挂在 Image ch1 但源码没有读取。
- 资源判断：没有模型资源；ch1 是 2D 噪声纹理，ch0 是 feedback buffer。SoundCloud musicstream 是伴随音乐，不参与当前 GLSL 计算。
- 教学定位：code-golf 体积光案例，重点是宏压缩、重复盒距离场、随机拉回相机路径制造 dust、以及 feedback 显示链路。
- 当前预览问题：截图可作为风格样本；由于是 code-golf 和 feedback 结构，短 settle 下噪声/颗粒会更明显，但这不等于渲染失败。
- 后续排查动作：拆“code-golf 宏压缩模式”“重复盒分形体积感”“噪声贴图拉回相机方向制造 dust”三个条目；预览端可增加多帧累积对比。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为 code-golf 体积尘埃案例进入教学手册；musicstream 缺口不应继续阻塞视觉学习。
- 技术定位：核心不是建筑建模，而是极短代码里的“重复盒距离场 + 随机相机路径回拉 + feedback 色差”。Common 的 `M/R/T` 宏压缩样板，Buffer A 完成主体 raymarch，Image 只读取 Buffer A。
- 运行依赖判断：视觉路径依赖 Buffer A 自反馈和 `iChannel1` 噪声纹理；SoundCloud `musicstream` 只出现在 metadata，不被当前 GLSL 采样。缺失音乐不会影响 dust trick、重复盒分形或色差分析。
- 预览风险：高噪点、低清颗粒和强过曝是作品风格的一部分。前端说明应避免把短 settle 的颗粒误标成渲染失败，并可展示“关闭随机回拉前后”的对比。
- 教学练习：把 Common 宏手工展开成可读版本；注释掉 `p += (c-p)/exp(texture(iChannel1,...))` 观察普通重复盒 raymarch；固定噪声采样坐标比较静态尘埃和动画尘埃；移除 `O.rg = T.gb` 对比色差反馈的贡献。
