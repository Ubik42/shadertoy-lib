# Triangulated Heightfield Trick

```yaml
id: XlcBRX
name: Triangulated Heightfield Trick
author: fizzer
source_url: https://www.shadertoy.com/view/XlcBRX
local_folder: assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick
thumbnail: assets/love-top-1000/000139-XlcBRX-Triangulated_Heightfield_Trick/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_triangulated_heightfield
```

## 简介

一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。

## 视觉理解

画面是低多边形山地高度场：三角面片清晰可见，远处有雾化，地形颜色从绿色低地过渡到浅色高峰。视觉重点不是自然材质，而是“高度场被真实三角网格 raytrace”的几何结构。

原始描述说明这是一个 raytrace triangulated heightfield 的技巧：每测试一个三角形只采样一次 heightfield，把 ray-vs-triangle 降成 ray-vs-plane。

## 代码理解与教学拆解

### Pass 与数据流

单 Image pass。`height()` 用 value noise + fbm 生成高度场。核心函数是 `tr2(o, r)`：它先把射线推进到高度场上界 `maxh`，再在 xz 平面的 uniform grid 中做 DDA 遍历。

每个 grid cell 被对角线分成两个三角形。算法维护三个三角顶点 `ta/tb/tc`，每走到新 cell 或跨过 cell 对角线，只更新新进入的那个顶点高度。这样每步只需要一次 `height()`，而不是为当前三角形重新采三次高度。命中测试用 `hn = cross(ta-tb, tc-tb)` 得到三角面法线，`hh = dot(ta-o,hn)/dot(r,hn)` 是 ray-plane 交点；如果交点落在本 step 的 `t0..t1` 区间内，就认为命中当前三角。

主函数还用同一个 `tr2()` 发射 shadow ray。命中后用 checkerboard 区分三角边、按高度调色，再加 directional light 和 fog。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

数据流很短：`height()` 生成规则网格顶点高度，`tr2()` 沿 xz grid 遍历三角形并返回命中点，`nn` 保存命中三角法线；`mainImage()` 用同一个 `tr2()` 先追主射线，再沿光线追一次阴影。它的重点不在材质，而在“无需 mesh buffer，也能把规则高度场当三角网格精确求交”。

### 核心函数与带注释代码

`height()` 是普通程序高度函数，但 `tr2()` 不是沿 `p.y-height(p.xz)` 做阈值 march。它先把射线推进到高度场上界，确定当前方格 `oc`，再根据方格对角线选择初始三角的第三个顶点。

```glsl
if(o.y > maxh)
    o += r * (maxh - o.y) / r.y;

vec2 oc = vec2(floor(o.x), floor(o.z));
ta = vec3(oc.x,      height(oc + vec2(0,0)), oc.y);
tc = vec3(oc.x + 1., height(oc + vec2(1,1)), oc.y + 1.);
tb = (fract(o.z) < fract(o.x))
   ? vec3(oc.x + 1., height(oc + vec2(1,0)), oc.y)
   : vec3(oc.x,      height(oc + vec2(0,1)), oc.y + 1.);
```

`ta/tb/tc` 是当前三角的三个真实 3D 顶点。这个初始化阶段需要 3 次高度采样；后面进入 `SINGLE_SAMPLE` 模式后，相邻三角会复用其中两个点。

每一步 traversal 先计算当前 ray 在 x/z cell 边界和方格对角线上的下一个交点，得到当前三角有效的 `t0..t1` 区间。随后只做 ray-plane 测试：

```glsl
vec3 hn = cross(ta - tb, tc - tb);
float hh = dot(ta - o, hn) / dot(r, hn);

if(hh > t0 && hh < t1) {
    nn = hn;          // 命中三角面，法线直接来自三角面
    return o + r*hh;
}
```

命中条件是“平面交点落在当前三角穿越区间内”，不是“高度差足够小”。因此它不会像普通 height raymarch 那样在山脊附近靠阈值试探，而是按真实三角面求交，保留 low-poly 硬边。

没命中时，`SINGLE_SAMPLE` 分支只为新进入的顶点采一次高度。跨对角线时更新 `tb`；跨 x/z cell 边界时滚动三角顶点，并推进 `oc/c`：

```glsl
vec3 tnew = vec3(oc + offset, height(oc + offset)).xzy;

if(dt >= t0 && dt < c.x && dt < c.y) {
    tb = tnew;        // 跨方格对角线，只换第三点
} else {
    ta = tb; tb = tc; tc = tnew; // 或反向滚动，复用两个旧顶点
    oc.xy += rs.xz * ss;
    c.xy += dd.xy * rs.xz * ss;
}
```

这段是本技巧的核心：规则网格相邻三角共享两个顶点，所以每跨一步只需要一个新 height sample。把 `SINGLE_SAMPLE` 关掉，代码会每步重采三个顶点，逻辑更直接但失去算法亮点。

`mainImage()` 还把 `tr2()` 当 shadow tracer 用：

```glsl
vec3 rp2 = tr2(rp + n*1e-4 + ld*1e-4, ld);
if(distance(rp, rp2) < 1000.) col *= .4 * vec3(.65,.65,1);
```

主可见性和阴影共用同一套三角 traversal，保证 low-poly 面和遮挡来自同一张离散高度场。

### 教学拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：相机射线与解析几何求交、地形、山谷、沙漠与自然场景。难度 4，定位：进阶样本。

学习说明：

一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。

