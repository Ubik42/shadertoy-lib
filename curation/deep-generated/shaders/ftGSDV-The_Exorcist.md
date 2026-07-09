# The Exorcist

```yaml
id: ftGSDV
name: The Exorcist
author: dean_the_coder
source_url: https://www.shadertoy.com/view/ftGSDV
local_folder: assets/love-top-1000/000121-ftGSDV-The_Exorcist
thumbnail: assets/love-top-1000/000121-ftGSDV-The_Exorcist/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cineshader_poster_sdf_spotlight_silhouette_deep
draft_source: manual_code_visual_review
```

## 视觉判断

这是对《The Exorcist》(1973) 经典电影海报的 shader 复刻：黑白街景中，一个戴帽子、拎公文包的人站在路灯和强烈窗光之间，建筑立面、百叶窗、围栏、柱子和湿地面都被压进高反差剪影。画面最重要的不是“角色建模”，而是电影海报的构图、体积光、湿地反射和黑色人物剪影。

它的技术亮点是混合了两套绘制方式：背景街景是 SDF/raymarch 的 3D 场景，男人则是屏幕空间 2D SDF 剪影叠在最终画面上。作者为了性能做了大量专用化：所有主射线都会打到某处，所以主 march 没有复杂 max distance 逻辑；体积光束有单独的 march；窗户、围栏、砖柱和百叶窗通过轴向 folding 复用一套几何。

它适合放在“CineShader/海报复刻”章节。学习重点是如何把真实参考图拆成可控模块：建筑 SDF、局部材质 ID、体积光、雾、地面反射、2D 前景剪影和暗角。

它没有外部媒体依赖。

## 代码理解

`map(vec3 p)` 返回 `Hit(d,id,p)`，不仅给距离，还给材质 ID 和局部坐标。世界坐标先经过 `toWorld` 旋转和平移，固定海报构图：

```glsl
p.yz *= mat2(.99875, .04998, -.04998, .99875);
p.y += 1.2;
p.xz -= vec2(2.1875, 17);
p.xz *= mat2(.96891, .2474, -.2474, .96891);
```

场景由一系列 SDF 组成：路灯用圆柱、圆环和球形组合；地面/台阶是 box 和半空间；围栏、柱子、柱顶和房屋立面通过 box、cap、smooth min 拼出；窗户部分用 90 度 fold 让同一套窗结构出现在两面墙上：

```glsl
q = p - vec3(7.5, 0, 42);
if (q.x > q.z) {
    q.xz = q.zx;
    q.x += 3.;
}
```

`minH` 宏在发现更近距离时更新 `Hit`。材质 ID 后续进入 `lights`，不同 ID 使用不同亮度、砖缝/窗格模式和 specular 参数。

主场景 march 在 `scene` 中完成。命中后用四面体差分 `N(p,d)` 求法线，再用 `lights` 做经验光照。`lights` 里按 `h.id` 处理材质：地面有砖缝和水坑逻辑，窗框/百叶窗有条纹，路灯有更强 specular，最后统一乘 shadow 与 AO：

```glsl
(.1 + .9 * shadow(p)) * mix(aof(p, n, .2), aof(p, n, 2.), .7)
```

湿地反射只对地面并且 `puddle(h.p)` 为真时启用。它把射线按命中法线反射，再 march 一次场景，把反射颜色淡淡叠回地面：

```glsl
if (h.id == 1 && puddle(h.p)) {
    rd = reflect(rd, n);
    ...
    col += .005 + .9 * lights(p, rd, N(p, d), h);
}
```

体积光束由 `beam(q)` 定义成一条盒状/截断光柱。它没有加入主 `map`，而是在专门循环里沿视线累积：

```glsl
float sdf = beam(q) + (h31(q) - .5) * .3;
g += .5 / (.01 + pow(abs(sdf), 1. + 4. * S(-80., 125., q.z)));
```

噪声扰动让光束像雾里散射。累积只到主场景命中距离 `od`，避免光穿过前景物体。

男人是 2D 前景剪影。`uv` 先移到人物位置，然后用一系列 `box2d`、圆形距离和旋转构造帽子、脸、领子、躯干、手、箱子、腿。变量 `man` 是一个二值 mask，最后在腿部以上把背景颜色乘黑：

```glsl
if (tuv.y > -.06) col *= man;
```

这让人物保持海报式剪影，不需要作为 3D SDF 参与场景 march。

## 重写简介

一个电影海报复刻 shader。它用 3D SDF/raymarch 搭出街景、房屋、窗户、围栏、路灯和湿地面，用材质 ID 做局部条纹、砖缝、shadow、AO 与水坑反射；体积光束单独 march 并在命中距离前累积雾光；前景人物则用屏幕空间 2D SDF 画成黑色剪影。最终通过暗角、噪声和 gamma 得到接近黑白电影海报的构图。

