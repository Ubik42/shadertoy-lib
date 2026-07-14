# Traced Minkowski Tube

```yaml
id: 4lSXzh
name: Traced Minkowski Tube
author: Shane
source_url: https://www.shadertoy.com/view/4lSXzh
local_folder: assets/love-top-1000/000140-4lSXzh-Traced_Minkowski_Tube
thumbnail: assets/love-top-1000/000140-4lSXzh-Traced_Minkowski_Tube/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_minkowski_tube_no_raymarch
```

## 简介

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

## 视觉理解

画面是一个向前延伸的圆角方形隧道，内壁覆盖类似 Voronoi 蜂窝的红橙色块，中心逐渐变暗。它看起来像 raymarched tunnel，但作者明确强调：这个版本不使用 ray marching，而是解析求交后做 3D 函数映射和光照。

原始标签包括：raytracing, voronoi, tunnel, oldschool。它适合作为“老式 tunnel demo 如何提升到带 3D 法线/点光照”的教学样本。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f主图像(像素坐标, 分辨率, 时间):
    [1] 屏幕坐标 = (像素坐标 - 0.5 * 分辨率) / 分辨率.y + 视点摆动
    射线方向 = f归一化((屏幕坐标, 1))
    射线方向.xy = f旋转(射线方向.xy, 0.5 * f正弦(0.25 * 时间))
    射线方向.xz = f旋转(射线方向.xz, 0.5 * f正弦(0.25 * 时间))
    [2] 截面和 = f分量和((f绝对值(射线方向.xy) * (0.75, 1))^6)
    截面和 = f最大值(截面和, 1e-16)
    交点距离 = 截面和^(-1/6)
    [3] 表面点 = (0, 0, 2 * 时间) + 射线方向 * 交点距离
    基础法线 = f归一化(-f符号(表面点) * ((f绝对值(表面点.xy) * (0.75, 1))^5, 0))
    [4] 基础纹样 = f四面体近似纹样(2.5 * 表面点)
    对 坐标轴 属于 {x, y, z}:
        偏移纹样[坐标轴] = f四面体近似纹样(2.5 * (表面点 - 0.025 * 坐标轴单位向量))
    凹凸梯度 = (偏移纹样 - 基础纹样) / 0.025
    凹凸梯度 -= 基础法线 * f点积(基础法线, 凹凸梯度)
    扰动法线 = f归一化(基础法线 + 0.1 * 凹凸梯度)
    [5] 光源位置 = (0, 0, 2 * 时间 + 3)
    (光照方向, 光源距离) = f单位方向与长度(光源位置 - 表面点)
    漫反射 = f最大值(f点积(扰动法线, 光照方向), 0)
    镜面 = f最大值(f点积(f反射(-光照方向, 扰动法线), -射线方向), 0)^16
    伪反射 = f四面体近似纹样(2.5 * (表面点 + 0.5 * f反射(射线方向, 扰动法线)))
    衰减 = f最小值(1.5 / f最大值(1 + 0.25 * 光源距离 + 0.5 * 光源距离^2, 0.001), 1)
    [6] 表面颜色 = f红色调色(基础纹样)
    颜色 = f组合光照(表面颜色, 漫反射, 镜面, 伪反射) * 衰减
    输出颜色 = (f平方根(f钳制(颜色, 0, 1)), 1)
