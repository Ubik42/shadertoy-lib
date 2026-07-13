# Möbius balls

```yaml
id: ldl3zr
name: Möbius balls
author: xTr1m
source_url: https://www.shadertoy.com/view/ldl3zr
local_folder: assets/love-top-1000/000117-ldl3zr-M_bius_balls
thumbnail: assets/love-top-1000/000117-ldl3zr-M_bius_balls/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_moebius_sdf_ibl_reflection_deep
```

## 简介

一个结合 Möbius 带造型、环形球重复和 IBL 材质的 raymarch shader。几何上，它用极坐标截面半扭转构造 Möbius 带，用角度重复生成 12 个小球，再和中心球做距离场并集；材质上，它用 cubemap 模糊采样做环境光，用纹理调制颜色和粗糙度，用 Fresnel 和最多 3 次反射增强真实感，最后用距离场 AO 压出接触关系。

在学习地图里，它是从“会写 SDF primitive”走向“能做完整程序雕塑”的案例。它展示了坐标变换、domain repetition、集合运算、IBL、Fresnel、反射和 AO 如何结合。

## 视觉理解

画面是一个由 Möbius 带、中心球和一圈小球组成的 raymarched 物体。材质像旧石头或木质陶土，表面有纹理、粗糙反射和环境光照。背景是模糊的自然环境，物体边缘有高亮，内部环带和小球互相穿插，形成一种“拓扑雕塑”的感觉。

它的独特之处在于几何和材质都比较完整。几何上，它不是单个 SDF primitive，而是 Möbius 带、重复球阵列和中心球的组合；材质上，它不是简单 Lambert，而是使用 cubemap 做 image based lighting，叠加 Fresnel、roughness、贴图调制、环境背景和多次反射。

这个 shader 适合放在“复杂 SDF 造型与 IBL 材质”章节。它可以连接两条学习线：一条是如何用坐标变换构造 Möbius 带，另一条是如何让 raymarch 物体看起来像真实材料而不是纯数学灰模。

依赖输入：`iChannel0` 是 cubemap 环境，`iChannel1` 和 `iChannel2` 是表面颜色/粗糙度相关纹理。资源缺失时，材质可信度会明显下降。

## 代码理解与教学拆解

### 当前代码阅读

基础旋转函数是：

```glsl
vec2 r(vec2 v,float y)
{
    return cos(y)*v + sin(y)*vec2(-v.y,v.x);
}
```

后面几乎所有造型都靠它完成。`rp(inout vec3 p, float n)` 是绕 y 轴的角度重复：把 `p.xz` 转成极坐标，按 `2*pi/n` 折回一个扇区，再转回笛卡尔坐标。`spheres(vec3 p)` 先 `rp(p,12.0)`，再把 x 偏移到半径 5 附近，最后画一个半径 0.75 的球，因此得到环绕 Möbius 带的一圈小球。

Möbius 带的核心在 `moebius(vec3 p, vec3 q)`：

```glsl
float a = atan(p.z,p.x);
vec2 p2 = vec2(length(p.xz), p.y);
p2.x -= q.z;
p2 = r(p2, a*0.5);
float d = abs(p2.y)-q.x;
d = max(d, abs(p2.x)-q.y);
```

`a` 是绕 y 轴角度，`p2` 是当前点在“环的半径-高度”截面上的坐标。关键是 `p2 = r(p2, a*0.5)`：截面随绕环角度旋转一半角度，走完整一圈后截面只转半圈，这就是 Möbius 带的一次扭转。后面的 `max` 把截面裁成矩形带状距离。

`dualmoebius` 使用外带和内带的组合：

```glsl
return smax(moebius(...), sinv(moebius(...)));
```

这里 `sinv` 翻转距离符号，`smax` 做集合裁剪，得到有厚度和内外边界的带状结构。

场景函数 `f(vec3 p)` 组合三类形体：

```glsl
return smin(sphere(p, 3.0), smin(spheres(q), dualmoebius(q)));
```

`sphere(p,3.0)` 是中心大球，`spheres(q)` 是 12 重重复小球，`dualmoebius(q)` 是扭带。`q` 随时间旋转，让小球和 Möbius 带产生缓慢运动。

raymarch 主循环最多 80 步，每步取 `d=f(p+q*t)`，用 `t += d.x*0.95` 前进。命中后用三轴有限差分估算法线。然后 `getcolor` 负责材质。

材质端先用 cubemap 作为背景：

```glsl
vec4 background = vec4(texture(iChannel0, ray).xyz, 0.0);
```

如果命中物体，就从 `iChannel1` 取颜色调制，从 `iChannel2` 取粗糙度相关变化。`textureBlured(iChannel0, normal)` 近似一个模糊环境光照，它不是预过滤 cubemap，而是手动在六个主方向附近做多次采样再按法线方向混合。

