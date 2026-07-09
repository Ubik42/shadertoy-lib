# Beneath the Sea

```yaml
id: 4ljXWh
name: Beneath the Sea
author: zel
source_url: https://www.shadertoy.com/view/4ljXWh
local_folder: assets/love-top-1000/000125-4ljXWh-Beneath_the_Sea
thumbnail: assets/love-top-1000/000125-4ljXWh-Beneath_the_Sea/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_underwater_terrain_caustics_godrays_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个海底视角：前景是起伏的海床，水体从青绿色过渡到深蓝，顶部有亮水面感，画面中有蓝色漂浮光点，远处有竖向光束穿透水体。海床表面有斑驳焦散，像水面波纹把太阳光投到地形上一样。

它的独特亮点是把海底场景拆成几个容易理解的层：高度场海床、焦散纹理、god rays、漂浮气泡/精灵点、距离雾和水色渐变。没有真实水面折射，也没有体积散射方程，但这些层一起抓住了“水下”的主要视觉线索。

这个 shader 适合放在“水下环境：地形、焦散和光束”章节。它比单纯海面更适合学习水体内部效果，因为它处理的是水下观察、海床着色和水中悬浮颗粒。

依赖输入：`iChannel0` 和 `iChannel1/2` 是纹理资源。`iChannel0` 主要参与噪声、漂浮点和高度采样，`iChannel1/2` 用于地形高度和表面 diffuse 调制。

## 代码理解

海床是高度场，不是 SDF 几何。`noise(vec2 p)` 从两张纹理采样并组合高度：

```glsl
float height  = mix(texture(iChannel0, p / 80.0, -100.0).x, 1.0, 0.85);
float height2 = mix(texture(iChannel1, p / 700.0, -200.0).x, 0.0, -3.5);
return height2 - height - 0.179;
```

`fBm` 叠加 4 层噪声，把高度场变成更自然的海床起伏。`raymarchTerrain` 沿视线推进，检查当前点 `p.y - fBm(p.xz)`，也就是相机射线高度和地形高度的差：

```glsl
res = vec3(vec2(0.0, p.y - fBm(p.xz)), t);
float d = res.y;
t += 0.5 * d;
```

这不是通用 SDF sphere tracing，而是高度场 march。距离海床越远步子越大，接近表面时步子变小。命中后 `getTerrainNormal` 用 xz 两方向高度差估算法线，再叠加一层更高频的 normal，让海床有细碎凹凸。

焦散由 `caustic(vec2 uv)` 生成。它把 uv 映射到周期空间，循环 5 次用三角函数递推位置，然后把若干奇异亮线累加成高对比图案：

```glsl
i = p + vec2(cos(t - i.x) + sin(t + i.y),
             sin(t - i.y) + cos(t + i.x));
