# Echeveria

```yaml
id: wlVGRz
name: Echeveria
author: tdhooper
source_url: https://www.shadertoy.com/view/wlVGRz
local_folder: assets/love-top-1000/000163-wlVGRz-Echeveria
render_sample: artifacts/render-samples/wlVGRz-Echeveria.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一株多肉 Echeveria 的俯视斜角渲染，叶片呈螺旋莲座排列。叶片中心偏亮，边缘带紫绿过渡，整体有柔和阴影和环境光遮蔽。

## 代码理解

单 Image pass，主体是 raymarch 的程序化植物模型。`leaf(p, uv)` 描述单片叶子：先按角度旋转 `p.xz`，再按半径参数调节宽度；叶片由两个相对平面、弧形轮廓和 `smax` 平滑组合得到，颜色在深绿和紫色之间按局部形状变化。

`bloom(p)` 负责把单片叶子排成莲座。它先用包围球和顶部平面做早退出；默认使用 `cc=vec2(5,8)` 作为分布参数，鼠标按下时可以从鼠标位置取整修改。`aa=atan(cc.x/cc.y)` 和 `r=2π/sqrt(cc.x^2+cc.y^2)` 定义螺旋角步长，随后把空间转成极坐标 cell，并检查邻近 cell 的叶片距离，取最小值作为整株植物距离场。

Raymarch 最多 100 步，相机位于 `(0.5,7.4,-8.7)*.9`，看向 `(0,-1.4,0)`。源码里有一个 `lightingPass` 标记：普通 march 时可以用包围体快速返回，计算 normal/AO/shadow 时则强制完整 map，避免阴影和法线被 early-out 破坏。

光照使用四面体法线、IQ soft shadow、5 次采样 AO、环境光、漫反射、背光、Fresnel 和高光，最后 gamma 校正。这个组合让叶片虽然是 SDF 几何，却能呈现柔软植物的体积感。

## 重写简介

一个 SDF 多肉植物生成器。它先定义单片弯曲叶子的距离场，再用极坐标螺旋 cell 把叶片复制成莲座，并通过 AO、软阴影和 Fresnel 塑造肉质叶片。

## 可复用技巧

- 植物叶序可以用极坐标 cell 和角步长控制，而不必逐片手写位置。
- `lightingPass` 这类标记适合区分主 raymarch 的快速包围体和法线/阴影阶段的精确距离。
- 单片叶子的颜色可由局部距离场参数驱动，几何和材质同步变化。

## 局限

- 叶片数量和排列由少数经验参数控制，不是植物学精确模拟。
- 鼠标交互参数在本地截图中没有系统验证。

## 二次复查记录

这条应放进“程序化植物：单体器官、叶序复制与柔性材质”章节。它先把问题拆成一片叶子：`leaf(p, uv)` 用角度旋转、半径宽度、对向平面和圆弧轮廓构成肉质叶片，同时把颜色随局部形状在绿色和紫色之间变化。

`bloom(p)` 是真正的植物结构生成器。`cc` 决定螺旋分布参数，`aa=atan(cc.x/cc.y)` 和 `r=2*pi/sqrt(cc.x^2+cc.y^2)` 给出角步长与半径步长；空间被转成极坐标 cell 后，只检查当前 cell 和相邻 8 个 cell 的叶片距离。这样不用逐片写数组，也能得到莲座式 phyllotaxis。

教学上还应强调 `lightingPass` 的工程意义：主 raymarch 可以用包围体早退出，但法线、AO 和阴影阶段必须完整查询，否则包围体会污染光照。手册中适合把它作为“生成形态”和“渲染加速边界”同时讲的植物 SDF 案例。

## 后续复查重点

- 标签建议：procedural plant、phyllotaxis、leaf SDF、polar cell、early-out bounds、lighting pass。
- 手册中建议画出 `single leaf -> polar spiral cell -> neighbor cells -> whole rosette`。
- 可补充鼠标参数如何改变 `cc`，说明交互式形态探索的入口。

## 质量审计记录

审计结论：这是一个高质量程序化植物 SDF 案例，源码没有明确统一许可证。它适合放在“器官级 SDF + phyllotaxis 复制 + 柔性材质”的自然形态章节。

教学拆解应先从单片叶子入手：`leaf` 的对向平面、弧形轮廓、厚度和局部颜色参数共同定义肉质叶片。再讲 `bloom` 如何通过极坐标 cell、角步长和邻近 cell 查询复制叶片形成莲座。最后讲 `lightingPass`：主 march 可用包围体早退，normal/AO/shadow 必须查完整场，避免加速结构污染光照。

质量边界：叶序参数是经验控制，不是植物学严格模拟；鼠标交互需要单独验证。手册中应强调它不是“一组叶片数组”，而是由极坐标复制规则隐式生成。