Fresnel 控制反射权重：

```glsl
float fresnel = fresnel_bias + (1.0 - fresnel_bias) * max(1.0 - dot(normal,-ray), 0.0);
fresnel = pow(fresnel, fresnel_pow);
```

返回的 `vec4 foreground` 中，`rgb` 是物体颜色，`a` 近似反射/透明因子。主循环支持最多 3 次反射：每次记录当前颜色和因子，然后把射线 `q=reflect(q,normal)`，从命中点继续出发。最后按因子把多次反射累加。

AO 使用沿法线的距离场采样：

```glsl
sum += (len - f(v + n * len).x) * att;
```

如果法线方向上很快遇到几何，`f` 的距离会比采样长度小，遮蔽就增加。它让小球、带和中心球的接触区域更压暗。

### 教学拆解

建议按七步读：

1. 先读 `r` 和 `rp`。理解旋转和绕轴重复是所有结构的基础。
2. 再读 `moebius`。重点看截面为什么要旋转 `a*0.5`。
3. 再读 `spheres`。角度重复如何把一个球变成一圈球。
4. 再读 `f`。中心球、小球和 Möbius 带如何用 `smin` 合并。
5. 再读 raymarch 和法线。确认命中、法线、反射起点的流程。
6. 再读 `getcolor`。IBL、纹理、roughness 和 Fresnel 在这里汇合。
7. 最后读 AO 和反射累加。它们让复杂几何之间有接触和层次。

练习时可以先只返回 `dualmoebius(q)`，单独观察 Möbius 带；再只返回 `spheres(q)`，理解 domain repetition；最后关闭 `textureBlured` 或 Fresnel，看材质从环境照明退化成普通贴图的变化。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。

学习说明：

一个结合 Möbius 带造型、环形球重复和 IBL 材质的 raymarch shader。几何上，它用极坐标截面半扭转构造 Möbius 带，用角度重复生成 12 个小球，再和中心球做距离场并集；材质上，它用 cubemap 模糊采样做环境光，用纹理调制颜色和粗糙度，用 Fresnel 和最多 3 次反射增强真实感，最后用距离场 AO 压出接触关系。

在学习地图里，它是从“会写 SDF primitive”走向“能做完整程序雕塑”的案例。它展示了坐标变换、domain repetition、集合运算、IBL、Fresnel、反射和 AO 如何结合。

学习要点：
- `moebius()` 的关键是把点转到“半径-高度”截面后旋转 `a*0.5`，绕环一圈截面只转半圈，从而形成 Möbius 扭转。
- `rp(p,n)` 用极角折叠绕 y 轴重复，`spheres(q)` 只定义一个球就得到一圈 12 个小球。
- `f(p)` 把中心球、环形重复小球和 `dualmoebius` 合并，是“拓扑主形体 + 装饰重复 + 中心体块”的完整程序雕塑。
- `getcolor` 结合 cubemap 背景、模糊环境采样、纹理调色、Fresnel 和最多 3 次反射，让数学 SDF 变成可信材质物体。
- 距离场 AO 沿法线采样周围几何，负责压暗小球、带和中心球的接触区域，是复杂雕塑层次的重要来源。

练习方向：
- 先只返回 `dualmoebius(q)`，把截面旋转系数设为 `0`、`a`、`a*0.5` 三档，并用固定纯色和法线视图对比普通环带、全扭转带与 Möbius 半扭转带的拓扑差别。
- 单独显示 `spheres(q)`，给 `rp(p,n)` 的角度 cell id 上色，分别测试 6、12、24 份绕轴重复，观察重复数如何影响小球间距、遮挡密度和 raymarch 命中稳定性。
- 给中心球、小球环和 Möbius 带做独立开关，同时输出 `vec3(d, u, v)` 中的距离与坐标调试色，确认“主拓扑形体 + 装饰重复 + 中心体块”的组合关系没有被材质掩盖。
- 把材质拆成纯法线、cubemap diffuse、模糊环境反射、Fresnel、多次反射 bounce、距离场 AO 六层，每加一层截图记录它对金属/玻璃可信度和 GPU 成本的贡献。
- 替换 cubemap 与 roughness/纹理资源，再做一个程序渐变环境作为 fallback，对比外部资源质量、模糊半径和色调如何改变 IBL 观感。
- 迁移练习时只复用 Möbius 坐标构造与角度重复算法，材质部分重新绑定项目自己的环境贴图、反射次数和授权来源，避免把外部资源依赖误当成几何公式的一部分。
- 增加拓扑误差测试。把半扭转截面的宽度调大、半径调小或重复球半径调大，观察 Möbius 带自交、球环穿插和 AO 过暗的情况，帮助区分数学构造成立与视觉雕塑成立。
- 做展示镜头表。正面、侧面、俯视和贴近小球四个视角分别检查拓扑、重复装饰和材质反射是否可读；完整程序雕塑不能只依赖默认相机的一张好看截图。

