# Hexagon X5

```yaml
id: 4cVfWG
name: Hexagon X5
author: byt3_m3chanic
source_url: https://www.shadertoy.com/view/4cVfWG
local_folder: assets/love-top-1000/000125-4cVfWG-Hexagon_X5
thumbnail: assets/love-top-1000/000125-4cVfWG-Hexagon_X5/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_hex_truchet_log_polar_deep
```

## 简介

一个 log-polar 六边形 Truchet 图案 shader。它先把屏幕坐标映射到对数极坐标，让普通平铺图案向中心形成螺旋递归；再用双网格最近中心法构造六边形 tile，基于 tile id 随机旋转和选择不同线段/圆弧图案；最后用统一的距离绘制函数加描边、高光、木纹底板和 gamma，形成装饰盘式的复杂图案。

在学习地图里，它是 2D pattern 的进阶案例：局部 tile 规则不复杂，但经过极坐标变换后，整体会呈现远超单个 tile 的复杂度。

## 视觉理解

画面像一张木质/金属质感的六边形装饰盘：外圈是蜂窝状橙色六边形底板，内层有奶油色线条、圆点和弧段沿着螺旋向中心收缩，整体形成强烈的万花筒/曼陀罗图案。虽然标签里有 3D/Raymarching 的想法，但当前代码本质是 2D 程序图案，不是三维 raymarch。

它的亮点是把两件事组合得很漂亮：六边形 tile 系统负责局部图案，log-polar 坐标负责整体螺旋缩放。局部每个六边形里画 Truchet 式的线段、圆弧或圆点；全局用 `-vec2(log(length(uv)), atan(...))` 把平面变成向中心无限递归的极坐标图案。

这个 shader 适合放在“平铺图案与极坐标变换”章节。它说明 2D 程序纹理的高级感往往来自“局部 tile 规则 + 全局坐标变换 + 材质纹理”三层叠加。

依赖输入：`iChannel0` 是木纹/噪声类纹理，用于六边形底板的材质调制。

## 代码理解与教学拆解

### 当前代码阅读

第一步是坐标变换。屏幕坐标先归一化，然后转成 log-polar：

```glsl
uv = -vec2(log(length(uv)), atan(uv.y,uv.x))-((2.*M.xy-R.xy)/R.xy);
uv /= 3.628;
uv *= N;
uv.y += T*.05;
uv.x += T*.15;
```

`log(length)` 把径向距离变成线性坐标，越靠中心重复越密；`atan` 把角度变成另一维。时间推动 uv，让图案缓慢旋转/滑动。鼠标偏移直接加到极坐标空间里，可以平移图案的相位。

六边形网格在 `hexgrid(vec2 uv)` 中完成。它同时测试两套错位矩形网格，选择离当前点更近的中心：

```glsl
vec2 p1 = floor(uv/vec2(1.732,1))+.5;
vec2 p2 = floor((uv-vec2(1,.5))/vec2(1.732,1))+.5;
...
return dot(h1,h1) < dot(h2,h2) ? vec4(h1,p1) : vec4(h2,p2+.5);
```

返回值 `H.xy` 是当前 tile 内局部坐标，`H.zw` 是 tile id。tile id 进入 `hash21`，决定每个六边形里的图案类型和旋转方向。

局部图案由几组距离值构成。`p0/p1/p2` 是相对三个六边形关键点的局部坐标，`d3=length(...)` 用来判断当前点离哪个节点更近，再选择 `pp` 作为主图案参考。基础线宽 `tk` 随 uv 和时间轻微变化：

```glsl
tk = .14 + .1*sin(uv.x*5.+T);
```

这让线条有一点呼吸感。

背景六边形边界用六边形 SDF 近似：

```glsl
float d = max(abs(p.x)*.866025 + abs(p.y)/2., abs(p.y))-(.5-ln);
```

它在六边形内部采样木纹纹理并染成橙红色，边缘和不同方向叠加明暗，形成像压边 tile 的质感。

`draw(float d,float px,inout vec3 C)` 是统一画线函数。它用当前距离 `d`、线宽 `tk`、描边宽 `ln` 和 `fwidth` 反走样，依次混合暗边、主色、高光和黑色 trim：

