# Ray Marching: Part 6

```yaml
id: 4tcGDr
name: "Ray Marching: Part 6"
author: jlfwong
source_url: https://www.shadertoy.com/view/4tcGDr
local_folder: assets/love-top-1000/000172-4tcGDr-Ray_Marching_Part_6
render_sample: artifacts/render-samples/4tcGDr-Ray_Marching_Part_6.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。

## 视觉理解

截图是黑底中央的彩色 CSG 物体，像一个被三个圆柱穿孔的圆角方块/球体组合，外侧有六个小球沿坐标轴移动。它更像 ray marching 教程结果图，而不是完整场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f场景距离(世界点, 时间):
    局部点 = f绕Y轴旋转(世界点, 时间 / 2)
    [1] 穿孔主体 = f差集(f交集(f盒距离(局部点), f球距离(局部点)),
                         f并集(f三个正交圆柱距离(局部点)))
    [2] 外侧小球 = f并集(f六轴向球距离(局部点, 时间))
    返回 f并集(穿孔主体, 外侧小球)

函数 f追踪表面(射线起点, 射线方向):
    行进距离 = 0
    最多循环 255 次:
        跳距 = f场景距离(射线起点 + 行进距离 * 射线方向, 时间)
        [3] 如果 跳距 < 0.0001: 返回 行进距离
        行进距离 += 跳距
        如果 行进距离 >= 100: 返回 未命中
    返回 未命中

函数 f主图像(像素坐标):
    观察空间射线 = f生成透视射线(45度, 分辨率, 像素坐标)
    相机位置 = (8, 5 * f正弦(0.2 * 时间), 7)
    [4] 世界射线 = f观察矩阵(相机位置, 原点, 世界上方向) * 观察空间射线
    行进距离 = f追踪表面(相机位置, 世界射线)
    如果 未命中: 返回 (0, 0, 0, 0)
    命中点 = 相机位置 + 行进距离 * 世界射线
    [5] 法线颜色 = (f中心差分法线(命中点) + 1) / 2
    [6] 颜色 = f双点光Phong(法线颜色, 白色高光, 10, 命中点, 相机位置)
    返回 (颜色, 1)
```

### 逻辑梳理

1. Image Pass 直接从像素构造 45 度视场角的观察空间射线，没有纹理、Buffer 或帧间反馈。
2. `viewMatrix()` 用相机位置、原点和世界上方向建立正交基，把观察空间射线变换到世界空间；相机高度随时间摆动。
3. `sceneSDF()` 先旋转采样点，再把盒、球和三根圆柱组合成三向穿孔主体，同时并入沿六个轴向运动的小球。
4. `shortestDistanceToSurface()` 最多推进 255 次，以当前距离值作为步长；距离低于 `0.0001` 命中，累计距离达到 100 或耗尽循环则未命中。
5. 命中后用六次场景采样做中心差分法线，并把法线从 `[-1,1]` 映射到 `[0,1]`，直接作为环境色和漫反射底色。
6. 两个随时间移动的点光分别计算 Phong 漫反射与高光，叠加常量环境光后输出；未命中像素输出透明黑色。

### 关键算法

**1. 硬 CSG 穿孔主体。** `sceneSDF()` 计算 `differenceSDF(intersectSDF(cube, sphere), unionSDF(cylinder1, unionSDF(cylinder2, cylinder3)))`。交集取 `max`，并集取 `min`，差集取 `max(a,-b)`，对应[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)的符号逻辑。三根圆柱分别沿 Z、Y、X 轴，因而从盒球交集中切出三个正交通孔。组成函数都来自解析基元，但硬 CSG 接缝附近的返回值不保证仍是到组合边界的全局精确欧氏距离，只保持适合本例步进的保守距离场结构。

**2. 平移后并入六个动态球。** `ballOffset = 1.4 + sin(1.7*iTime)`，六个半径 `0.3` 的球分别平移到 `+-X`、`+-Y`、`+-Z`。它们与主体只做 `min` 并集，不返回材质 ID；因此几何能分开运动，着色端却无法按对象类型设置不同材质。

