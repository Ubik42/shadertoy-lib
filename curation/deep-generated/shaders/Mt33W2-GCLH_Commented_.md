# GCLH [Commented]

```yaml
id: Mt33W2
name: GCLH [Commented]
author: Yusef28
source_url: https://www.shadertoy.com/view/Mt33W2
local_folder: assets/love-top-1000/000133-Mt33W2-GCLH_Commented_
thumbnail: assets/love-top-1000/000133-Mt33W2-GCLH_Commented_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_commented_tile_dna_raymarch_deep
draft_source: curation/generated/shaders/Mt33W2-GCLH_Commented_.md
```

## 视觉判断

画面是一个低机位穿过红黑棋盘地砖的 raymarch 场景，空间里悬挂或竖立着多条 DNA 双螺旋结构，远处有强烈的橙色太阳/光环和雾状背景。前景地砖有反射，高光偏橙，整体像一个练习相机、地面、灯光和反射的 demoscene 场景。

这个案例的学习价值很高，因为运行版源码保留了大量解释性注释，适合把“重复地砖 + helix SDF + 路径相机 + cubemap 反射 + 一次反射追踪”串起来读。草稿里误判了 audio-reactive；实际源码没有音频采样。

原始标签包括：plane, helix, tiling, tile, ground, dna。

原始描述线索：Tiled floor, camera and lighting practice with the DNA from other shaders added The shader will "run out of color" at around 5 - 10 minutes. Haven't figured that part out yet, maybe it's the noise function.

## 代码理解

这是 image + common 结构。`common.glsl` 中主要是旧版本长注释，真正运行逻辑在 `image.glsl`。它采样一个 cubemap 作为天空和反射环境。

- GLSL 行数：602
- GLSL 字节数：16469
- 主要函数名：`calculateAO`, `helix`, `lighting`, `mainImage`, `map`, `normal`, `path`, `rnd`, `rot`, `rot2`, `roundBox`, `rtrace`, `tile`, `trace`
- 关键技术：SDF repeated tiles、DNA helix SDF、raymarching、path camera、fisheye projection、AO、cubemap reflection、single-bounce reflected march、procedural sky halo

### 地砖 SDF

`tile(p)` 先把 xz 空间重复到 1 单位 cell：

- `p.xz = mod(p.xz, 1.) - 0.5`

然后用 `roundBox(p, vec3(0.47), 0.019)` 生成一个接近占满 cell 的圆角盒。由于 y 方向也参与 box，结果不是无限平面，而是一层有厚度的重复块状地砖。

这种写法比普通 plane 更有教学意义：地面本身就是可 raymarch 的几何块，能产生法线、AO、反射和格缝。

### DNA helix SDF

`helix(p)` 先对 xz 做 20 单位大重复：

- `p.xz = mod(p.xz, 20.) - 10.`

再按高度旋转横截面：

- `p.xz *= rot(p.y * PI / 7.)`

两个主螺旋由 `length(p.xz +/- vec2(1,0)) - 0.2` 生成。横向连接杆来自：

- `p.y = mod(p.y,.4)-.2`
- `bar = max(length(p.yz)-0.07, abs(p.x)-.9)`

最后用 `min(min(cyl1, bar), cyl2)` 合并双螺旋和横杆。这个函数是一个很清楚的“用重复和旋转把简单圆柱变成 DNA”的例子。

### 场景 map 和 tracing

`map(p)` 非常直接：

- `return min(tile(p), helix(p));`

`trace` 最多 96 步，步长乘 0.75 保守推进；`rtrace` 最多 48 步，用于反射 ray。命中后用三轴有限差分计算 normal，并用 5 次采样的 AO 减暗接触缝隙。

### 路径相机和 fisheye

相机沿 z 前进：

- `lk = vec3(0, 3.7, iTime*6.)`
- `ro = lk + vec3(0, .05, -.25)`

`path(z)` 用 `sin(z/36.)*cos(z/18.)` 生成横向摆动，`lk.xy` 和 `ro.xy` 都加这个 path，使镜头顺着弯曲路径前进。uv 经过：

- `uv = normalize(uv) * tan(asin(length(uv)))`

形成鱼眼变形，缩略图里地砖前景夸张透视就来自这里。

### 光照、反射和天空光环

`lighting` 包含点光方向、距离衰减、diffuse、specular、Fresnel、AO、cubemap reflection 和随机 tile 色。地砖颜色由 `rnd(floor(sp.xz))` 决定，所以棋盘格有红黑变化。

