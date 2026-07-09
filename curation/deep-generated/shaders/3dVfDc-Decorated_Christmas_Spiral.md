# Decorated Christmas Spiral

```yaml
id: 3dVfDc
name: Decorated Christmas Spiral
author: sylvain69780
source_url: https://www.shadertoy.com/view/3dVfDc
local_folder: assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral
thumbnail: assets/love-top-1000/000115-3dVfDc-Decorated_Christmas_Spiral/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_archimedean_spiral_decorated_sdf_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面像一条金色阿基米德螺旋被装饰成圣诞藤蔓：绿色和黄色绳索交错缠绕，表面有发光圆球、星形和方形小窗，整体带暖色灯光和节日装饰感。它不是简单螺旋曲线，而是把一根长棒沿螺旋路径展开，再在棒子上生成雕刻、藤条和装饰物。

这个案例的技术亮点是“先把螺旋变成 UV 域，再复用直棒 SDF”。`spiralUV2` 负责把 xz 平面中的阿基米德螺旋区域映射到 `(lengthAlongSpiral, offsetFromStrip)`；`decoratedStick` 在这个展开空间中生成核心棒、编织绳、星形/方形雕刻和球形灯。这样复杂螺旋装饰不用直接在弯曲曲线上建模，而是在平直参数域中完成。

它适合放在“路径参数化与装饰 SDF”章节。学习重点是 domain mapping：把复杂路径转换成可复用局部坐标。

它没有外部媒体依赖。

## 代码理解

`spiralUV2` 是几何入口。它使用阿基米德螺旋关系，把点 `p.xz` 转成极坐标：

```glsl
float atn = atan(p.y, p.x)/TAU;
float w = b*TAU;
float r = length(p)/w;
float grad = r - atn;
```

`grad` 表示当前点落在哪一圈附近。通过 `round` 找最近的螺旋 turn，得到横向距离 `uv.y`：

```glsl
uv.y = w*(grad-round(clamp(r,a1n+.5,a2n-.5)-atn));
d = abs(uv.y)-.5*strip;
```

同时它用 `spiralLength` 计算沿螺旋的弧长，作为 `uv.x`：

```glsl
uv.x = spiralLength(b,an)-spiralLength(b,a1r);
```

于是命中螺旋带的点可以被重写成：

```glsl
vec3 q = vec3(uv.x, p.y, uv.y);
d = decoratedStick(q-vec3(.5,0.,0.), objID, glowDist);
```

`decoratedStick` 是一根 40 单位长的装饰棒。核心通过 capsule 距离得到：

```glsl
float core = length(vec3(p.x-clamp(p.x,0.0,l),p.y,p.z));
float outer = core-.25;
float inner = core-.22;
```

`carvings` 在棒子上按 x 方向离散放置星形和方形小窗，`braids` 通过 yz 平面反复 abs、45 度旋转和随 x 扭转生成四股藤条，`balls` 按 x 方向 rank 放球形装饰。每类物体返回距离和 ID，ID 被打包进材质：

```glsl
if ( braids < d ) { d=braids ; m= 2.0 + id/1024.0; }
if ( balls < d ) { d=balls ; m= 5.0 + id/1024.0; }
```

`glowDist` 只来自球形灯和闪烁项：

```glsl
float blink = 1.0 - cos(5.0*id + 2.0*T);
glowDist = balls + blink*.1;
```

Raymarch 里除了主距离 `dS`，还用 `dC` 控制不要跨过螺旋 cell 边界：

```glsl
dO += min(dS*.9, dC+0.05);
```

这能减少从螺旋带外跳过细节的问题。每步还根据 `glowDist` 累积光晕：

```glsl
float at = 1.0 / (1. + pow(glowDist*20.,3.0));
glowCumul += at;
```

材质根据 `m` 分支：5 是球，4 是内部亮雕刻，2 是藤条，1 是金色螺旋核心。光照包含 sun diffuse、soft shadow、sky/bounce、AO 和 specular，最后加 glowCumul 并 sqrt gamma。

## 重写简介

一个阿基米德螺旋装饰 SDF shader。它先用 `spiralUV2` 把 xz 平面中的螺旋带映射到沿路径弧长和横向偏移，再在这个展开域中调用 `decoratedStick` 生成金色核心、编织藤条、星形/方形雕刻和闪烁球灯；raymarch 时使用螺旋 cell 距离限制步长，并额外累积灯球 glow，最终以 outdoor lighting、soft shadow 和 AO 渲染成圣诞螺旋。

在学习地图里，它是“路径参数化后复用局部 SDF”的案例。它说明复杂曲线装饰可以先展开成直线坐标，再把已有直棒/绳索/球体逻辑套上去。

## 教学拆解

建议按七步读：

1. 先读 `spiralUV2` 的 `atan/length/grad`，理解螺旋最近圈计算。
2. 再读 `spiralLength`，理解为什么 `uv.x` 是沿螺旋弧长。
3. 再读 `decoratedStick` 的 core/inner/outer，理解主金色棒。
4. 再读 `braids`，学习四股藤条如何由 abs 和旋转生成。
5. 再读 `carvings/balls`，理解离散 ID 如何放装饰物。
6. 再读材质 ID 打包，理解一个 float 如何同时表示类别和对象编号。
7. 最后读 `glowDist/glowCumul`，理解小灯光晕如何在 march 中累积。

练习时可以把 `decoratedStick` 单独放在直线空间里预览，再接回 `spiralUV2`；这能清楚区分“装饰生成”和“路径弯曲”。

## 可复用技巧

- 复杂路径装饰可先转换到 `(arcLength, crossSection)` 局部坐标。
- 阿基米德螺旋的弧长可用于让装饰沿路径均匀分布。
- 材质 ID 可以用整数部分表示类别、小数部分打包对象编号。
- glow 可以用“到发光物体的近似距离”沿 ray 累积。
- 对曲线域 raymarch 时，cell/boundary 距离可用来限制步长，避免跳过细节。

## 局限

- `spiralUV2` 是专门针对阿基米德螺旋的参数化，不直接适用于任意曲线。
- 装饰物的空间关系依赖展开域，局部会有曲率引入的拉伸。
- 发光是经验累积，不是真正点光源体积散射。
- 代码把几何、材质、glow 和 ID 打包得较紧，扩展新装饰时需要小心分类。

## 二次复查记录

这条应归入“路径参数化后复用局部 SDF”的核心案例。最重要的不是圣诞主题，而是 `spiralUV2` 把 xz 平面中的阿基米德螺旋带映射成 `(uv.x, uv.y)`：`uv.x` 是沿螺旋的弧长，`uv.y` 是离最近螺旋中心线的横向偏移。这个映射一旦成立，复杂弯曲对象就能被当成一根直棒来建模。

`decoratedStick()` 是局部域里的完整装饰工厂。核心棒由 capsule/圆柱距离给出，`carvings` 在 x 方向离散放星形和方形窗，`braids` 用反复 abs、旋转和随 x 扭转生成编织藤条，`balls` 放闪烁球灯。材质 id 用 float 的整数部分区分类别、小数部分打包对象编号，后续 blink/glow 和材质分支都依赖这个 id。

RayMarch 部分也值得教学。`GetDist` 同时返回主距离、`glowDist` 和螺旋 cell 边界距离 `dC`，步进时用 `min(dS*.9, dC+0.05)` 限制跨越，避免直接跳过弯曲路径上的细小装饰。教学顺序可以先把 `decoratedStick` 单独在直线坐标中展示，再接回 `spiralUV2`，这样能清楚说明“复杂路径上的细节”并不是每个点都手工建模，而是由 domain mapping 复用出来。

## 质量审计记录

- 分类确认：保持在 `geometry.sdf-primitives-composition` 下合理，教学书里应细分为“路径参数化 / domain mapping / 装饰 SDF”。圣诞主题只是视觉包装。
- 技术可信度：现有分析准确解释了 `spiralUV2`、`spiralLength`、`decoratedStick`、材质 ID 打包、`glowDist` 和 cell 边界限制步长。需要在书里强调这套参数化主要适用于阿基米德螺旋，不是通用曲线框架。
- 学习价值：非常适合作为“先展开再建模”的代表案例。读者能学会把复杂路径转成局部直线坐标，再复用直棒、绳索、雕刻、灯球这些简单模块。
- 对照关系：可和普通 torus/螺旋 SDF、tube/cable、曲线 sweep 案例对照。它的独特点是路径弧长成为装饰物排布坐标，细节不是直接在世界空间硬凑。
