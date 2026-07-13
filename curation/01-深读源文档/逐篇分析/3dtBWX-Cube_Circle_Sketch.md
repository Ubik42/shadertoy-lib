# Cube Circle Sketch

```yaml
id: 3dtBWX
name: Cube Circle Sketch
author: Shane
source_url: https://www.shadertoy.com/view/3dtBWX
local_folder: assets/love-top-1000/000124-3dtBWX-Cube_Circle_Sketch
thumbnail: assets/love-top-1000/000124-3dtBWX-Cube_Circle_Sketch/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_2d_isometric_cube_circle_pencil_deep
```

## 简介

一个纯 2D 的等轴测立方体环素描 shader。它把 12 个六边形放在圆周上，每个六边形内用三块四边形 SDF 表示立方体面；通过手工遮挡、面 normal 伪光照、圆形辅助线、方格纸背景、fbm 线条扰动、铅笔 hatch 和纸张颗粒，复刻数学几何稿的纸面质感。

在学习地图里，它是“2D SDF 也能画出 3D 结构感”的案例。它说明等轴测图形的深度感可以来自面分割、颜色、遮挡和线条，而不一定需要真实相机。

## 视觉理解

画面是一张方格纸上的彩色几何铅笔稿：12 个等轴测立方体围成圆环，每个立方体由三块菱形面组成，颜色按彩虹顺序变化，边缘带铅笔线和纸张纹理。它看起来像 3D 立方体，但源码明确是 2D 绘制，没有 raymarch，也没有真实三维几何。

这个案例的亮点是“用 2D SDF 画 3D 感”。shader 用六边形和四边形距离场摆出立方体的三个面，用手工排序/遮挡避免重叠，再用伪光照、阴影、纸张网格、铅笔 hatch 和噪声扰动把它变成数学素描。它适合学习插画式技术图，不适合作为 3D 几何入门。

它适合放在“2D SDF 构图与非真实感纸面渲染”章节。重点是形状组织、绘制顺序和风格化后处理。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

Common pass 提供了大部分 2D 工具：`sdHexagon` 画六边形，`sdPoly4` 画四边形，`lBox` 画无圆头线段，`n2D/fbm` 做纸张和手绘扰动，`pencil` 把颜色转成铅笔纹理。

主 pass 的坐标先经过两层扰动：

```glsl
vec2 offs = vec2(fbm(p*16.), fbm(p*16. + .35));
vec2 offs2 = vec2(fbm(p*1. + iTime/4.), fbm(p*1. + .5 + iTime/4.));
p -= (offs - .5)*.007;
p -= (offs2 - .5)*.05;
```

小尺度扰动模拟手绘线不直，大尺度扰动让纸面轻微起伏。

背景是两层方格纸。它用 `mod` 得到周期网格距离，再通过 `smoothstep` 混入蓝色线：

```glsl
q = abs(mod(q, 1./dim) - .5/dim);
float ln3 = abs(max(q.x, q.y) - .5/dim);
```

立方体环由 12 次循环生成。每个 cube 的中心在圆周上：

```glsl
vec2 hCtr = rot2(6.2831/12.*float(11 - i))*vec2(0, cR);
q -= hCtr;
q = rot2(-6.2831/12.*float(11 - i))*q;
float dH = sdHexagon(q, sL/2.);
```

六边形是等轴测立方体的外轮廓。之后每个 cube 的三个可见面通过三组四边形构成。源码用 `j=0,2,4` 遍历六边形顶点，取相邻三点和中心组成一个 face quad：

```glsl
vec2[4] v = vec2[4](svV[(j + 1)%6].yx, svV[(j + 2)%6].yx, svV[(j + 3)%6].yx, vec2(0));
float quad = max(sdPoly4(q, v), d);
```

`max(sdPoly4, d)` 把 face 限制在六边形内部。`prevD` 用来裁掉前一个六边形，避免相邻 cube 重叠时边缘穿插错误。

伪光照也在 2D 中完成。每个面有固定的 3D normal：

```glsl
vec3[3] n = vec3[3](vec3(1,0,0), vec3(0,1,0), vec3(0,0,-1));
```

