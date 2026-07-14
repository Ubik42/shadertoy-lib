# Ray Marching: Part 2

```yaml
id: lt33z7
name: Ray Marching: Part 2
author: jlfwong
source_url: https://www.shadertoy.com/view/lt33z7
local_folder: assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2
thumbnail: assets/love-top-1000/000146-lt33z7-Ray_Marching_Part_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raymarching_tutorial_part2
```

## 简介

一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。

## 视觉理解

缩略图是黑色背景中的一个红棕色球体，有清晰漫反射和高光。视觉上非常基础，但它的价值在于教学：这是 ray marching、SDF 法线和 Phong 光照的最小完整例子。

适合归入“入门 raymarch 教程”“SDF sphere”“Phong lighting”参考，不应按复杂视觉效果排序。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲

函数 f主图像(输出颜色, 像素坐标):
    [1] 相机射线 = f归一化((像素坐标 - 0.5 * 分辨率, -分辨率.y / f正切(22.5度)))
    相机位置 = (0, 0, 5)
    行进距离 = 0
    命中 = 否
    [2] 最多循环 255 次:
        表面距离 = f球体严格距离(相机位置 + 行进距离 * 相机射线, 半径=1)
        如果 表面距离 < 0.0001: 命中 = 是; 结束循环
        行进距离 += 表面距离
        如果 行进距离 >= 100: 结束循环
    如果 非 命中: 输出颜色 = (0, 0, 0, 0); 返回
    命中点 = 相机位置 + 行进距离 * 相机射线
    [3] 对每盏点光调用 f中心差分法线(命中点, f球体严格距离, 差分=0.0001)
    [4] 颜色 = 0.5 * 环境反射率
    对 两盏随时间运动的点光:
        漫反射 = 漫反射率 * f最大值(f点积(法线, 光线方向), 0)
        镜面反射 = 镜面反射率 * f最大值(f点积(f反射(-光线方向, 法线), 视线方向), 0)^10
        颜色 += 0.4 * (漫反射 + 镜面反射)
    输出颜色 = (颜色, 1)
