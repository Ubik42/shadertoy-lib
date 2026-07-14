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

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::环路扫掠坐标与截面扭转
函数 f莫比乌斯记录(点, 带宽, 截面厚度, 主半径):
    环角 = f反正切(点.z, 点.x)
    截面点 = (f长度(点.xz) - 主半径, 点.y)
    [1] 截面点 = f旋转(截面点, 0.5 * 环角)
    纹理坐标 = (f旋转(截面点, 圆周率 / 4).y, 环角)
    距离 = f最大值(f绝对值(截面点.y) - 带宽, f绝对值(截面点.x) - 截面厚度)
    返回 (距离, 纹理坐标)
函数 f场景记录(世界点):
    中心点 = f旋转YZ(世界点, 0.1 * 时间)
    环点 = f旋转XZ(中心点, 0.5 * 时间)
    中心球 = f球记录(中心点, 3)
    重复球 = f球记录(f十二扇区折叠并平移(环点, 5), 0.75)
    外带 = f莫比乌斯记录(环点, 1.5, 0.75, 5)
    内带 = f莫比乌斯记录(环点, 0.75, 0.85, 5)
    带壳 = f硬交集合并(外带, f反转距离(内带))
    [2] 返回 f硬并集合并(中心球, f硬并集合并(重复球, 带壳))
函数 f主图像(像素坐标):
    (射线起点, 射线方向) = f构造旋转相机(像素坐标, 分辨率, 时间)
    对 路径段 从 0 到 2:
        [3] 命中数据 = f光线步进命中(射线起点, 射线方向, f场景记录, 80, 0.000001, 26; 步长系数0.95)
        命中点 = 射线起点 + 命中数据.距离 * 射线方向
        法线 = f六次中心差分法线(命中点, f场景记录, 0.001)
        [4] (局部颜色, 反射权重) = f环境纹理材质(命中数据, 法线, 射线方向, 通道0, 通道1, 通道2)
        [5] 遮蔽 = f十次法线距离场遮蔽(命中点, 法线, f场景记录)
        保存 路径颜色[路径段] = 局部颜色 * (1 - 反射权重) * 遮蔽
        保存 路径权重[路径段] = 反射权重
        如果 命中数据.距离 >= 26: 结束循环
        射线方向 = f反射(射线方向, 法线)
        射线起点 = 命中点 + 0.001 * 射线方向
    累积权重 = 1；最终颜色 = (0, 0, 0)
    按已保存路径段顺序: 最终颜色 += 累积权重 * 路径颜色；累积权重 *= 1.5 * 路径权重
    输出 RGB = 最终颜色；输出 alpha = 未写入