normal 的 xy 按 cube 角度旋转，再和光方向点乘得到 diffuse。虽然没有真实 3D 坐标，但足以让三个面有明暗差。

最终风格化来自 `pencil(col, q*iResolution.y/450.)`。它把当前颜色灰度和几层拉伸噪声比较，生成类似铅笔 hatch 的覆盖层。最后再乘纸张颗粒 hash，并做 sqrt gamma。

### 教学拆解

建议按六步读：

1. 先读 `sdHexagon` 和 `sdPoly4`，理解 cube 外轮廓与三个面。
2. 再读 12 次圆周摆放，理解 cube ring 的构图。
3. 再读 `prevD` 裁切，理解重叠顺序如何处理。
4. 再读固定 face normal，理解 2D 图形里的伪光照。
5. 再读方格纸与 guide line，理解技术图氛围。
6. 最后读 `pencil` 和纸张 hash，理解素描风格如何覆盖最终颜色。

练习时可以先关闭 `pencil`，只看干净矢量图；再关闭 face shading，只看三个面同色时立方体感如何下降。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。

学习说明：

一个纯 2D 的等轴测立方体环素描 shader。它把 12 个六边形放在圆周上，每个六边形内用三块四边形 SDF 表示立方体面；通过手工遮挡、面 normal 伪光照、圆形辅助线、方格纸背景、fbm 线条扰动、铅笔 hatch 和纸张颗粒，复刻数学几何稿的纸面质感。

在学习地图里，它是“2D SDF 也能画出 3D 结构感”的案例。它说明等轴测图形的深度感可以来自面分割、颜色、遮挡和线条，而不一定需要真实相机。

学习要点：
- 等轴测立方体可由一个六边形和三块四边形面组成，不需要真实 cube mesh 或 raymarch。
- 2D SDF 绘制时，遮挡顺序可以通过距离场裁切模拟；`prevD` 这种手工遮挡适合固定插画构图。
- 固定面 normal 能给 2D 几何带来足够的 3D 感，面分割、明暗和颜色比真实相机更重要。
- 小尺度 fbm 负责线条不直，大尺度 fbm 负责纸面起伏；两层扰动共同制造手绘感。
- 方格纸、guide line、纸张颗粒和 hatch 是技术稿风格的关键层，应和几何层分开调试。

练习方向：
- 第一阶段画单个等轴测 cube。用 `sdHexagon` 做外轮廓，再用三块 `sdPoly4` 做三个可见面，单独输出外轮廓距离、face mask 和边界线。先证明没有真实 3D 几何也能画 cube。
- 第二阶段加入固定面法线。给三块面分配伪 normal 和光照，比较同色无光照、分面配色、伪光照三版 3D 感。记录深度感主要来自面分割、明暗和边线。
- 第三阶段排布圆环遮挡。把 12 个 cube 沿圆周摆放，每个 cube 旋回局部坐标绘制，再用前一个 cube 的距离场裁切当前 cube。输出遮挡 mask，理解 `prevD` 是固定构图的手工深度顺序。
- 第四阶段逐层加入纸面风格。方格纸、圆形 guide line、小尺度 fbm 线条扰动、大尺度纸面起伏、`pencil` hatch 和纸张颗粒逐层开启，保存矢量图到草图的过渡。
- 第五阶段做贡献消融。分别关闭 `prevD` 遮挡、关闭 face normal、关闭 pencil 纹理、关闭纸张噪声，复盘 2D 图形里的 3D 感、遮挡感和纸面感各来自哪一层。
- 第六阶段做几何替换。把 cube 换成等轴测圆柱、三棱柱或台阶块，保持同样的圆环排布和纸面风格，观察哪些代码是“等轴测形体语言”，哪些只是当前立方体轮廓。
- 第七阶段做排版练习。改变 cube 数量、圆环半径、辅助圆线粗细和网格纸比例，判断技术稿读感来自几何重复还是背景工程图符号。
- 第八阶段写边界。说明遮挡顺序只适合当前圆环固定构图，不是通用 z-buffer；铅笔效果是经验噪声覆盖，不是真实笔触模拟。