**3. 标准 sphere tracing 的停止协议。** `shortestDistanceToSurface()` 对应[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)：每轮调用一次 `sceneSDF()`，以 `dist` 原值推进，最多 255 轮。`dist<EPSILON` 是命中，`depth>=100` 是越过远平面，耗尽循环同样返回 100。单条命中射线最坏会在追踪中调用 255 次 `sceneSDF()`；这里不是固定小步长采样。

**4. 观察空间到世界空间。** `rayDirection()` 先以 `z = resolution.y / tan(FOV/2)` 构造朝观察空间负 Z 的归一化射线；`viewMatrix()` 再用 `f=normalize(center-eye)`、`s=normalize(cross(f,up))`、`u=cross(s,f)` 组成相机基。相机只改变射线，不改变场景距离函数的世界空间约定。

**5. 中心差分法线及真实调用成本。** `estimateNormal()` 在 X/Y/Z 三轴各采样正负偏移，共调用 6 次 `sceneSDF()`。主函数先为法线颜色调用一次，两个 `phongContribForLight()` 又各自重新计算一次法线，所以命中后额外调用 18 次；连同主追踪，单像素最坏是 273 次 `sceneSDF()`。每次场景查询固定评估 3 个圆柱、1 个盒和 7 个球，共 11 个基元距离。

**6. 法线着色的双点光 Phong。** 环境项为 `0.5*K_a`，每盏点光计算 `max(dot(L,N),0)` 的漫反射与 `pow(max(dot(R,V),0),10)` 的高光。`K_a=K_d=(N+1)/2` 让颜色同时承担法线调试作用；两盏灯没有发射阴影射线，因此凹槽的明暗来自法线方向和光位，而不是遮挡检测。

### 难点效果怎样形成

- 主体辨识度来自“盒与球的交集轮廓 + 三根正交圆柱差集”，六个运动小球只是补充空间方向和动画。删除圆柱差集后，三向孔洞完全消失，但盒球交集、外侧小球、相机和 Phong 光照都仍然保留。
- 彩色表面不是纹理或材质 ID，而是世界空间法线映射。把 `K_a/K_d` 替换为常量色后，几何和高光仍在，但不同朝向的彩色分区消失。
- 画面没有软阴影、AO、反射或后处理。凹槽看起来有层次，主要依赖真实 CSG 轮廓、中心差分法线和两个移动点光，不能把暗部误解为阴影追踪结果。

## 其他信息

### 可复用技巧

- 教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。
- `intersection(cube,sphere) - union(cylinders)` 是演示 CSG 差集最直观的组合。
- 法线映射到颜色很适合 debug SDF 是否连续。
- 小球沿坐标轴 union 到主体外侧，可以直观看到平移和 union 的效果。

### 局限

- 没有阴影、AO、环境和材质纹理，视觉目标是教学清晰而不是写实。
- `sceneSDF` 只返回距离，没有材质 ID，扩展多材质要改结构。
- CSG 交界是硬 min/max，缺少 smooth blend。

### 教学拆解建议

- 标签建议：raymarch 教程、SDF primitive、CSG difference、中心差分法线、Phong、view matrix。
- 手册中应把这条放在早期基础章节，作为 SDF/CSG 的清晰参考。
- 可与艺术型 raymarch 区分：本条优先教概念分层和函数边界。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。

学习要点：
- 教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。
- `intersection(cube,sphere) - union(cylinders)` 是演示 CSG 差集最直观的组合。
- 法线映射到颜色很适合 debug SDF 是否连续。

练习方向：
- 第一阶段写 primitive 与 CSG。按函数边界实现 `sphereSDF`、`boxSDF`、`cylinderSDF`、`union/intersection/difference`，每步用距离灰度和法线颜色调试。
- 第二阶段单独实现相机。写 `viewMatrix` 与 `rayDirection`，移动 eye/center/up 后确认相机坐标系正确，再进入 CSG 组合。
- 第三阶段复刻核心 CSG。实现 `intersection(cube,sphere) - union(three cylinders)`，逐项开关交集、差集和圆柱方向，观察 min/max/max(a,-b) 如何改变实体。
- 第四阶段验证局部变换。加入六个沿坐标轴平移的小球，检查 union、对象平移和硬 CSG 接缝，用法线 debug 看是否符合预期。
- 第五阶段补最小渲染链。加入 sphere tracing、中心差分 normal、两个点光的 Phong、背景色和 debug normal 输出。
- 第六阶段做错误案例库。故意把 `union/intersection/difference` 的 min/max 写错、把法线 epsilon 改得过大/过小、把 near/far clipping 设置不当，保存对应的破面、反色法线和漏命中现象，形成 SDF 调试参照。
- 第七阶段扩展成模板。在这个 demo 上继续加材质 ID、smooth CSG、soft shadow 和 AO，把教程骨架变成自己的基础 SDF 模板。
- 第八阶段写学习定位。把它放在所有复杂 raymarch 场景之前，用它解释最小完整链路：坐标、距离、步进、法线、光照、调试色。后面遇到复杂作品时，都可以回到这页检查缺的是哪一层。

