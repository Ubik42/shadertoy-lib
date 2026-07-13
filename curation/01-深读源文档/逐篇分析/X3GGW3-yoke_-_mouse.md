# yoke 枷锁 - mouse

```yaml
id: X3GGW3
name: yoke 枷锁 - mouse
author: shadertoyjiang
source_url: https://www.shadertoy.com/view/X3GGW3
local_folder: assets/love-top-1000/000121-X3GGW3-yoke_-_mouse
thumbnail: assets/love-top-1000/000121-X3GGW3-yoke_-_mouse/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_polyhedral_braided_yoke_mouse_modes_deep
```

## 简介

yoke 枷锁 - mouse 是一个交互式多面体编织链 SDF shader。它用正二十面体/十二面体对称平面把空间折到基本域，在折叠后的局部边线坐标中生成 braid、chain 和表面条纹，再用 raymarch、软阴影和 Phong 高光渲染成青绿色编织枷锁包裹橙色多面体核心。鼠标模式用于查看不同分区和显示状态。它的学习价值在于展示复杂装饰几何可以由“对称折叠 + 局部曲线坐标 + 程序绳索”组合出来。

## 视觉理解

画面中心是一个带多面体橙粉色核心的球状枷锁/编织链结构，青绿色绳索在多面体边线上交错缠绕，背景是灰色反演分形花纹。右下角有一个绿色圆形鼠标交互区，用来切换不同分区/显示模式。

这个案例适合学习“多面体对称折叠 + 边线局部坐标 + 编织绳 SDF”的组合。它比普通 SDF primitive 更复杂：先把空间折到正二十面体/十二面体对称区域，再在局部边线上放 braid/chain，最后用鼠标模式展示不同分区和材质变化。

原始标签包括：mouse, sdf, line, color, rotate, distance, icosahedron, dodecahedron, skin, brush, 20, rust, chain, rope, 12, braid, siege, yoke。

原始描述线索：yoke编织辫链交 Mouse over round spots to see all partitions

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部纹理。代码里有中文注释，结构分成背景、链/辫子距离、正二十面体折叠、鼠标模式、raymarch 与 Phong 光照。

- GLSL 行数：277
- GLSL 字节数：8600
- 主要函数名：`bk`, `braid`, `braid3`, `braidx`, `dlian`, `drawms`, `mainImage`, `map`, `sd12`, `softshadow`, `txb`
- 关键技术：polyhedral symmetry folding、icosahedron/dodecahedron local frames、braid SDF、torus-link chain SDF、mouse mode grid、fractal background、soft shadow、Phong-like shading

### 鼠标模式

`mri = ivec3(iMouse.xyz / iResolution * 4.)` 把鼠标位置分到 4x4 区域，`mri.z = mri.y*4 + mri.x` 作为模式号。`drawms` 在画面角落绘制交互圆点，如果鼠标进入圆点，会改变颜色通道并反转 `mri`，用于显示不同分区或后处理状态。

这不是物理交互，而是一个 shader 内部调试/展示 UI。

### 背景

`bk` 用反复的复平面反演：

- `p = -p.yx / dot(p,p)`
- `p.x = fract(p.x)-.5`

生成灰色递归圆/花纹背景。某些 `mri.z` 模式会改变背景反相或高亮。

### 链和辫子

`dlian(p)` 生成铁链式结构：把 x 方向归一到周期 cell，然后用两组圆环截面距离组合交错链节。

`braid3` 和 `braidx` 生成多股辫子。核心是三条随 x 变化的曲线：

- `y = p.y - .6*cos(p.x + phase)`
- `z = p.z - .1*cos(2*p.x + phase)`

代码选择离当前点最近的一股，把坐标拉回该股局部空间，并可递归放大生成更复杂的编织层。`braid` 会根据 `mri` 模式选择普通 braid、chain 或多层 braid。

`txb` 根据局部角度和 x 位置生成表面条纹，让辫子不是光滑圆管。

### 正二十面体/十二面体折叠

`sd12(p)` 是核心。它先用黄金比例相关向量构造多面体方向，然后用多组平面反射把 p 折到一个基本对称域：

- 多次 `if(dot(p,n)<0.) p=reflect(p,n)`
- `sg` 记录反射符号，用于后续纹理/方向变化。

折叠后，代码先生成橙色多面体核心 `obj=3`，再在若干局部边方向上建立坐标 `w`，把角度 `ang` 和截面 `(x,y)` 送入 `braid(...)`。也就是说，编织绳不是随便放在球面上，而是沿多面体边/分区局部坐标铺设。

### raymarch 和光照

`map` 会随时间旋转整个物体，然后调用 `sd12`。主循环最多 128 步，命中 `obj>1` 后计算 normal、soft shadow 和 Phong-like 光照：

- diffuse：`dot(nor, sp)`
- specular：`dot(ep, reflect(-sp,nor))^80`
- `obj==3` 时改用核心材质色。

`obj==1` 的区域会累积到 `ccc`，用于显示边线/分区提示。不同 `mri.z` 模式还会对最终颜色做 sqrt、pow、shadow-only 等展示。

### 教学拆解

1. 用多面体平面反射把空间折到基本对称域。
2. 在折叠域内定义核心多面体表面。
3. 为多面体边线建立局部坐标。
4. 把局部坐标送入 braid/chain SDF，生成沿边编织的绳索。
5. 用 obj id 区分核心、链条和辅助分区。
6. 用鼠标模式切换材质、分区和背景显示。
7. 用 soft shadow 和高 specular 读出绳索交错层次。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：核心样本。

学习说明：