### 学习拆解与前端展示补充

- 增加 Möbius-construction panel。展示环形截面坐标、角度 `a`、截面旋转 `0/a*0.5/a`、带宽/厚度和半扭转前后形体。
- 做 repetition-and-composition view。单独显示中心球、12 重角度重复小球、`dualmoebius`、smin 合并和接触 AO 区域。
- 建 IBL-material split。分层输出 cubemap background、texture color、roughness texture、manual blurred cubemap、Fresnel、3 次反射 bounce 和 distance-field AO。
- 做 topology-error stress test。扫描截面宽度、主半径、小球半径、重复数，标注自交、穿插、AO 过暗和默认镜头掩盖的问题。
- 前端展示建议：提供 geometry-only tabs、cross-section twist slider、repetition cell overlay、IBL/reflection toggles、resource dependency badges 和“拓扑 SDF + IBL 程序雕塑非单公式 Möbius demo”提示。

## 其他信息

### 可复用技巧

- Möbius 带可以通过“环形截面 + 半角旋转”构造。
- `atan + mod` 的角度折叠适合绕轴复制球、柱、花瓣等结构。
- SDF 场景里可以把距离和纹理坐标打包到 `vec3(d, u, v)`。
- 模糊 cubemap 采样能快速提供近似 IBL。
- Fresnel 和少量反射 bounce 能显著提升 raymarch 材质可信度。
- 沿法线采样距离场是实现 AO 的通用技巧。

### 局限

- `textureBlured` 是手工近似，不等同于真正预积分环境贴图。
- 多次反射、80 步 raymarch 和 AO 采样叠加后成本较高。
- `smin/smax` 这里是硬选择，没有平滑混合半径，局部过渡可能偏硬。
- 材质强依赖外部 cubemap 和纹理，换资源会改变整体观感。

### 二次复查记录

### 学习定位

这个 shader 应该放在“拓扑 SDF 造型 / Möbius 带与 IBL 材质”这一类。它的价值不只是 Möbius 带公式，而是把拓扑造型、环形重复球、中心球、cubemap 环境光、Fresnel、多次反射和 AO 做成完整雕塑。

### 源码确认

`rp(p,n)` 把 `p.xz` 转成极角并按 `2*pi/n` 折叠，是一圈小球的重复基础。`moebius(p,q)` 先取绕 y 轴角度 `a = atan(p.z,p.x)`，再把点转到“半径-高度”截面，关键一步是 `p2 = r(p2, a*0.5)`：绕环一圈截面只旋转半圈，从而形成 Möbius 扭转。`dualmoebius` 用内外两个带状距离裁出厚度。

`f(p)` 将中心球、`spheres(q)` 和 `dualmoebius(q)` 组合。材质在 `getcolor`：miss 时直接采 cubemap；hit 时用 `iChannel1` 调颜色、`iChannel2` 调 roughness，`textureBlured(iChannel0, normal)` 近似漫环境光，再用 Fresnel 生成反射权重。主循环最多做 3 次反射，并用距离场 AO 压暗接触区域。

### 和相邻案例的区别

它和普通 domain repetition 的区别在于重复球只是配角，Möbius 截面半角旋转才是主造型；和数学 SDF demo 的区别在于材质完成度较高，IBL 和反射让形体像真实物体。

### 学习建议

先单独返回 `dualmoebius(q)` 观察半扭转，再加入 `spheres(q)` 和中心球。材质部分建议先关闭反射 bounce，只看 cubemap diffuse，再逐步加 Fresnel 和 AO，理解真实感来自哪些层。

### 质量审计记录

- 分类确认：应归入空间折叠/拓扑 SDF 造型与 IBL 材质章节。它不是单个 Möbius 公式 demo，而是完整程序雕塑。
- 技术可信度：已有分析准确覆盖半角旋转 Möbius、角度重复球、中心球、smin 组合、cubemap 模糊环境、纹理调制、Fresnel、多次反射和 AO。需要记录外部资源对材质可信度的影响。
- 学习价值：适合作为“从数学形体到真实材质”的进阶案例。读者能同时学习拓扑坐标构造和 raymarch 物体材质包装。
- 对照关系：可与 More Fractal Ropes、Mandelbulb、A Lonely Diamond、IBL 材质球案例对照；本例代表拓扑 SDF + 环境照明完整化。
