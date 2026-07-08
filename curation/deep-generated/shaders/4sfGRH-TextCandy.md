# TextCandy

```yaml
id: 4sfGRH
name: TextCandy
author: CPU
source_url: https://www.shadertoy.com/view/4sfGRH
local_folder: assets/love-top-1000/000164-4sfGRH-TextCandy
render_sample: artifacts/render-samples/4sfGRH-TextCandy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图显示蓝底上的大号 `CPU` 字样，字形像果冻/糖块，有边缘厚度和轻微立体感。源码还包含随时间切换的火焰、扭曲和体积光阶段，本地截图捕捉到的是其中一个较简洁阶段。

## 代码理解

单 Image pass。`cpu(p)` 用三个字符格绘制 C/P/U：`r` 是矩形距离，`rr` 是圆角矩形距离，通过 `min/max` 布尔组合得到三个字母。`dp` 和 `pw` 控制边缘硬度与厚度。

`main_` 是 55 秒循环的关键帧控制器，把 `vr1..vr10` 和颜色 `co` 在多个 5 秒阶段之间插值。它控制缩放、透视、颜色、火焰显隐、体积背景和字形边缘参数。`flx` 用 3D value noise fBm 和调色向量生成流动纹理；`sk` 给文字做水平折线扭曲。

主函数先加入微小镜头抖动和镜头透视缩放，再调用 `cpu` 得到字形 mask；通过邻域差分估计字形法线，做简单光照和边缘高光。随后用字形法线扰动后的坐标采样 `flx`，形成糖果/火焰质感。末尾还有 64 步体积循环，沿视线穿过噪声球壳，按时间参数叠加橙蓝火焰或烟雾背景。

## 重写简介

一个文字特效 shader。它用圆角矩形布尔组合画出 CPU 字样，再通过关键帧参数、噪声纹理、法线差分和体积循环做出糖果、火焰与扭曲过渡。

## 可复用技巧

- 字母可用少量 SDF primitive 手写，适合 logo 和短词特效。
- 对 2D 字形 mask 做邻域差分可以得到伪法线，从而加立体光照。
- 把时间轴拆成阶段参数控制器，比在主绘制逻辑里到处写时间分支更清晰。

## 局限

- 字体只手写了 `CPU` 三个字母，复用到任意文本需要重建字形系统。
- 时间阶段很多，单张截图只能代表某一瞬间效果。

## 二次复查记录

这条应放进“Logo/文字特效：手写 SDF 字形、伪法线与时间轴包装”章节。它不是通用字体渲染器，而是把 `CPU` 三个字母拆成圆角矩形和矩形布尔组合，`cpu(p)` 输出字形 mask，`dp` 和 `pw` 控制边缘硬度与厚度。

`main_` 是它比普通文字 SDF 更有价值的地方：55 秒循环被拆成多段 `vr1..vr10` 参数插值，统一驱动缩放、透视、扭曲、颜色、火焰、体积背景和边缘形态。这样主渲染逻辑不需要散落大量时间分支，文字效果可以像 motion design 时间轴一样被调度。

材质层由三部分组成：先对 `cpu` 做邻域差分得到伪法线，再用 `flx` 的 3D value noise fBm 做糖果/火焰纹理，最后用 64 步体积循环叠加烟雾或火焰背景。手册中适合强调“短文字 logo 可手写字形，但完整作品的质感来自时间控制、法线和背景体积共同作用”。

## 后续复查重点

- 标签建议：text SDF、logo shader、rounded rectangle、pseudo normal、timeline control、volumetric flame。
- 手册中建议把 `cpu mask -> normal -> flx material -> volume background` 画成层级图。
- 前端可提示“只支持 CPU 字样”，避免被误解成任意中文/英文字体系统。