主命中后还会计算 `refRay = reflect(rd, sn)`，再用 `rtrace` 找反射命中点，补上 `lighting(rsp, rsn, lp, refRay)*0.3`。这是一种低成本“地面反射里还能看到场景”的方法。

天空的橙色环不是物理太阳，而是作者保留的意外公式：

- `1./pow(abs(length(rd.xy)-0.4), 1./3.)`

它在 ray 方向半径接近 0.4 处形成明亮圆弧，配合 cubemap 成为背景太阳环。

## 重写简介

GCLH [Commented] 是一个注释友好的 SDF 地砖 + DNA helix raymarch 场景。它用 mod 重复圆角盒生成厚地砖，用高度相关旋转生成双螺旋 DNA，再通过路径相机、鱼眼投影、AO、cubemap 环境反射和一次反射追踪组织成红黑地面与橙色太阳环空间。它的学习价值在于代码把每个步骤写得很直白，适合作为从 primitive 到完整场景的桥梁案例。

## 教学拆解

1. 用 `mod` 在 xz 平面重复 tile cell。
2. 用 `roundBox` 让地面拥有可光照的厚度和格缝。
3. 用 y 相关旋转把两根圆柱扭成 DNA 双螺旋。
4. 用 y 方向重复的短柱连接两条螺旋。
5. 用 `min(tile, helix)` 合并场景。
6. 用路径相机和 fisheye 强化穿行感。
7. 命中后做 AO、cubemap reflection 和一次反射追踪。

## 可复用技巧

- 教学场景的 `map` 可以很简单，复杂度放在几个清楚的 primitive 函数里。
- DNA/绳索/螺旋结构可用“横截面随高度旋转”的方式构造。
- 反射不一定要递归多次，一次 `rtrace` 已能增强地面质感。
- Cubemap 同时作为天空和反射源，可以让材质更统一。
- 注释版 shader 很适合做知识库教材，因为每个公式意图较明确。

## 局限

- 地砖和 DNA 都是硬 SDF，缺少真实粗糙度、阴影层级和材质参数化。
- 随机 tile 色会随坐标长期变化，作者也提到长时间运行会“run out of color”。
- 天空太阳环来自艺术公式，不是物理大气或光源模型。
- common 中保留旧版本注释，读代码时要区分旧实验和当前运行路径。

## 二次复查记录

这个条目适合放在“从 primitive 走向完整 SDF 场景”的桥梁位置。它的 `map` 很克制，只是 `min(tile, helix)`，但场景完整度来自相机路径、鱼眼投影、cubemap、AO、地面反射和天空光环。它能让读者看到：完整画面未必需要很多物体，关键是空间、材质和镜头组织。

DNA helix 是很好的程序造型教材。两根圆柱本身很普通，真正的双螺旋来自“横截面随 y 高度旋转”；横杆再通过 y 方向重复切成一段段连接。这种写法可迁移到绳索、弹簧、柱状花纹、螺旋栏杆等结构。

一次反射追踪也值得单独讲。地砖命中后用 `reflect(rd,sn)` 发出 `rtrace`，只追 48 步并把反射结果按 0.3 混入。它不是路径追踪，但能显著提高地面质感，是 raymarch 场景里性价比很高的“第二层可见性”。注释版源码让这些步骤相对清楚，适合做教学拆解。

## 质量审计记录

审计结论：这是注释友好的 SDF 地砖、DNA 双螺旋、路径相机和一次反射教学案例，源码没有明确统一许可证。它应放在 geometry.sdf-primitives-composition / commented raymarch scene 节点，而不是音频或复杂生物分类。

教学拆解应按构建顺序讲：`tile` 用 `mod` 和 `roundBox` 生成有厚度的重复地砖；`helix` 用随 y 旋转的横截面、两根圆柱和短横杆构造 DNA；`map=min(tile,helix)` 保持场景主函数简单；路径相机和 fisheye 提供穿行感；命中后 AO、cubemap、一次 `rtrace` 反射和橙色天空环补足完整画面。它很适合作为“少量 primitive 如何组织成完整 raymarch 场景”的教材。

质量边界：天空光环是艺术公式，地砖随机色长期运行有作者提到的异常，材质不是真实 PBR。手册中应配 `tile -> helix -> map -> reflection` 的分步图。