yoke 枷锁 - mouse 是一个交互式多面体编织链 SDF shader。它用正二十面体/十二面体对称平面把空间折到基本域，在折叠后的局部边线坐标中生成 braid、chain 和表面条纹，再用 raymarch、软阴影和 Phong 高光渲染成青绿色编织枷锁包裹橙色多面体核心。鼠标模式用于查看不同分区和显示状态。它的学习价值在于展示复杂装饰几何可以由“对称折叠 + 局部曲线坐标 + 程序绳索”组合出来。

学习要点：
- 多面体装饰优先做 symmetry folding，再在基本域里写一小段结构。
- 编织链可以先写成局部曲线坐标的 SDF，再映射到复杂路径上。
- obj id 对调试复杂 SDF 非常重要，可用颜色模式查看各区域。
- shader 内 UI 可以很轻量，只需几个屏幕空间圆和鼠标分区。

练习方向：
- 第一阶段实现 symmetry folding。用几组多面体平面反射把空间折到基本域，用颜色显示反射次数、分区 id、`sg` 符号和折叠边界。
- 第二阶段只做核心形体。在基本域里先做橙色多面体核心距离和 `obj id`，用 normal 伪彩色检查折叠边界处的法线连续性，暂不加链条。
- 第三阶段单独写局部编织。实现一段直线局部 `braid/chain` SDF，让几股曲线沿 x 方向交错，再加入 `txb` 表面条纹，确认编织结构本身成立。
- 第四阶段映射到多面体边线。把局部 braid 映射到边线坐标，通过对称折叠复制成完整枷锁；对比普通 chain、单层 braid、多层 braid 与表面条纹模式。
- 第五阶段拆对象 ID。输出核心、链条、背景、折叠边界、后处理区域的 obj id 调试色，确认复杂装饰几何的每个区域都能被定位。
- 第六阶段加入鼠标调试 UI。增加分区高亮和屏幕空间鼠标圆点，用 4x4 模式切换核心、链条、背景、后处理和法线显示。
- 第七阶段做材质与灯光。为青绿色编织链、橙色核心和暗色背景分别调 Phong 高光、软阴影和环境色，观察装饰结构如何从线框变成立体物件。
- 第八阶段写结构边界。归入“对称折叠 + 局部曲线坐标 + 程序绳索”的装饰几何；全局状态多、改写成本高，应和普通 rope/torus SDF 区分。
- 增加折叠路径追踪器。对一个采样点逐步显示每次平面反射前后的坐标、dot 值、反射法线和 `sg` 符号，帮助学习者把多面体基本域从黑盒里拆出来。
- 做局部边线坐标检查。单独显示边线方向、切线/法线/副法线、局部 `w` 坐标和 braid 截面距离，确认编织绳确实沿多面体边而不是贴在球面上。
- 做 braid/chain 形态矩阵。对比直线 braid、交错 chain、多层 braid、带 `txb` 表面条纹四种结构，并记录它们在同一边线映射下的可读性。
- 做鼠标模式说明表。列出 4x4 模式格每个区域切换的分区、材质或后处理状态，并在前端用图例显示，避免交互功能只像隐藏作者调试按钮。
- 前端学习页建议提供“折叠域 / 核心 obj / 边线坐标 / braid 截面 / 最终材质”五层同步视图，这条非常适合教复杂 ornament 的分层构建。

## 其他信息

### 可复用技巧

- 多面体装饰优先做 symmetry folding，再在基本域里写一小段结构。
- 编织链可以先写成局部曲线坐标的 SDF，再映射到复杂路径上。
- obj id 对调试复杂 SDF 非常重要，可用颜色模式查看各区域。
- shader 内 UI 可以很轻量，只需几个屏幕空间圆和鼠标分区。
- 背景可用独立 2D 分形，不影响三维主体。

### 局限

- 几何高度压缩在 `sd12` 中，学习门槛高，改拓扑需要理解多面体反射。
- 鼠标模式以屏幕分区编码，可发现性一般，但适合作为作者调试工具。
- braid 与 chain 是视觉 SDF 近似，不是真正拓扑可解的实体绳结。
- 代码依赖大量全局变量 `mri/obj/clr`，扩展材质或多 pass 时要先整理状态。

### 二次复查记录

这个条目应放在“多面体对称与装饰几何”章节。它不是普通绳索 SDF，也不是单纯二十面体，而是先用平面反射把空间折叠到多面体基本域，再在局部边线坐标里放 braid/chain。学习重点是“复杂装饰先降维到基本域，再复用一段局部结构”。

`sd12` 的读法应拆成三层：第一层是正二十面体/十二面体相关的反射折叠，第二层是核心多面体距离和 obj id，第三层才是沿边线生成编织管。这样读者不会被全局状态淹没，也能看出 `braid` 本身其实是相对独立的局部曲线 SDF。

鼠标 UI 是调试和展示工具，不是主要几何。`mri` 把鼠标划入 4x4 模式格，切换链条、辫子、分区高亮和后处理状态。手册里可以把它和 `Input - Mouse` 关联起来：前者讲 iMouse 语义，本例展示复杂 shader 如何用屏幕小控件调试内部模式。

### 质量审计记录

- 分类确认：应归入 SDF primitive 组合/多面体装饰几何章节，同时挂接鼠标调试 UI。它不是普通绳索，而是对称基本域上的局部编织结构。
- 技术可信度：现有分析准确覆盖多面体平面反射、核心距离、局部边线坐标、braid/chain SDF、obj id、鼠标 4x4 模式和背景分形。需保留全局状态带来的改写成本。
- 学习价值：适合讲“先用对称折叠降低空间复杂度，再在局部坐标放复杂装饰”。读者能理解复杂 ornament 并非全空间手摆。
- 对照关系：可与 HardSurface Sphere、KIFS 折叠、普通 torus/rope SDF 和 iMouse 输入案例对照；本例代表装饰几何和交互调试结合。