```

### 逻辑梳理

1. 单一 Image pass 从屏幕坐标构造相机射线；`iChannel0` 是 6 面、每面 256×256 的 cubemap，`iChannel1/2` 是两张 1024×1024、mipmap+repeat 的二维材质纹理，没有 Buffer 或帧间依赖。
2. 场景先让所有几何绕 `yz` 缓慢旋转，再让 Möbius 带和小球环额外绕 `xz` 旋转。中心球半径为 3；一个半径 0.75 的球经 12 扇区角度折叠后形成小球环。
3. Möbius 带把世界点化为“到环轴的半径差、高度”截面，并随环角旋转半角；外矩形带减去内矩形带得到厚壳。三类形体以硬最小值合并，同时保留获胜对象的二维纹理坐标。
4. 每条路径段最多做 80 次距离场推进，以 `d<=0.000001` 或 `t>26` 停止；命中点用 6 次中心差分重建法线，再读取环境和表面纹理。
5. 材质以 cubemap 提供背景和近似漫环境光，颜色纹理调制表面色，粗糙纹理配合 Fresnel 生成下一段反射权重；AO 再用沿法线的 10 次场查询压暗接触区。
6. 主循环最多保存 3 条射线路径段，即主射线加至多 2 条后续反射段；各段按前段 Fresnel 权重乘 1.5 依次累加，得到环境映照、边缘反射和内部层叠。
7. 源码只初始化和累加 `fragColor.xyz`，从未写 `fragColor.w`；Shadertoy 显示通常只关心 RGB，但 alpha 值在语言层面未定义，移植到合成管线时必须显式补写。

### 关键算法

**1. 半角截面旋转构造 Möbius 带。** 复用[环路扫掠坐标与截面扭转](../公共逻辑/环路扫掠坐标与截面扭转.md)。`a=atan(p.z,p.x)` 是绕 y 轴环角，`p2=(length(p.xz)-radius,p.y)` 是环的径向-高度截面。关键式 `p2=r(p2,a*0.5)` 让环角走完 `2π` 时截面只转 `π`，形成一次半扭转。本例以主半径 5、矩形截面近似和硬差集构造双层空心带，并把 `(截面纵向,环角)` 作为纹理坐标返回。带宽或厚度相对半径过大时会自交，这个距离构造并不自动保证拓扑可嵌入。

**2. 距离与纹理坐标同步选择。** 复用[距离场几何与材质载荷同步合并](../公共逻辑/距离场几何与材质载荷同步合并.md)：源码虽名为 `smin/smax`，实际只是比较 `.x` 后返回整条 `vec3(distance,u,v)`，没有平滑半径。这样中心球、小球和带壳谁的距离获胜，谁的 `yz` 纹理坐标就进入 `getcolor`；若只对距离做 `min`，交界处会取到错误对象的贴图坐标。`dualmoebius` 的硬交集同样返回获胜边界的载荷，等距处的结果由参数顺序决定。

**3. 三段非严格距离场步进。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，本例每段上限 80 步，推进量为 `0.95*d.x`，在 `d.x<=1e-6` 或更新后的 `t` 不再满足 `t<=26` 时停止。0.95 用于缓和组合场和 Möbius 盒距近似的非保守性。每段结束后无论命中还是越界，源码仍做 6 次法线场查询和 10 次 AO 查询；因此单段最坏是 `80+6+10=96` 次 `f`，三段最坏 288 次。变量 `steps` 只被写入而未使用，`mouse` 也不影响几何。

**4. 命中点的 57 次纹理采样材质。** `getcolor` 总会先从 cubemap 按射线方向采 1 次背景。命中时，`iChannel1` 采 1 次颜色，`iChannel2` 采 1 次粗糙度；`textureBlured` 对 cubemap 六个主轴分别调用 `textureAVG`，每次取 9 个方向，共 54 次。因此一个命中路径段合计 57 次纹理采样，未命中段只有背景 1 次。六轴结果按法线各分量映射后再做四次方加权，这只是手工低频环境近似，不是按粗糙度预过滤的 mip cubemap。

**5. 距离场 AO 与有限反射累加。** `ao` 从法线外侧 0.2 到 2.0 取固定 10 个样本，累加 `(采样长度-场距离)*衰减`，衰减每次减半，再输出 `1-max(sum*0.75,0)`；它衡量局部几何逼近，不是屏幕空间 AO。Fresnel 从偏置 0.125 和 `1-dot(n,-ray)` 得到，再平方并乘粗糙度、0.6，作为 `foreground.a`。主循环最多处理索引 0、1、2 三段，故“3 次反射”准确说是最多 3 个表面/背景段，而不是主命中后再追 3 条反射射线。

### 难点效果怎样形成

程序雕塑的可读性来自两组层次。几何层用半角截面旋转建立 Möbius 主体，用 12 扇区重复球制造穿插节奏，再以中心球稳定体量；材质层用同步携带的 UV 读取两张表面纹理，54 tap 低频 cubemap 提供环境底色，Fresnel 驱动有限反射，10 tap AO 压出球、带、中心体的接触关系。这里的 `smin/smax` 都是硬集合，交界没有平滑过渡；IBL 也只是手工模糊环境近似。

删掉 `textureBlured` 并以常量漫反射替代后，Möbius 半扭转、球环、中心球轮廓和 AO 接触阴影都保留，但材质失去随法线变化的环境色，变成贴图主导的平面着色。把反射路径数改为 1，首个表面的 Fresnel 边缘和环境底色仍在，多次镜面互见与亮部叠加消失，同时最多省去两段各 80 步、6 次法线、10 次 AO 和命中时 57 次采样。只删 AO 则材质反射仍完整，但小球贴近带面与中心球的区域不再压暗，穿插层次会显得漂浮。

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