```glsl
float b = abs(d)-tk;
C = mix(C,C*.25,smoothstep(.1+px,-px,b-.01));
C = mix(C,clr,smoothstep(px,-px,b));
C = mix(C,clamp(C+.2,C,vec3(.95)),smoothstep(.01+px,-px,b+.1));
C = mix(C,trm,smoothstep(px,-px,abs(b)-ln));
```

不同 `hs` 分支会把 `b/g/t` 设置成直线、圆弧或双圆弧距离。最后三次 `draw(t/g/b)` 和可选的实心圆，构成每个 tile 的 Truchet 图案。

### 教学拆解

建议按六步读：

1. 先读 log-polar 坐标。`log(length)` 和 `atan` 是螺旋中心的来源。
2. 再读 `hexgrid`。它返回局部坐标和 tile id。
3. 再读 `hash21(id)`。每个 tile 的随机类型和旋转来自 id。
4. 再读六边形背景 SDF。它负责橙色木纹底板和边缘。
5. 再读 `draw`。所有线条、圆弧和圆点共用这套描边逻辑。
6. 最后读不同 `hs` 分支。它们定义 tile 内的 Truchet 变化。

练习时可以先把 log-polar 变换注释掉，只看普通六边形平铺；再固定 `hs`，观察单一 tile 图案；最后调 `tk` 和 `ln`，学习主线宽与描边厚度对装饰感的影响。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体。难度 2，定位：核心样本。

学习说明：

一个 log-polar 六边形 Truchet 图案 shader。它先把屏幕坐标映射到对数极坐标，让普通平铺图案向中心形成螺旋递归；再用双网格最近中心法构造六边形 tile，基于 tile id 随机旋转和选择不同线段/圆弧图案；最后用统一的距离绘制函数加描边、高光、木纹底板和 gamma，形成装饰盘式的复杂图案。

在学习地图里，它是 2D pattern 的进阶案例：局部 tile 规则不复杂，但经过极坐标变换后，整体会呈现远超单个 tile 的复杂度。

学习要点：
- log-polar 变换能把平面 tile 变成向中心递归的螺旋图案。
- 六边形网格可用两套错位矩形网格比较最近中心实现。
- tile id hash 是生成 Truchet 变化的核心。
- 统一的距离绘制函数便于复用描边、暗边和高光。
- 外部纹理只负责底色质感，真正的图案复杂度来自坐标变换、局部 tile 坐标和距离绘制函数的组合。

练习方向：
- 第一阶段关闭 log-polar，只做普通六边形网格。输出每个 hex 的局部坐标、tile id、中心点、边界距离和网格 seam，确认基础 tile 空间稳定。
- 第二阶段实现两套错位网格最近中心。专门观察 hex 边界处局部坐标是否跳变、id 是否连续，并为后续图案旋转保留稳定 id。这个阶段决定图案是否会在边界闪烁。
- 第三阶段建立 tile 图案语法。在单个 tile 内固定类型，分别实现直线、圆弧、双圆弧、圆点和连接段距离场；然后用 hash 控制每个 tile 的类型、旋转或镜像。先学局部规则，再看全局复杂度。
- 第四阶段写统一 `draw(d, px, C)`。把 `fwidth` 抗锯齿、主色、暗边、高光、trim 和边缘厚度集中到一个距离绘制函数里，避免每种图案重复写描边逻辑。
- 第五阶段打开全局 log-polar。应用 `log(length)` + `atan`，对比普通 hex Truchet、中心递归螺旋、鼠标/时间相位推动三版。记录中心处极密重复对分辨率和 AA 的依赖。
- 第六阶段做中心奇点处理。给 log-polar 中心加遮罩、徽章、模糊或最小半径 clamp，比较哪种方式最能隐藏无限重复带来的 alias，同时不破坏螺旋递归读感。
- 第七阶段扩展图案语法。保持 hex grid 不变，新增一套只含直线连接、一套只含圆弧连接、一套混合点/线/弧的 Truchet 规则，记录局部 tile 语法如何决定全局装饰风格。
- 第八阶段补底板和边界说明。加入木纹/噪声底色、gamma 和材质色后，标明外部纹理只负责底板质感，主图案来自坐标变换、局部 tile 语法和统一距离绘制。