学习要点：
- 高度场 ray tracing 可以沿 xz grid 遍历，不必做 SDF sphere tracing。
- 将每个方格拆成两个三角面后，可把 ray-vs-triangle 简化为 ray-vs-plane + 当前 step 区间判断。
- 保留上一步三角顶点，只更新一个新顶点，是减少 height sampling 的关键。
- 主射线和阴影射线可共用同一个 traversal 函数，算法结构清晰。

练习方向：
- 先用规则 xz 方格高度场生成低多边形地形，不做 SDF sphere tracing，只沿网格 cell 顺序 traversal。这里的地形是单值高度函数，每个 xz 位置只有一个 y 高度；算法利用这一点沿网格前进，而不是在三维空间里按距离场安全步进。
- 把每个方格拆成两个三角形，对当前三角面做 ray-plane 求交，并检查交点是否落在当前 step 区间内。命中条件不是“距离小于阈值”，而是射线与当前三角平面的交点是否出现在本次穿过的 cell 范围内。这个判断能让低多边形地形保留清晰三角面。
- 实现“跨边只更新一个新顶点高度”的缓存策略，统计每步 height sample 数量，对比每格重新采三点的成本。规则网格相邻三角共享顶点，跨到下一格时大部分顶点可以复用；这个缓存是本技巧减少 height sample 的核心，而不是单纯换了求交公式。
- 让主可见射线和 shadow ray 共用同一个 traversal 函数，观察三角面法线、硬边阴影和 low-poly 风格的一致性。主射线负责找到可见三角，阴影射线负责检查光路是否被更高三角挡住；共用 traversal 能保证阴影和可见几何基于同一套离散地形。
- 与连续高度函数的 log-bisection tracing 做对照，说明本技巧适用于规则三角高度场，不适合悬垂、洞穴或任意 mesh。它的优势是低多边形稳定、采样少、法线明确；限制是必须是单值高度场，低角度视线和远距离 traversal 仍可能带来较高步数。
- 增加 DDA 状态面板。显示当前 xz cell、对角线三角选择、`t0/t1` 区间、候选跨边距离、当前三角三个顶点和对应 height sample 来源。
- 做 SINGLE_SAMPLE 对比。每格三点重采、跨边单点更新、缓存错误示例三版并排，直接展示采样成本和错顶点导致的裂缝。
- 建命中判定示意。ray-plane 交点、当前 cell 穿越区间、三角面法线和最终命中/未命中状态逐步显示，避免把它误解为高度差阈值 march。
- 做系列对照入口。和 `tlXSzB` 第二版共同展示：square diagonal grid vs equilateral triangle grid、程序高度 vs 纹理高度、wireframe/barycentric 差异。
- 前端展示建议：提供 grid DDA stepper、triangle cache view、single-sample benchmark、shadow ray reuse view、series comparison 和“单值高度场限定”提示。

## 其他信息

### 可复用技巧

- 高度场 ray tracing 可以沿 xz grid 遍历，不必做 SDF sphere tracing。
- 将每个方格拆成两个三角面后，可把 ray-vs-triangle 简化为 ray-vs-plane + 当前 step 区间判断。
- 保留上一步三角顶点，只更新一个新顶点，是减少 height sampling 的关键。
- 主射线和阴影射线可共用同一个 traversal 函数，算法结构清晰。

### 局限

- 仅适用于规则网格高度场，不处理悬垂、洞穴或多层地形。
- `tr2()` 最多 450 步，远距离或低角度视线仍可能成本较高。
- 法线来自命中三角面，刻意保留 low-poly 外观，不适合光滑地形材质。

### 二次复查记录

Triangulated Heightfield Trick 是“高度场精确三角遍历”的基础算法条目，应放在地形章节的核心位置。它既不是 SDF sphere tracing，也不是普通 height raymarch；它把规则高度场当成真实三角网格，沿 xz grid 做 traversal，每一步只测试当前三角面。

`tr2` 的关键是状态复用。每个方格拆成两个三角形，初始三角需要三个高度样本；之后每跨到相邻三角，只更新新进入的那个顶点高度，另外两个顶点复用。因此 `SINGLE_SAMPLE` 模式下，每一步只调用一次 `height()`，但仍然得到 ray-plane 交点和三角面法线。命中判断不是“高度差足够小”，而是 ray 与当前三角平面的交点是否落在当前 traversal 区间内。

教学上它适合回答“为什么低多边形地形不一定要 mesh buffer”。只要地形是规则高度网格，就可以在 shader 内按 grid cell 逐步穿越，并用同一个 `tr2` 做主射线和 shadow ray。局限也清楚：它不能表达悬垂、洞穴或多层地貌。

### 质量审计记录

审计结论：这是规则高度场三角网格 traversal 的核心算法案例，源码没有明确统一许可证。它应放在 geometry.heightfield-tracing / triangulated heightfield 节点，并与普通高度场 march、DDA 和低多边形地形章节交叉引用。

教学拆解应以 `tr2` 为中心：射线先进入高度场上界，再沿 xz uniform grid 做 DDA；每个格子被拆成两个三角形，维护当前三角的三个顶点，高度样本在跨三角时只更新新进入的那个顶点；命中测试是 ray-plane 交点是否落在当前 `t0..t1` 区间，而不是距离阈值。主射线和阴影射线共用同一个 traversal，显示了算法的完整性。

质量边界：只适用于规则网格高度场，不能表达悬垂、洞穴或多层结构；最多步数和低角度视线仍有成本。手册中应配 SINGLE_SAMPLE 状态复用示意，和连续高度函数二分追踪做对照。