在学习地图里，它是“复刻参考图如何拆模块”的案例。它说明 CineShader 不一定追求通用引擎结构，很多时候会为了固定画面专门设计几何、光束和前景遮罩。

## 教学拆解

建议按七步读：

1. 先看参考画面，把它拆成建筑背景、强光束、湿地面、人物剪影四层。
2. 再读 `toWorld` 和 `rayDir`，确认固定相机如何对齐海报构图。
3. 再读 `map` 里的 `Hit id`，理解每类物体如何被材质 ID 区分。
4. 再读窗户 folding，学习如何用一次几何复用左右墙面。
5. 再读 `lights`、`shadow` 和 `aof`，理解黑白海报中的局部明暗。
6. 再读 spotlight march，理解体积光为什么单独处理。
7. 最后读 2D `man` mask，理解前景剪影为什么不必做成 3D。

练习时可以先注释男人剪影，只看 3D 街景；再注释 spotlight，只看构图缺少光束后的变化；最后把 `puddle` 关掉，观察湿地反射对海报气氛的贡献。

## 可复用技巧

- 固定镜头复刻可以大胆使用专用 SDF 和 folding，不必做通用建模系统。
- `Hit(d,id,p)` 比单纯距离更适合复杂场景，因为材质需要局部坐标和 ID。
- 体积光束单独 march，可以避免污染主场景法线、shadow 和 AO 逻辑。
- 前景剪影可以用 2D SDF 叠加，成本低且构图可控。
- 水坑反射可用一次简化二次 march 实现，不必做完整路径追踪。

## 局限

- 这是固定电影海报构图，镜头自由移动后很多几何会露馅。
- 人物是 2D mask，不会被场景光照、遮挡或反射真实影响。
- 体积光是经验累积，不是物理散射。
- 代码经过 shader shrinker 处理，可读性比普通教学 shader 差一些。

## 二次复查记录

### 学习定位

这个 shader 应该放在“CineShader 固定构图 / 3D 街景加 2D 剪影”这一类。它的学习价值不是通用场景引擎，而是如何把一张电影海报拆成几个专用层：SDF 建筑街景、材质 ID 光照、单独体积光束、湿地反射、前景人物 2D mask。

### 源码确认

`map(p)` 返回 `Hit(d,id,p)`，通过 `minH` 宏在更新最近距离时同时保存材质 ID 和局部坐标。`toWorld` 在场景开头做固定旋转和平移，把所有 SDF 对齐到海报机位。窗户和墙面大量使用轴向 folding 复用几何，而不是建通用房屋模型。`lights` 根据 `h.id` 给地面、窗框、百叶窗、路灯等分配不同条纹、specular 和亮度。

`scene` 先 march 主 SDF，命中后用差分 `N` 求法线，再调用 `lights`。地面命中且 `puddle(h.p)` 为真时，会反射射线并再次 march，叠加湿地反射。体积光没有放进 `map`，而是对 `beam(q)` 沿视线单独累积，并限制在主命中距离之前。人物从 `box2d` 和圆形 mask 组成，最后直接把背景颜色乘黑。

### 和相邻案例的区别

它和普通 SDF 城市场景不同，很多几何只为固定镜头成立；也和纯 2D 海报 shader 不同，背景确实有 3D march、shadow、AO 和反射。它最值得学的是分层取舍：前景人物用 2D，因为构图稳定且成本低；街景用 3D，因为需要光束、深度和反射。

### 学习建议

读它时先按画面层拆：建筑、光束、地面反射、人物。不要一开始追每个 `box` 常量。这个案例适合写“参考图复刻方法论”：先确定哪些元素需要 3D，哪些可以用 2D mask，哪些光效需要单独 march。

## 质量审计记录

- 分类确认：应归入构图/电影化/海报复刻参考，而不是普通 SDF 建筑或角色案例。它的主线是固定参考图拆层与专用化实现。
- 技术可信度：现有分析准确覆盖 `Hit(d,id,p)`、固定相机变换、建筑 folding、材质 ID、湿地反射、独立光束 march 和 2D 前景剪影。需要保留“固定镜头成立”的边界。
- 学习价值：适合讲 CineShader 的取舍：哪些元素需要真实 3D，哪些用屏幕空间 mask 更高效，哪些光效应独立于主 SDF 管线。
- 对照关系：可与普通城市场景、纯 2D 海报、Eve 角色场景和体积光案例对照；本例负责说明复刻参考图的模块拆解方法。