- 增加单 cube 构造面板。显示 `sdHexagon` 外轮廓、三块 `sdPoly4` face mask、边线距离和六边形顶点编号，先把 3D 感拆回纯 2D SDF 形状。
- 做遮挡顺序调试。逐个显示 12 个 cube 的圆周位置、局部旋转坐标、`prevD` 裁切 mask 和相邻 cube 穿插错误对照，说明它是固定构图图层裁切，不是 z-buffer。
- 建伪光照与风格消融。并排比较同色面、固定 face normal 光照、彩虹配色、关闭 pencil、关闭纸张噪声、关闭 grid/guide line 的结果。
- 做纸面扰动 inspector。显示小尺度 fbm 线条扰动、大尺度纸面起伏、hatch 噪声、纸张颗粒和最终 gamma，区分几何层与非真实感渲染层。
- 前端展示建议：提供 isometric-face SDF viewer、ring-occlusion mask debugger、fake-normal lighting compare、pencil/paper layer toggles、style-ablation strip 和“纯 2D 技术草图非真实 3D 几何”提示。

## 其他信息

### 可复用技巧

- 等轴测立方体可由一个六边形和三块四边形面组成。
- 2D SDF 绘制时，遮挡顺序可以通过距离场裁切模拟。
- 固定面 normal 能给 2D 几何带来足够的 3D 感。
- 方格纸、guide line、纸张颗粒和 hatch 是技术稿风格的关键层。
- Common pass 适合放通用 2D SDF 与噪声工具，主 pass 保持构图逻辑。

### 局限

- 没有真实 3D 几何、透视或相机运动，旋转视角无法成立。
- 遮挡顺序是为固定圆环构图写的，不是通用 z-buffer。
- 铅笔算法是经验噪声覆盖，不是真实笔触模拟。
- 代码为了插画效果保留了不少实验分支，阅读时应先抓主线。

### 二次复查记录

这条应放在“2D SDF 画出 3D 感”的教学章节。源码没有 raymarch 或真实 cube mesh，立方体感来自一个六边形外轮廓和三块四边形 face SDF。每个 cube 被放到圆周上后再旋回局部坐标，`sdHexagon` 负责外形，`sdPoly4` 负责三块菱形面，固定 face normal 再提供伪光照。

最值得讲的是绘制顺序和遮挡。12 个立方体沿圆环排列，`prevD` 用前一个六边形的距离场裁掉当前形状的一部分，从而避免相邻 cube 的边缘互相穿插。这是 2D 距离场里模拟图层深度的手工办法，适合固定构图插画，不等价于 3D z-buffer。

风格化层让它从干净矢量图变成纸面草图。小尺度 `fbm` 扰动线条，大尺度 `fbm` 让纸面起伏；背景网格、guide line、面内 hatch、`pencil()` 噪声覆盖和纸张颗粒共同形成技术图质感。教学练习可以依次关闭 `pencil`、关闭 face normal、关闭 `prevD`，学习 3D 感、遮挡和纸面质感分别来自哪一层。

### 质量审计记录

审计结论：这是纯 2D SDF 等轴测几何和纸面素描风格案例，应放在 composition.style-illustration / 2d technical sketch rendering 节点。它没有真实 3D cube 或 raymarch，立方体感来自六边形外轮廓、三块四边形面、手工遮挡、固定面法线和纸面风格层。

教学拆解应按“形状、遮挡、风格”三层讲：`sdHexagon` 画 cube 外轮廓，`sdPoly4` 画三块菱形面，12 个 cube 沿圆周摆放并旋回局部坐标；`prevD` 用前一个六边形距离裁当前形状，模拟固定构图里的深度遮挡；固定 face normal 与光方向点乘给 2D 面分明暗。最后小/大尺度 fbm 扰动线条和纸面，背景网格、guide line、`pencil()` hatch、纸张颗粒把干净矢量图变成技术草图。

质量边界：遮挡顺序只适合当前固定圆环，不是通用 z-buffer；铅笔效果是经验噪声覆盖。手册中应要求读者逐层关闭风格、光照和遮挡，理解每层贡献。