```

### 逻辑梳理

1. `Image` 是唯一 Pass，没有通道、反馈或外部资源；每个像素先由 45 度垂直视场生成一条从相机指向场景的世界空间射线。
2. 场景函数只返回原点处半径为 1 的球体严格 SDF，正值是球外安全距离，负值表示球内。
3. 主射线最多推进 255 次，以 `0.0001` 为命中阈值，以 100 为最远距离；未命中直接输出透明黑。
4. 命中后从射线距离重建世界空间表面点，并分别为两盏灯计算一次六采样中心差分法线。
5. 第一盏灯绕 y 轴旋转，第二盏灯按较慢频率在另一个平面运动；二者分别贡献漫反射和 Phong 高光。
6. 环境项、两盏点光相加后直接成为球体颜色，因此读者看到的是一个轮廓准确、明暗和高光持续移动的红棕色球。

### 关键算法

**1. 由像素和视场角建立相机射线。** `rayDirection()` 先取 `xy = fragCoord - size/2`，再令焦距 `z = size.y / tan(FOV/2)`，最后归一化 `(xy,-z)`。这里使用 `size.y` 同时决定焦距和纵向像素尺度，横向分量自然随分辨率宽度展开，不需要额外再乘宽高比。45 度越小，焦距越长、球在画面里越大；越大则透视更强。

**2. 严格球体 SDF 驱动安全步进。** 本例复用 [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的主骨架，`sphereSDF(p)=length(p)-1` 是欧氏空间中的严格有符号距离，所以球外每次直接加完整距离不会跨过球面。循环以“距离小于 `EPSILON`、累计距离达到 100、或用完 255 步”三种方式结束。最坏主追踪调用 `sceneSDF()` 255 次；它没有最小正步长，但严格球场不会产生远离表面的负步长。

**3. 同一命中点被两次六采样中心差分。** `estimateNormal()` 在 x、y、z 正负方向各采一次场，法线为 `normalize(S(p+e)-S(p-e))`。它写在 `phongContribForLight()` 内，因此两盏灯会重复计算法线：命中像素额外调用 `sceneSDF()` 12 次，连同主追踪最坏共 267 次。差分步长与命中阈值同为 `0.0001`，代码清晰但没有复用已经相同的法线结果。

**4. Phong 项只描述局部受光，不计算可见性。** 环境项为 `0.5*K_a`；每盏灯的漫反射是 `K_d max(N·L,0)`，镜面项是 `K_s max(R·V,0)^10`。当 `N·L<0` 时整盏灯为零，当 `R·V<0` 时仅保留漫反射。指数 10 决定较宽的高光，但这里没有阴影射线、距离衰减或能量守恒，灯即使被球体自身以外的几何遮挡也仍会照亮表面。

### 难点效果怎样形成

- 球体轮廓完全来自严格球 SDF 与安全 sphere tracing；红棕底色来自固定漫反射率，高光移动来自两盏时间驱动点光，而不是材质纹理或后期。
- 去掉第二盏灯后，球的几何、法线和第一盏灯高光都保留，但原本互补的移动亮区消失，背向第一盏灯的一侧会更平。
- 把中心差分法线替换为常量 `(0,0,1)`，球形轮廓仍由 raymarch 保留，但漫反射明暗和镜面高光会像贴在平面上一样，不再随球面弯曲。
- 该例没有阴影与 AO；画面的暗部只是 `N·L` 截断和环境项，不能把它解释成光线被物体遮挡后的阴影。

## 其他信息

### 可复用技巧

- `shortestDistanceToSurface` 是最标准的 SDF march 模板，适合新 shader 从这里扩展。
- `estimateNormal` 的三轴有限差分是 SDF 法线入门必备写法。
- 先用单球体跑通相机、命中、法线、光照，比直接写复杂场景更稳定。
- 两个移动点光源能让初学者直观看到 diffuse/specular 的区别。

### 局限

- 只有一个球，没有阴影、AO、反射、材质系统或复杂组合运算。
- 教学代码优先可读性，不代表高性能或完整渲染框架。
- 源码中未看到明确授权，公开复用前需要回查页面和原教程信息。

### 当前代码阅读

单 Image pass，无外部资源。代码结构清晰，基本按教学顺序展开：定义常量、球体 SDF、场景 SDF、sphere tracing、生成相机射线、估算法线、Phong 光照，最后在 `mainImage` 输出。

`shortestDistanceToSurface` 是核心 ray marching 循环，最多 255 步，从 `MIN_DIST` 到 `MAX_DIST` 沿射线前进，每次增加当前 SDF 距离，距离小于 `EPSILON` 视为命中。`estimateNormal` 对 `sceneSDF` 做三轴有限差分得到法线。

光照由 `phongIllumination` 汇总环境光和两个移动点光源，`phongContribForLight` 计算 diffuse/specular。相机位于 `(0,0,5)`，FOV 为 45 度，场景只有半径为 1 的球。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 和 Part 1、Part 3 等教程条目建立知识库链接。
- 作为“AI 生成 raymarch 基础模板”的首选参考片段。
- 补一张函数调用流程图，帮助人类学习。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 2，定位：教程样本。

学习说明：

一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。

学习要点：
- shortestDistanceToSurface 是最标准的 SDF march 模板，适合新 shader 从这里扩展。
- estimateNormal 的三轴有限差分是 SDF 法线入门必备写法。
- 先用单球体跑通相机、命中、法线、光照，比直接写复杂场景更稳定。
- 两个移动点光源能让初学者直观看到 diffuse/specular 的区别。

练习方向：
- 第一阶段完整手抄最小闭环：`rayDirection -> sceneSDF -> shortestDistanceToSurface -> estimateNormal -> phongIllumination`，只渲染一个球体。不要提前加噪声、AO、阴影或材质，先保证每个函数的输入输出都能独立解释。
- 第二阶段把相机射线可视化。固定 FOV，改变屏幕坐标归一化和 aspect ratio，输出 ray direction 的 RGB 编码；确认画面变形问题来自相机射线，而不是 SDF 或光照。
- 第三阶段观察 sphere tracing 步进。把 `shortestDistanceToSurface` 的每步距离、累计 t、step count 用灰度、条纹或 false color 显示；重点理解 SDF 返回的最短距离为什么可以作为安全步长，以及非精确距离场会怎样破坏这个假设。
- 第四阶段系统调参。分别调整 `EPSILON`、`MAX_DIST`、最大步数和最小步长，记录边缘缺口、表面抖动、远处漏命中、性能下降四类现象；这篇 shader 很适合做 raymarch 参数表。
- 第五阶段拆有限差分法线。改变三轴差分步长，比较法线平滑度、specular 稳定性和近表面噪声；再把 normal 直接输出成颜色，让学习者先读懂法线方向再看 Phong。
- 第六阶段分解 Phong 光照。依次只显示 ambient、diffuse、specular，再移动两个点光源并调整高光指数；在单球体上观察明暗边界、背光面和高光大小，是理解后续复杂材质的低风险入口。
- 第七阶段加入第一个扩展目标。在不改相机和 raymarch 主循环的情况下，给 `sceneSDF` 加第二个球、union/min 和材质 id，证明 raymarch 框架可以稳定扩展；这一步是进入布尔组合、阴影和 AO 课程前的门槛。
- 最后把该案例保留为“基础回归测试”。以后复杂 SDF shader 出问题时，先退回这个单球模板检查相机、march、normal、光照四件事是否仍然正确。

### 学习拆解与前端展示补充

- 这篇应作为 raymarch 入门“最小闭环”固定入口。前端不要因为画面简单而弱化它，应该把函数调用链清楚展示：`rayDirection -> sceneSDF -> shortestDistanceToSurface -> estimateNormal -> phongIllumination`。
- 最有价值的调试视图包括 ray direction RGB、step count、累计距离、是否命中、normal RGB、ambient/diffuse/specular 分项。初学者需要能逐项验证相机、march、法线和光照，而不是直接看红色球体。
- 参数实验要做成表单：`EPSILON`、`MAX_DIST`、最大步数、FOV、光源位置、specular 指数。每个参数旁边显示常见失败现象，如漏命中、边缘抖动、法线噪声、性能下降和高光不稳定。
- 这篇适合被前端标成“回归模板”。以后复杂 SDF 出问题时，用户可以回到它检查基础链路是否正确，再扩展 union/min、材质 id、阴影和 AO。
- 前端展示建议：做成“Raymarch 最小闭环教程台”，主视口旁放函数流程图、步进调试、法线/光照分层、参数失败案例和下一课入口，包括多物体 union、材质 id、阴影与 AO。

### 二次复查记录

这条是整套教学手册里的“最小闭环”样本。它没有复杂视觉，但几乎包含 raymarch 入门必须跑通的全部步骤：`rayDirection` 从像素和 FOV 生成相机射线；`sceneSDF` 先只返回一个球的 SDF；`shortestDistanceToSurface` 按距离场数值前进；`estimateNormal` 用三轴有限差分恢复法线；`phongIllumination` 再用环境光、diffuse 和 specular 把命中点渲出来。

学习价值在于它非常适合作为“不要跳步”的模板。很多复杂 shader 里的问题来自相机、阈值、法线或光照尚未理解就开始写组合 SDF，而这条能让学习者逐行验证：为什么 SDF 值可以作为安全步长，为什么 `EPSILON` 既影响命中又影响法线稳定性，为什么先用单球体确认光照方向比直接写复杂场景更可靠。它也适合给 AI 检索作为基础答案模板，因为函数命名清楚、职责单一。

教学边界也要说明：它没有 shadow、AO、材质 id、反射、布尔组合或性能优化，不应该被当作完整渲染框架。手册中可以把它作为第一个可手抄练习，然后紧接着安排“多物体 union/min”“法线与阴影”“材质 id 返回”几节。它的视觉权重低，但课程权重高。

### 质量审计记录

审计结论：这是 raymarching 入门的最小闭环教程样本，源码没有明确统一许可证。它应在学习手册中拥有高课程权重，即使视觉复杂度很低。

教学拆解应逐函数排列：`rayDirection` 建相机 ray，`sceneSDF` 先只返回单球 SDF，`shortestDistanceToSurface` 演示 sphere tracing 安全步进，`estimateNormal` 用三轴有限差分恢复法线，`phongIllumination` 用两个点光讲 diffuse/specular。`EPSILON` 与 `MAX_DIST` 对命中、法线和性能的影响应单独说明。

质量边界：没有阴影、AO、材质 id、反射、布尔组合或优化；它是手抄练习模板，不是完整框架。手册中应紧接安排 union/min、材质 id、阴影和 AO 的后续课程。