- 增加 log-polar 变换图。显示原始 UV、`log(length)`、`atan`、角度断点、中心奇点、鼠标/时间相位和普通 tile 到螺旋递归的映射。
- 做 hexgrid inspector。展示两套错位矩形网格、最近中心选择、局部坐标 `H.xy`、tile id `H.zw`、边界 seam 和六边形 SDF。
- 建 Truchet tile 语法面板。固定/随机显示直线、圆弧、双圆弧、圆点、旋转/镜像分支、`hash21(id)` 决策和单 tile 到整体图案的扩展。
- 做统一 `draw()` 样式调试。拆开 fwidth 抗锯齿、主色、暗边、高光、trim、线宽 `tk`、描边 `ln` 和木纹底板纹理贡献。
- 前端展示建议：提供 log-polar mapping viewer、hexgrid local-coordinate inspector、Truchet grammar tabs、draw-style layer controls、center-alias mitigation compare 和“2D 装饰图案非 3D raymarch”提示。

## 其他信息

### 可复用技巧

- log-polar 变换能把平面 tile 变成向中心递归的螺旋图案。
- 六边形网格可用两套错位矩形网格比较最近中心实现。
- tile id hash 是生成 Truchet 变化的核心。
- 统一的距离绘制函数便于复用描边、暗边和高光。
- 外部纹理只用于底板材质，主图案仍保持程序化可控。

### 局限

- 当前是 2D 图案，不是三维 raymarch 结构。
- 图案类型由硬编码分支控制，扩展 tile 语法需要继续写距离函数。
- log-polar 中心附近会产生极密重复，细节依赖抗锯齿和分辨率。
- 木纹材质依赖外部纹理，换资源会改变整体质感。

### 二次复查记录

这条应放在“局部 tile 规则 + 全局坐标变换”的 2D pattern 章节。全局复杂度来自 `uv = -vec2(log(length(uv)), atan(uv.y, uv.x))`：普通平面坐标被转换到 log-polar 域，径向距离变成线性坐标，角度变成另一维，于是六边形平铺会向中心产生螺旋递归。鼠标和时间只是推动这个极坐标域的相位。

局部复杂度来自 `hexgrid()` 和 tile id hash。`hexgrid` 用两套错位网格比较最近中心，返回当前六边形内局部坐标 `H.xy` 和格子编号 `H.zw`；`hash21(id)` 决定 tile 图案类型、旋转和局部连线方式。也就是说，每个六边形的规则并不多，但随机旋转和类型分支让整体看起来像手工装饰盘。

统一的 `draw(d, px, C)` 是可复用亮点。所有直线、圆弧、点状装饰都先转换成距离值，再由 `draw` 统一处理主色、暗边、高光、trim 和 `fwidth` 抗锯齿。教学时可以先关闭 log-polar 看普通 hex Truchet，再恢复 log-polar 看空间变换如何放大复杂度。纹理只参与橙色底板的木纹质感，主图案仍是程序几何。

### 质量审计记录

审计结论：这是 log-polar 全局变换与六边形 Truchet 局部规则组合的 2D pattern 案例，应放在 foundation.shaping-2d / log-polar tiled ornament 节点。它不是 3D raymarch，而是“局部 tile 语法 + 全局极坐标递归 + 材质底板”的装饰图案系统。

教学拆解应分三层：全局层用 `-vec2(log(length(uv)), atan(uv.y,uv.x))` 把平铺空间变成向中心递归的螺旋域；网格层用两套错位矩形格比较最近中心实现 `hexgrid()`，返回局部坐标和 tile id；图案层用 hash 决定 tile 类型和旋转，把直线、圆弧、圆点都转成距离，再由统一 `draw()` 处理描边、暗边、高光、trim 和 `fwidth` 抗锯齿。外部纹理只用于底板木纹。

质量边界：中心处重复极密，细节依赖分辨率和 AA；tile 语法也由硬编码分支控制。手册中应提供“关闭 log-polar 后的普通 hex grid”和最终图案对照。
