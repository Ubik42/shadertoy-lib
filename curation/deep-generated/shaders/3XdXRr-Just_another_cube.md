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

## 视觉判断

截图是深蓝背景中的发光圆角立方体。立方体表面有霓虹蓝圆环和细小高光点，边缘柔和，整体像一个紧凑的 raymarch/glow demo。

## 代码理解

核心距离函数 `D(p)` 非常压缩：先旋转坐标，再通过高阶幂构造接近圆角立方体/超椭球的形状，并叠加高频正弦细节。函数还维护一个全局 glow 累积量 `G`，让射线靠近表面但未命中时也能贡献蓝色光晕。

`mainImage` 是紧凑 raymarcher：从相机发射射线，迭代表面距离；命中后用中心差分估算法线，计算反射、菲涅耳、天空/地面颜色和 glow，最后用平方根做近似 gamma。代码行数很少，但把距离场、法线、反射和发光都压进一个完整效果里。

## 重写简介

一个极简但完整的发光圆角立方体 raymarch shader。它用高阶幂距离场塑造近似立方体，用正弦细节和距离累积制造蓝色霓虹纹路，再配合法线、反射和 glow 得到暗场中的科幻几何体。

## 可复用技巧

- Lp norm/高阶幂可以在球和盒之间得到圆角立方体感。
- Raymarch 过程中累积“接近表面的程度”，可便宜地生成体积 glow。
- 中心差分法线足够支撑小型 SDF demo 的反射和高光。
- 压缩 shader 也值得拆解，因为很多技巧被塞在短表达式里。

## 局限

- 源码标注 CC0。
- 代码高度压缩，可读性不如教学版本。
- 场景只有一个主体，复用时需要重新组织相机、材质和背景。

## 二次复查记录

Just another cube 是“短代码 SDF 完整渲染”的好样本。它看起来只是一个发光圆角立方体，但短短一段里包含空间旋转、Lp norm 超椭球、表面细节、raymarch、差分法线、反射、Fresnel/rim、环境色和体积 glow。教学时不应只按“cube”主题归档，而要把它放在 compact raymarcher / glow tracer 里拆解。

核心 `D(vec3 p)` 先用同一个 2D 旋转矩阵作用到 `p.xy` 与 `p.xz`，让简单形体获得旋转动画。`pow(dot(p*=p*p*p,p), .125)-.5` 是高尔夫写法的 L8 norm：约等于 `(x^8+y^8+z^8)^(1/8)-0.5`，因此形体介于球和盒之间，形成圆角立方体。`pow(1.+S.x*S.y*S.z,8.)/1e5` 只是很小的正弦扰动，用来打破完全光滑的表面反射。

`G` 是视觉亮点：它在距离函数里持续取射线接近发光壳层的最小值，最后输出 `sqrt(O+B/G)`。也就是说，即使射线没有真正命中表面，只要路过物体附近，就会得到蓝色 glow。这个做法比完整体积散射便宜很多，适合小型 neon SDF demo，但它是经验式距离累积，不是物理体积光。

命中后，代码用三轴中心差分求法线，反射向量若朝上就采样程序天空/亮斑，朝下则采样暗蓝 floor 衰减，再加 `pow(1.+O.y,5.)` 的 rim。源码是 CC0，适合作为可改写模板；但因为变量名和表达式都为 code golf 压缩，教学版最好先展开成可读函数。

## 后续复查重点

- 教学书中和 glow tracer、superquadric SDF、compact shader 三类交叉引用。
- 可补“Lp norm 从球到盒”的形状示意。
- 前端标签建议补 superquadric-cube、compact-raymarcher、distance-glow、cc0-template。

## 质量审计记录

审计结论：这篇应归入 compact raymarcher / superquadric SDF / distance glow 模板，而不是普通立方体案例。截图里的蓝色发光圆角立方体来自 L8 norm 近似超椭球、表面正弦细节和全局 `G` 的近表面距离累积。

教学手册中建议把 code-golf 表达式展开讲：`pow(dot(p*=p*p*p,p),.125)-.5` 等价于 L8 norm，能在球和盒之间得到圆角 cube；`D` 不只返回距离，还更新 `G`，所以 ray 路过发光壳附近也能贡献蓝色光晕；命中后用中心差分法线、反射方向和 Fresnel/rim 形成完整小型材质。这个样本适合放在“短代码如何包含完整 raymarch 管线”的章节。

质量边界：源码 CC0，适合改写成教学模板；`G` 是经验式 glow tracer，不是物理体积散射。教学书中要给出可读版变量名，否则学习者容易只看到炫技压缩而看不到结构。
