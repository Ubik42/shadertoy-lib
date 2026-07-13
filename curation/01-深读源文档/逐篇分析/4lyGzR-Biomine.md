# Biomine

```yaml
id: 4lyGzR
name: Biomine
author: Shane
source_url: https://www.shadertoy.com/view/4lyGzR
local_folder: assets/love-top-1000/000202-4lyGzR-Biomine
render_sample: artifacts/render-samples/4lyGzR-Biomine.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。

## 视觉理解

截图是红色半透明的有机矿洞或生物管道隧道。画面中既有像矿物晶洞的硬表面，也有像血管/肌腱一样的湿润管状结构，红色透光和蓝白高光让它像带流体的异星矿脉。

## 代码理解与教学拆解

### 当前代码阅读

作者注释里明确说它的基础是 gyroid surface。`path` 让相机和空间沿 z 轴弯曲前进，`map` 先把场景坐标减去这条路径，再构造一个由 `dot(cos(p*pi/2), sin(p.yzx*pi/2))` 得到的 gyroid 值。这个值同时参与两类对象：一类是生物管 `bio`，另一类是隧道墙 `tun`。`objID` 区分射线命中的是墙面还是 biotube。

材质完全是函数式的，没有外部纹理。墙面使用高频 noise 和 `cellTile` 做粗糙矿洞 bump；生物管用 cellular tile 叠加正弦扰动，形成血管/筋膜感。`thickness` 沿反法线方向采样，给生物管增加便宜的透光/次表面散射；又用 `eMap` 做假反射和折射，增强湿润流体感。整体光照包括 AO、衰减、Fresnel、specular 和红色 translucency。

### 教学拆解建议

- 标签建议：gyroid、隐式曲面、异星矿洞、生物管、函数 bump、cheap SSS、假反射折射。
- 教学中应把 `objID` 作为核心：同一 map 产生两类表面，然后走不同材质。
- 可与洞穴、血管、organic tunnel、procedural cellular material 案例建立索引。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：空间重复、镜像、折叠与分形距离估计、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。

学习要点：
- 这条用 gyroid 隐式场同时支撑矿洞墙和生物管，关键是同一距离场分流出两种材质身份。
- `path(p.z)` 让相机与空间沿弯曲隧道前进，gyroid 只是在局部坐标里生成周期结构。
- `objID` 区分墙面和 biotube，后续 bump、颜色、透光和反射折射都按对象身份分支。
- 墙面使用高频 noise 与 `cellTile` 做矿物粗糙 bump，生物管使用 cellular tile 和正弦扰动做筋膜纹理。
- `thickness` 反法线采样、`eMap` 假反射/折射和 Fresnel 共同制造红色湿润半透明感。

练习方向：
- 先单独实现 `path(p.z)` 式的弯曲隧道相机和空间变换，让射线进入一个会随深度转向的洞穴。确认路径正确后再叠加 gyroid，否则很难判断空间感来自通道弯曲还是来自表面纹理。
- 只画 gyroid 标量场，并用类似 `dot(cos(...), sin(...))` 的三角函数组合生成周期隐式表面。先用阈值切出墙体，观察它如何天然产生连通、洞穿、类似矿脉/骨架的拓扑结构。
- 将同一个 gyroid 值拆成墙体和生物管两类距离，输出 `objID` 调试色。这里的学习重点是“一个标量场可以被不同阈值和偏移解释成多个对象”，而不是把每个物体都从零写一个 SDF。
- 给墙体和生物管分别写两套 bump：墙体用硬质、碎裂、矿物感的高频扰动；生物管用更连续、更湿润的 cellular 或条带扰动。对比两者在法线、粗糙度和高光上的差异，理解材质层如何改变同一几何的观感。
- 实现反法线 thickness 采样，并只在生物管材质上加入红色透光。这个 cheap SSS 近似可以用少量反向采样估计厚薄，让薄处更亮更红，但它只是局部视觉技巧，不能等价于真实次表面散射。
- 逐个打开 fake reflection、fake refraction、Fresnel 和 translucency，记录异星有机矿洞感如何形成。特别要区分“玻璃/液体般的折射暗示”和真实折射路径追踪之间的差距，这有助于以后复用到游戏 VFX 或概念场景时控制成本。
- 增加 gyroid field viewer。显示原始 gyroid 值、bio 阈值、tun 阈值、组合距离和 `objID`，解释同一标量场如何分裂成墙和生物管。
- 做路径局部坐标面板。世界坐标、减去 `path(z)` 后坐标、局部 gyroid 坐标和相机前进方向并排，避免把通道弯曲误读成 gyroid 本身。
- 建材质分支剥离。墙体 noise/cellTile bump、生物管 cellular/正弦 bump、thickness、Fresnel、fake reflection/refraction 分层输出。
- 做 cheap SSS 边界测试。不同反法线采样距离、不同厚度阈值、关闭/开启透光三组对比，标明它是视觉近似。
- 前端展示建议：提供 gyroid split inspector、objID material debugger、thickness heatmap、fake-refraction toggles、organic/mineral material compare 和“函数材质无贴图”提示。

## 其他信息

### 可复用技巧

- Gyroid 值既能当隐式表面，也能通过 smooth min/max 分裂成墙体和管道两种对象。
- `thickness` 这种沿法线反方向采样的便宜 SSS 很适合红色生物组织。
- 函数式 cellular bump 加环境映射，可以在无贴图条件下做出湿润复杂表面。

### 局限

- 视觉方向强烈偏异星有机矿洞，泛化为别的洞穴题材需要重调色彩和材质。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应作为“gyroid 隐式曲面 / 生物材质合成”的案例。作者注释说得很清楚：场景主要是组合几个 gyroid surface 并给它们分配 ID。`map` 先用 `path(p.z)` 把空间绕进弯曲隧道，再用 `dot(cos(p*pi/2), sin(p.yzx*pi/2)) + 1` 生成周期 gyroid 值。`bio` 是内部生物管 lattice，`tun` 是从负空间和中心圆柱中组合出的矿洞墙，两者用 `objID` 区分。

材质层是这条真正的亮点。墙体用高频 noise 和二阶 `cellTile` 做粗糙矿洞 bump；生物管则用 cellular tile 加正弦扰动做血管/筋膜覆盖。`doBumpMap` 完全基于函数采样，没有外部贴图。这样它能在无纹理条件下同时表现矿物硬表面和湿润软组织。

透光/液体感来自一组便宜近似。`thickness` 沿反法线方向采样，估计红色组织的厚度并生成 translucency；生物管再用反射和折射方向索引 `eMap`，假装有流体反射/折射。它不物理精确，但很适合教学“如何用隐式场 + 对象 ID + 函数材质做强风格场景”。

### 质量审计记录

审计结论：这篇应归入 gyroid implicit tunnel / organic-mineral material split / cheap translucency and fake refraction。它用一个周期隐式场同时支撑矿洞墙和生物管，是讲 `objID` 材质分流的好案例。

教学手册中建议把 `map` 作为核心入口：先用 `path(p.z)` 把空间绕进弯曲隧道，再用 `dot(cos(p*pi/2), sin(p.yzx*pi/2)) + 1` 得到 gyroid 值；`bio` 在这个值上加入时间扰动形成生物管，`tun` 用负空间、中心圆柱和 smooth maximum 形成矿洞墙，`objID = step(tun,bio)` 决定后续走墙面还是 biotube 材质。墙面使用 noise 与二阶 `cellTile` 做矿物 bump，生物管使用 cellular tile 与正弦扰动做筋膜纹理；`thickness` 沿反法线采样提供红色透光，`eMap` 用反射/折射方向索引函数环境来模拟湿润流体感。

质量边界：源码未见明确许可证，也没有外部纹理，材质全部由函数生成。反射、折射和 SSS 都是廉价视觉近似；学习书中应把它作为异星有机矿洞风格案例，而不是物理透明材质或真实流体管道。