c += 1.0 / length(...);
```

最终 `pow(abs(c), 8.0)` 把亮线压得很细，再混入蓝白色。命中海床时，`diffuse *= caustic(...)`，焦散就像光斑一样贴在地形上。未命中海床时，天空/水体背景也会叠一层 caustic，暗示水面纹路。

`GodRays(vec2 uv)` 是竖向光束。为了性能，它使用简化的一维 `causticX`，只根据 x 方向和时间生成条纹，再减去靠近底部的衰减项。多组不同频率和幂次的 `causticX` 相加，形成从顶部落下的蓝色光柱。

漂浮点来自 `speck`。它计算 uv 到移动点位置的距离，按半径变成圆形光斑，再用纹理采样调制亮度。主函数手写了几颗大光点，又在 `rd.z<0.1` 时循环生成更多小点，作为水中颗粒或小生物。

最后是水下雾：

```glsl
color = mix(color, horizonColor, 1.0 - exp(-0.3 * pow(t,1.0)));
```

距离越远，海床越被深蓝色吞掉。加上 god rays、气泡和 gamma correction，最终得到柔和的水下观感。

## 重写简介

一个海底高度场场景 shader。它用纹理噪声 fBm 生成海床高度，通过高度场 raymarch 找到地形交点；命中后用有限差分法线、贴图 diffuse 和程序焦散给海床着色；没有命中时渲染蓝绿色水体背景。额外的 `GodRays` 生成竖向光束，`speck` 生成漂浮光点，指数雾把远处地形推入深蓝。

在学习地图里，它是“水下视觉由多层线索叠加”的案例。焦散、光束、颗粒和距离雾各自都不复杂，但合在一起就能让画面明确变成水下。

## 教学拆解

建议按六步读：

1. 先读 `noise` 和 `fBm`。理解海床高度从纹理噪声来。
2. 再读 `raymarchTerrain`。它沿视线找 `p.y == height(x,z)` 的位置。
3. 再读 `getTerrainNormal`。高度差法线决定海床受光。
4. 再读 `caustic`。三角递推和高次幂生成水下光斑。
5. 再读 `GodRays` 和 `speck`。它们负责水体中的光束和颗粒。
6. 最后读 fog 和 gamma。水下深度感主要由远处混色完成。

练习时可以先只显示 `caustic(p.xz)`，观察焦散图案；再关闭 `GodRays`，看水体是否还成立；最后调大 fog 衰减，让海床更快消失，体会水下能见度对画面的影响。

## 可复用技巧

- 海床可以先用高度场 march，不必做完整三维 SDF。
- 程序焦散适合用周期三角递推加高次幂压线。
- 水下光束可以用一维扰动条纹近似，不一定要做真实体积光。
- 漂浮颗粒能显著增强水体尺度和深度。
- 指数雾是让水下地形融入背景的关键。

## 局限

- 没有真实水面折射、反射或波面几何。
- 焦散是屏幕/表面程序纹理，不是由水面光线追踪产生。
- 高度场 march 只适合单值地形，不能表示悬崖洞穴等复杂结构。
- 光束和颗粒是视觉近似，不参与真实体积散射。

## 二次复查记录

这条应放在“水下环境由多层视觉线索叠加”的章节。海床是高度场：`fBm(p.xz)` 给出地形高度，`raymarchTerrain()` 沿射线检查 `p.y - fBm(p.xz)`，接近 0 时命中。它和海面 SDF、体积水模拟都不同，更像在水下相机前铺一张可起伏的地形函数。

水下感主要来自三类附加层。第一是 `caustic()`，用三角递推和高次幂压出细亮线，命中海床后乘到 diffuse 上；第二是 `GodRays()`，用一维 `causticX` 叠出从顶部落下的蓝色竖向光束；第三是 `speck()`，用圆形光斑和纹理调制生成漂浮颗粒/气泡。这些都不是严格光传输，但合在一起非常有效。

教学时可以按“海床高度 -> 法线 -> 焦散 -> 光束 -> 颗粒 -> 指数雾”的顺序读。指数雾 `mix(color,horizonColor,1-exp(-0.3*t))` 是统一画面的关键，远处地形被推入深蓝后，焦散和颗粒才不会显得贴在屏幕上。改写时优先保留这套层级，而不是直接追求真实水面折射。

## 质量审计记录

审计结论：这是水下环境多层视觉线索组合案例，应放在 natural.water-ocean / underwater terrain caustics and godrays 节点。它不做真实水面折射或体积散射方程，而是把海床高度场、焦散、god rays、漂浮颗粒和指数雾叠成可信水下画面。

教学拆解应按层级读：`fBm(p.xz)` 给海床高度，`raymarchTerrain()` 找 `p.y-height(x,z)` 接近 0 的交点，`getTerrainNormal()` 用高度差法线做海床受光；`caustic()` 用三角递推和高次幂生成贴在海床上的光斑；`GodRays()` 用一维条纹形成顶部竖向光束；`speck()` 加漂浮颗粒/气泡；指数雾把远处混入深蓝背景，统一所有层。

质量边界：焦散、光束和颗粒都是视觉近似，高度场只支持单值地形。手册中应把它作为“水下场景分层搭建”案例，而不是物理水体模拟。
