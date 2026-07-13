# Just another cube

```yaml
id: 3XdXRr
name: Just another cube
author: mrange
source_url: https://www.shadertoy.com/view/3XdXRr
local_folder: assets/love-top-1000/000252-3XdXRr-Just_another_cube
render_sample: artifacts/render-samples/3XdXRr-Just_another_cube.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

## 视觉理解

截图是深蓝背景中的发光圆角立方体。立方体表面有霓虹蓝圆环和细小高光点，边缘柔和，整体像一个紧凑的 raymarch/glow demo。

## 代码理解与教学拆解

### 当前代码阅读

核心距离函数 `D(p)` 非常压缩：先旋转坐标，再通过高阶幂构造接近圆角立方体/超椭球的形状，并叠加高频正弦细节。函数还维护一个全局 glow 累积量 `G`，让射线靠近表面但未命中时也能贡献蓝色光晕。

`mainImage` 是紧凑 raymarcher：从相机发射射线，迭代表面距离；命中后用中心差分估算法线，计算反射、菲涅耳、天空/地面颜色和 glow，最后用平方根做近似 gamma。代码行数很少，但把距离场、法线、反射和发光都压进一个完整效果里。

### 教学拆解建议

- 教学书中和 glow tracer、superquadric SDF、compact shader 三类交叉引用。
- 可补“Lp norm 从球到盒”的形状示意。
- 前端标签建议补 superquadric-cube、compact-raymarcher、distance-glow、cc0-template。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 2，定位：核心样本。

学习说明：

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

学习要点：
- Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。
- Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。
- 中心差分法线足够支撑小型 SDF demo 的反射和高光。
- 压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

练习方向：
- 展开 `pow(dot(p*=p*p*p,p),.125)`，分别实现 L2 球、L4 圆角盒、L8 超椭球，观察形体从球到 cube 的变化。高阶 Lp norm 能在球和盒之间得到圆角立方体感，是本条最核心的形体技巧。
- 给形体加入旋转矩阵和极小正弦表面扰动，比较完全光滑反射与带细节高光的区别。小扰动不会改变大形，但能让反射和高光更有科幻纹理。
- 在距离函数里累积射线到发光壳层的最小接近度，比较直接 emissive 材质、表面 rim light 和近表面 glow tracer 的差异。近表面 glow 能让 ray 没有命中时也贡献光晕，是短代码霓虹 SDF 的常见技巧。
- 命中后用中心差分法线、反射方向和 Fresnel/rim 做最小材质，确认短代码也能包含完整 raymarch shading 管线。即使代码很短，也有距离、march、法线、材质和后期光晕的完整结构。
- 单独输出 `G` 或近表面累积量，观察它和命中距离的关系。这个变量不是普通材质颜色，而是在 raymarch 过程中记录射线路过形体附近的程度。
- 做步数和阈值实验。把最大步数、命中 epsilon、glow 衰减和 tonemap 强度做成参数，记录短代码模板在质量和性能上的边界。发光立方体很适合做 raymarch 入门性能表。
- 把 code-golf 版本改写成 `distanceShape`、`accumulateGlow`、`shadeHit` 三个函数，保留同等视觉但提高可读性。这个 CC0 条目适合改写成 compact raymarcher 教学模板。
- 最后写清视觉边界：它是 superquadric SDF + 经验式距离 glow + 反射材质，不是实体 cube 建模、真实体积散射或复杂机械物体。教学重点是小而完整的 raymarch 管线。

- 增加 Lp norm 形体面板。并排显示 L2 sphere、L4 rounded cube、L8 superquadric、原始 `pow(dot(p*=p*p*p,p),.125)` 和距离截面，解释圆角立方体来自高阶范数。
- 做 compact raymarch 管线拆分。把原短码重命名为 distanceShape、accumulateGlow、shadeHit、tonemap 四段，并显示每段输入输出。
- 建近表面 glow 调试。单独输出全局 `G`、每步接近度、未命中 ray 的 glow 贡献、表面 emissive 与经验式距离 glow 对照。
- 做材质最小组合对照。分别显示法线、反射向量、程序天空/地面、Fresnel/rim、正弦细节、最终 sqrt/gamma，说明小主体如何被完整 shading 包装。
- 前端展示建议：提供 Lp-norm shape explorer、code-golf expansion view、distance-glow accumulator、hit-shading layer toggles、step/epsilon performance table、CC0 badge 和“短代码完整 raymarch 模板”提示。

## 其他信息

### 可复用技巧

- Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。
- Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。
- 中心差分法线足够支撑小型 SDF demo 的反射和高光。
- 压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

### 局限

- 源码标注 CC0。
- 代码高度压缩，可读性不如教学版本。
- 场景只有一个主体，复用时需要重新组织相机、材质和背景。

### 二次复查记录

Just another cube 是“短代码 SDF 完整渲染”的好样本。它看起来只是一个发光圆角立方体，但短短一段里包含空间旋转、Lp norm 超椭球、表面细节、raymarch、差分法线、反射、Fresnel/rim、环境色和体积 glow。教学时不应只按“cube”主题归档，而要把它放在 compact raymarcher / glow tracer 里拆解。

核心 `D(vec3 p)` 先用同一个 2D 旋转矩阵作用到 `p.xy` 与 `p.xz`，让简单形体获得旋转动画。`pow(dot(p*=p*p*p,p), .125)-.5` 是高尔夫写法的 L8 norm：约等于 `(x^8+y^8+z^8)^(1/8)-0.5`，因此形体介于球和盒之间，形成圆角立方体。`pow(1.+S.x*S.y*S.z,8.)/1e5` 只是很小的正弦扰动，用来打破完全光滑的表面反射。

`G` 是视觉亮点：它在距离函数里持续取射线接近发光壳层的最小值，最后输出 `sqrt(O+B/G)`。也就是说，即使射线没有真正命中表面，只要路过物体附近，就会得到蓝色 glow。这个做法比完整体积散射便宜很多，适合小型 neon SDF demo，但它是经验式距离累积，不是物理体积光。

命中后，代码用三轴中心差分求法线，反射向量若朝上就采样程序天空/亮斑，朝下则采样暗蓝 floor 衰减，再加 `pow(1.+O.y,5.)` 的 rim。源码是 CC0，适合作为可改写模板；但因为变量名和表达式都为 code golf 压缩，教学版最好先展开成可读函数。

### 质量审计记录

审计结论：这篇应归入 compact raymarcher / superquadric SDF / distance glow 模板，而不是普通立方体案例。截图里的蓝色发光圆角立方体来自 L8 norm 近似超椭球、表面正弦细节和全局 `G` 的近表面距离累积。

教学手册中建议把 code-golf 表达式展开讲：`pow(dot(p*=p*p*p,p),.125)-.5` 等价于 L8 norm，能在球和盒之间得到圆角 cube；`D` 不只返回距离，还更新 `G`，所以 ray 路过发光壳附近也能贡献蓝色光晕；命中后用中心差分法线、反射方向和 Fresnel/rim 形成完整小型材质。这个样本适合放在“短代码如何包含完整 raymarch 管线”的章节。

质量边界：源码 CC0，适合改写成教学模板；`G` 是经验式 glow tracer，不是物理体积散射。教学书中要给出可读版变量名，否则学习者容易只看到炫技压缩而看不到结构。