### 学习拆解与前端展示补充

- 增加 minimal-raymarch pipeline viewer。按 camera ray、sphere tracing、hit/miss、normal estimate、Phong lighting 五段显示，让这篇成为后续复杂 SDF 场景的基准链路。
- 做 CSG operation stepper。逐项展示 `sphereSDF`、`boxSDF`、三个 `cylinderSDF`、`union`、`intersection`、`difference` 和最终三向穿孔主体。
- 建 sceneSDF debug 面板。显示对象局部旋转、六个外侧小球平移、当前最近距离来源、法线 debug 色和硬 CSG 接缝位置。
- 做 extension roadmap 对照。基于同一代码骨架添加材质 ID、smooth CSG、soft shadow、AO、反射和纹理，明确每一层扩展要改哪个函数边界。
- 前端展示建议：提供 ray-step trace overlay、primitive/CSG toggles、min-max formula cards、normal-epsilon slider、camera basis viewer、Phong light controls、tutorial-reference badge 和“基础 raymarch 教程骨架非完整美术场景”提示。

### 二次复查记录

这条应放进“raymarching 教程骨架：primitive、CSG、camera、Phong”章节。它的价值是结构清楚：`sphereSDF`、`boxSDF`、`cylinderSDF` 提供 primitive，`unionSDF`、`intersectSDF`、`differenceSDF` 对应 min、max、subtract，`shortestDistanceToSurface` 是标准 sphere tracing，`estimateNormal` 是中心差分。

`sceneSDF` 是 CSG 教学最直接的例子。采样点先绕 Y 轴旋转，然后用 cube 与 sphere 的交集做主体，再减去三个互相垂直的 cylinder，形成三向穿孔的 csg nut；六个小球沿 xyz 正负轴 union 到外侧，用来展示平移和 union。这个组合比复杂场景更适合讲布尔逻辑。

渲染端同样完整但不过度复杂：`viewMatrix` 从 eye/center/up 构造 camera basis，命中点法线映射成 ambient debug color，两盏移动点光走 Phong。手册中应把它作为基础章节的“可运行最小完整项目”，供后面的 smooth blend、材质 ID、阴影、AO 逐步扩展。

### 质量审计记录

审计结论：这条是基础教学骨架，价值在函数边界清晰，而不是视觉复杂度。它应放在 SDF 学习路线早期，作为 primitive、CSG、sphere tracing、normal、camera 和 Phong 的一页完整最小范例。

教学拆解建议沿代码顺序讲。先用 `sphereSDF/boxSDF/cylinderSDF` 建立基础 primitive，再用 `unionSDF/intersectSDF/differenceSDF` 对应 min/max/max(a,-b)，然后进入 `sceneSDF` 的 `intersect(cube,sphere) - union(cylinders)` 三向穿孔示例。外侧六个小球适合展示“平移后 union”的直观效果。

渲染链路也很适合做教材：`rayDirection` 在 view space 中生成光线，`viewMatrix` 把光线转到 world space，`shortestDistanceToSurface` 做 255 步 sphere tracing，`estimateNormal` 用中心差分，`phongIllumination` 叠两个移动点光。后续章节可以在它之上逐步加入材质 ID、smooth CSG、shadow 和 AO。

质量边界：它没有材质 ID、阴影、AO、纹理或 smooth blend，返回的颜色主要是法线 debug 与 Phong 教学。源码没有显式宽松许可证声明，但描述链接到 Jamie Wong 的 ray marching 教程；知识库应把它标为教程参考，适合学习结构，不直接当成项目资产。