```

### 逻辑梳理

1. Image Pass 没有输入通道和反馈，像素先转成以屏幕中心为原点的视平面坐标，并叠加轻微平移与旋转。
2. 相机在截面中心，隧道截面固定，因此直接把射线的 `xy` 分量代入六次 Minkowski 范数，解析求出撞到内壁的距离。
3. 交点的 `z` 原点随时间前进，使静态三维程序纹样看起来沿隧道持续流动；截面梯度给出朝向隧道内部的基础法线。
4. 在交点及三个轴向偏移点共评估四次 Voronesque，用单边差分得到凹凸梯度，并投影到表面切平面后扰动法线。
5. 相机前方的移动点光源提供漫反射、16 次幂镜面和二次距离衰减；第五次 Voronesque 采样伪造反射方向上的环境变化。
6. 基础纹样同时驱动红色材质，所有项合成后做平方根近似伽马，得到圆角方管内壁的发亮块状纹理。

### 关键算法

**1. 受约束的相机射线。** 源码将视平面坐标归一化为 `rd=normalize(vec3(uv,1))`，随后分别旋转 `rd.xy` 和 `rd.xz`。旋转只改变观察方向，射线原点的 `xy` 仍固定为零；这是解析隧道求交成立的关键。若相机横向离开截面中心，下面的齐次缩放公式不再包含正确的原点偏移，必须重新求根或改用通用求交。

**2. 六次 Minkowski 截面的解析交点。** 截面隐式边界可写成 `(|x|*0.75)^6+|y|^6=1`。中心射线上的点为 `(x,y)=t*rd.xy`，六次齐次性给出 `t^6 * Σ(|rd.xy|*scale)^6=1`，所以 `t=Σ^(-1/6)`，正是 `sDist` 的来源。`max(...,1e-16)` 只防止射线几乎沿 `z` 轴时除零；它会把该情况推到极远交点，并没有远裁剪。`power` 必须为正，偶数 6 配合绝对值形成对称圆角方形；增大它会让边和角更接近硬方管。

**3. 表面点与近似内向法线。** `sp=(0,0,2*time)+rd*sDist` 把交点放回三维世界。代码用 `-sign(sp)*vec3(pow(abs(sp.xy)*scale,power-1),0)` 近似截面梯度，负号令法线朝向管道内部，`z` 分量恒为零。严格梯度还应包含各轴缩放因子产生的系数，因此当 `scale.x!=scale.y` 时这是一种服务于光照的近似；它适合当前轻度非均匀截面，不应当作任意超椭圆的精确法线公式。

**4. 五次程序纹样采样分担三种职责。** `Voronesque()` 把三维点斜切到 simplex 网格，在所属四面体的四个顶点生成随机衰减值，再返回最大值与第二大值之差；它是低成本“类 Voronoi”纹样，不是完整邻域 Voronoi。每像素固定调用 5 次：1 次基础值、3 次后向差分、1 次反射点。差分步长 `0.025` 比常见几何法线差分更大，降低高频锯齿但会抹去细小凹凸；减小步长会提高细节，也更容易闪烁。

**5. 切平面凹凸与低成本伪反射。** 原始梯度 `gr` 先执行 `gr-=sn*dot(sn,gr)`，删除沿基础法线的分量，只保留表面切向变化，再以 `normalize(sn+0.1*gr)` 扰动法线。反射项没有采 cubemap，而是在 `sp+0.5*reflect(rd,sn)` 处再次调用同一纹样；它提供相关但非物理的环境亮暗，使颜色、凹凸和反射保持同一尺度。

**6. 点光源合成与显示变换。** 漫反射为 `max(dot(sn,ld),0)`，镜面为反射向量与视线夹角的 16 次幂，衰减分母为 `1+0.25d+0.5d^2`。基础纹样通过不同通道幂次形成偏红调色，再与漫反射、伪反射和镜面组合。最终 `sqrt(clamp(col,0,1))` 是粗略的 `1/2` 幂显示校正，不是完整色彩管理。

### 难点效果怎样形成

- “无限前进”来自移动 `sp.z` 后在世界交点上重新评估三维纹样，几何截面本身没有移动。把 `vec3(0,0,iTime*2)` 改为零，圆角方管、光照和凹凸都保留，但前进感停止。
- 截面立体感由解析交点、内向基础法线、切向凹凸和点光源共同形成。去掉三次差分并令 `sn` 保持基础法线，管道形状和红色纹样仍在，但块状纹理不再改变高光，表面会像平滑印花。
- 复杂材质只用了同一个程序函数的五次评估。把反射点采样固定为零，几何、颜色和凹凸不变，蓝色环境亮斑与部分空间层次消失；这能清楚区分伪反射与真实求交。
- 本例没有 raymarch 循环、条件终止或深度缓冲。相机离开中心或截面不再是齐次规则曲线时，解析距离首先失效，画面错误不能通过增加“步数”修复。

## 其他信息

### 可复用技巧

- 对规则 tunnel，先找解析交点比 raymarch 更便宜。
- 通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。
- 同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。
- 法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

### 局限

- 相机假设强：`ro.xy` 固定在隧道中心，这让解析公式简单，但限制了自由飞行。
- 只适合规则 tube/tunnel 类结构，不能直接替代通用 SDF raymarch。
- Voronesque 是低成本近似，不是严格 Voronoi，边界质量服务于视觉而非几何精度。

### 教学拆解建议

- 把该条和传统 cylindrical tunnel、raymarched tunnel、Voronoi bump 交叉引用。
- 可补一张 `rd -> sDist -> sp -> uv/function` 的解析流程图。
- 检索标签里应突出“无 raymarch / analytic tunnel intersection”。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

学习要点：
- 对规则 tunnel，先找解析交点比 raymarch 更便宜。
- 通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。
- 同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。
- 法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

练习方向：
- 先从圆柱 tunnel 解析交点开始，推导相机居中时 `sDist` 为什么可由 `rd.xy` 直接算出。规则隧道的截面和相机关系足够简单时，不需要循环 raymarch；射线方向在 xy 平面上的分量就能决定撞到内壁所需的距离。
- 把圆形截面替换为 Minkowski 距离，调 `power` 和 `scale`，观察圆形、圆角方形和硬边 tube 的过渡。Minkowski power 越接近圆形，边缘越柔；power 增大后截面会向方形和硬边过渡。这个参数化很适合做 oldschool tunnel、管道和抽象通道。
- 用 `sDist` 得到交点 `sp` 后，先只显示解析法线，再加入 Minkowski surface derivative。解析交点只告诉你撞到哪里，法线才决定光照和立体感；对于非圆截面，法线不能简单用圆柱径向方向，需要使用截面函数的导数。
- 在 `sp` 上采 `Voronesque()`，分别用它驱动 albedo、bump gradient 和伪反射，理解“先求交、再铺程序纹理”的流程。同一个程序函数可以同时提供颜色变化、局部凹凸和反射扰动，这让规则隧道在很低成本下显得复杂。
- 最后测试相机离开中心、左右偏移和自由旋转，记录解析公式的适用边界与 raymarch tunnel 的自由度差异。解析 tunnel 便宜但依赖规则几何和受控相机；复杂洞穴、分岔通道、任意 SDF 组合或大幅偏离中心的镜头，通常还是要回到 raymarch 或网格。
- 增加 `rd -> sDist -> sp` 流程图。显示屏幕 ray、xy 截面方向、Minkowski 距离、解析交点和 z 向滚动，让“没有 raymarch”成为第一眼可见的教学重点。
- 做截面 power/scale 面板。圆形、圆角方形、近似硬方管三种截面并排，标出对应法线变化和高光集中区域。
- 建法线/凹凸分离图。基础 Minkowski derivative normal、Voronesque gradient bump、最终合成法线三栏显示，说明纹理细节不是几何求交的一部分。
- 做解析 tunnel vs SDF raymarch 对比。相同截面下比较步数、可自由移动相机范围、分岔能力和成本，帮助学习“几何约束决定求交策略”。
- 前端展示建议：提供 analytic-intersection diagram、cross-section controls、voronesque layer toggles、camera-boundary test、raymarch comparison 和“no raymarch”标签。

### 二次复查记录

这条是“不要一看到 tunnel 就 raymarch”的反例教学。相机在管道中心附近且沿 z 方向看时，圆柱 tunnel 的交点可以直接从 `rd.xy` 推出；这里进一步把圆形截面换成 Minkowski 距离，`power=6` 和 `scale` 让截面变成圆角方形。`sDist=1/pow(dot(pow(abs(rd.xy)*scale,power)),1/power)` 就是从视线到内壁交点的解析距离。

得到交点 `sp` 后，shader 才在表面上做内容：`Voronesque(sp*2.5)` 提供颜色、bump gradient 和伪反射，Minkowski surface derivative 给基础法线，再叠加 `Voronesque` 梯度形成内壁凹凸。它继承 oldschool tunnel demo 的效率，又比纯 2D tunnel 多了 3D 法线和点光照。

教学手册里应把它放在解析求交章节：规则 tube、球、平面等能解析求交的形体，不必总用通用 SDF march。局限是相机假设很强，不能自由离开中心，也不适合复杂分岔隧道。它的价值是让学习者理解“求交策略要匹配几何约束”。

### 质量审计记录

审计结论：这是解析求交的圆角方形隧道案例，源码没有明确统一许可证。它应放在 geometry.ray-setup-intersections / analytic tunnel 节点，用来反向提醒学习者：规则几何不必总用 SDF raymarch。

教学拆解应先讲相机约束：当相机位于隧道中心附近并沿 z 方向观察时，内壁交点可由 `rd.xy` 直接推导；将圆柱距离替换为 Minkowski 距离后，`power` 和 `scale` 控制圆形到圆角方形截面的过渡。得到 `sp` 交点后，再用 `Voronesque` 同时驱动颜色、bump gradient 和伪反射，基础法线来自 Minkowski surface derivative。这里的主线是“先解析求交，再在表面上铺程序纹理”。

质量边界：公式强依赖相机居中和规则管道，不能替代复杂洞穴、分岔 tunnel 或自由飞行场景。手册中应配 `rd -> sDist -> sp -> Voronesque` 流程图，和 raymarched tunnel 做成本/自由度对比。
