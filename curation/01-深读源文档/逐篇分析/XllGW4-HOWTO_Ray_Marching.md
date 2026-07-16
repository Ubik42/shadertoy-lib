# HOWTO: Ray Marching

```yaml
id: XllGW4
name: "HOWTO: Ray Marching"
author: MichaelPohoreski
source_url: https://www.shadertoy.com/view/XllGW4
local_folder: assets/love-top-1000/000317-XllGW4-HOWTO_Ray_Marching
render_sample: artifacts/render-samples/XllGW4-HOWTO_Ray_Marching.png
deep_status: reviewed_visual_and_code_raymarching_lesson_framework_quality
```

## 简介

一个 ray marching 入门教学 shader。它用 `LESSON` 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

## 视觉理解

截图显示一个高反射球体，背景是模糊的环境贴图，球面有明显反射和高光。这个默认画面只是教程的当前 `LESSON 1`，不是这个 shader 的全部内容；真正价值在它内置的一整套 ray marching 课程。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，像素空间
    环境立方图：采样器，方向坐标，线性过滤且 clamp
    课程编号：编译期标识，当前值=1
输出
    最终颜色：RGBA，显示空间
核心数据
    主射线：记录，含世界空间起点、单位方向及 0..10 的追踪区间
    场景记录：记录，含带符号近似距离和材质编号
    命中记录：记录，含世界空间位置、沿射线距离和材质编号
    表面侧模式：标识，外侧=保留距离符号，内侧=反转距离符号

函数 f查询课程距离材质(查询点：三维位置<世界空间>, 表面侧模式：标识) -> 场景记录:
    [1] 按课程编号在编译期只保留一条距离场分支；当前分支计算半径 0.5 的球 SDF
    场景记录 = {带符号距离, 当前材质编号}
    [2] 如果表面侧模式为内侧: 场景记录.距离 *= -1
    返回 场景记录

函数 f沿射线步进场景(射线：记录<世界空间>, 最大附加轮数：整数, 表面侧模式：标识) -> 命中记录或未命中:
    行进距离 = 射线.起始距离
    [3] 对步号从 0 到 50:
        查询点 = 射线.起点 + 行进距离 * 射线.方向
        场景记录 = f查询课程距离材质(查询点, 表面侧模式)
        如果 abs(场景记录.距离) <= 0.01 或 行进距离 >= 射线.终止距离 或 步号 > 最大附加轮数: 结束循环
        行进距离 += 场景记录.距离
    如果行进距离 >= 射线.终止距离: 返回 未命中
    返回 {查询点, 行进距离, 场景记录.材质编号}

函数 f着色一次次级射线(射线：记录<世界空间>) -> 线性RGB:
    次级命中 = f沿射线步进场景(射线, 32, 外侧模式)
    如果次级命中为未命中: 返回 f采样环境立方图(射线.方向)
    [4] 次级法线 = f用四面体差分估计场景法线(次级命中.位置, 4 次场查询)
    返回 f合成遮蔽阴影与雾的表面色(次级命中, 次级法线)

顶层流程
    相机位置 = f由时间与鼠标建立轨道相机(时间, 鼠标)
    主射线 = f由像素建立观察射线(当前像素, 屏幕尺寸, 相机位置, 目标=原点, 最远距离=10)
    主命中 = f沿射线步进场景(主射线, 50, 外侧模式)
    如果主命中为未命中: 返回 (f采样环境立方图(主射线.方向), 1)
    主法线 = f用四面体差分估计场景法线(主命中.位置, 4 次场查询)
    表面底色 = f计算环境漫反射阴影与环境遮蔽(主命中, 主法线)
    [5] 反射色 = f着色一次次级射线(f建立反射射线(主命中.位置, 主射线.方向, 主法线))
    [6] 内侧命中 = f沿射线步进场景(f建立入射折射射线(主命中, 主法线), 32, 内侧模式)
    如果内侧命中有效:
        透射色 = f着色一次次级射线(f建立出射折射射线(内侧命中)) * f按内部光程计算吸收(内侧命中.行进距离)
    否则: 透射色 = (0,0,0)
    [7] 最终RGB = f按Schlick菲涅耳合成材质(表面底色, 反射色, 透射色, 主法线, 主射线.方向)
    [8] 保持源码主路径行为：不接回雾函数返回值，直接返回 (最终RGB, 1)
```

### 逻辑梳理

一句话心智模型：先用课程宏选出一个距离场，再让主射线、反射射线和双面折射射线复用同一套步进器，最后以菲涅耳合成透明材质。

1. **确定课程几何。** 单个 Image Pass 接收像素、时间、鼠标和环境立方图；编译期 `LESSON` 决定唯一活动距离场。当前值为 1，输出的是原点半径 `0.5` 的球距离与材质编号，后续渲染器不需要知道其他课程分支。
2. **建立主观察射线。** 时间和鼠标先产生世界空间轨道相机，像素再产生最长 10 世界单位的单位射线。该射线是首次场景求交的输入，也会在命中后提供视线方向。
3. **沿带符号距离推进。** 步进器从射线起始距离查询场值并累加，遇到 `abs(distance)<=0.01`、越过射线终点或超过调用方预算便停止。主路径最多查询 51 次；受限路径因源码先查询再检查 `i>32`，最多查询 34 次。
4. **恢复命中表面信息。** 主射线命中后，四次场查询估计世界空间法线，六个法线向样本估计 AO，灯向受限射线估计阴影。它们输出表面底色与法线，供反射和折射方向共同使用；未命中则直接采环境图。
5. **追踪一层镜面反射。** 已有命中点、入射方向和法线后，代码构造反射射线并调用一次完整次级着色。次级着色不会继续生成反射，因此输出是有明确一层上限的反射色。
6. **穿过透明物体。** 入射折射射线进入球后，把同一 SDF 的符号反转，从内部寻找背面；出射点法线再产生离开介质的折射射线。输出透射场景色与内部光程，后者通过指数吸收让厚处颜色衰减更多。
7. **合成最终透明材质。** 表面底色、反射色和透射色由 Schlick 五次幂菲涅耳按视角混合，正视方向偏透射、轮廓偏反射。最终得到环境映照下的透明球；主路径的雾函数返回值未写回，只有次级场景雾实际生效。

### 关键算法

**1. 编译期课程选择而非运行时场景列表。** `draw(p)` 包含大量互斥的 `#if LESSON==...`：1--12 是基元与组合示例，13--15 是并、差、交，16--22 是平移、旋转、缩放和重复，23--30 是弯曲、扭转、位移与混合，101--102 是玻璃和水晶头骨。当前 `#define LESSON 1` 使其他分支根本不进入运行代码；默认每次 `draw()` 只调用一次 `sdSphere()`。

**2. 同一距离场的外表面和内表面模式。** `DE(hp,fts)` 通过 `b.x*(fts*2-1)` 控制符号：外侧追踪传 `kTt=1` 保持原距离，寻找透明物内部的出射面时传 `kIt=0` 反转符号。这样同一个球 SDF 可从物体内部沿折射方向推进到背面。这个技巧依赖有意义的有符号内外关系；无符号距离、错误布尔或强位移估计不能直接保证内侧追踪稳定。

**3. 全局 51 轮循环与 `maxIter` 的真实关系。** `march()` 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，全局循环写成 `i<=MARCHSTEPS`，默认 `MARCHSTEPS=50`，主射线因此最多调用 51 次 `DE()`。反射、阴影和折射路径传 `maxIter=32`；条件是 `i>maxIter` 且在本轮 `DE()` 之后检查，所以这些调用最多执行 34 次距离查询，不是 32 次。另两个停止条件是 `abs(distance)<=0.01` 与累计距离达到各自射线终点。

**4. 命中后的固定查询预算。** `normal()` 固定调用 4 次 `DE()`；AO 的循环 `i<=5` 固定调用 6 次；每次方向光阴影调用一次最多 34 次 `DE()` 的 `march()`。因此一次普通表面着色自身增加最多 44 次距离查询，尚未计入到达该表面的主/次级追踪。环境光、反射背景和雾则通过通道 0 采样 cubemap，而不是程序天空。

**5. 反射只递归一层完整表面着色。** `getReflection()` 构造反射射线后调用 `getColor()`；`getColor()` 会追踪、求法线、算 AO/阴影和雾，但它的镜面值直接取环境图，不再调用 `getReflection()`，因此不会无限递归。反射路径主追踪预算最多 34 次 `DE()`，若再次命中再增加法线 4、AO 6 和阴影 34 次。

**6. 双面折射、出射法线与 Beer 式吸收。** `getTransparency()` 先用 `refract(ray.rd,nor,0.75)` 进入球体，以反号距离场最多查询 34 次找到背面，再固定 4 次查询求出射法线；第二次 `refract(...,1/0.75)` 离开介质并调用 `getColor()`。返回色乘 `exp(-ctc*insideDistance)`，其中 `ctc` 是每个 RGB 分量的消光系数，内部路程越长，相应颜色衰减越强。

**7. Fresnel 合成连接了材质各层。** 材质 1 设置基础反射率 `frs=0.31`、平滑度 `1`、透明度 `1` 和折射比参数 `0.75`。`getSchlick()` 以 `(1-dot(n,-v))^5` 让掠射角趋向镜面反射；正视方向更多显示透射和吸收，轮廓附近更多显示环境反射。方向光还叠加 Phong 高光，AO 只调制环境漫反射。

**8. 轨道相机和一个实际存在的雾接线错误。** 相机方位随 `iTime*0.05` 自动旋转，鼠标改变方位、仰角，并在按下时扩大距离。主路径末尾调用 `getFog(color,ray,i)` 却没有把返回值写回 `color`，所以主射线雾在当前 GLSL 中不生效；`getColor()` 的次级路径使用 `color=getFog(...)`，反射或折射看到的二级场景仍会混雾。

### 难点效果怎样形成

默认球体的玻璃感不是一个“透明颜色”参数直接产生，而是严格球 SDF给出前后两个表面，外侧追踪定位入射面，反号距离追踪定位出射面，两次折射决定光路，内部光程控制吸收，Schlick Fresnel 再在透射和环境反射间分配能量。环境 cubemap 同时承担背景、环境光和镜面来源。

删除 `getTransparency()` 后，球的 SDF 轮廓、法线、高光和环境反射仍在，但透过球看到的背景及厚度吸收消失，效果变成不透明反射材质。删除 `getReflection()` 后仍能看到折射背景，轮廓处的 Fresnel 镜面和环境高光明显减弱。把课程改成扭转或位移分支时，`march()` 框架仍运行，但这些返回值可能只是距离估计；不能沿用第 1 课严格球 SDF 的安全步长结论。

## 其他信息

### 可复用技巧

- 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 `draw`/DE。
- `LESSON` 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。
- 课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。
- 四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

### 局限

- 默认截图只代表第 1 课球体，不能覆盖所有 lesson 的视觉结果。
- 文件里有部分 lesson 标注 `fix` 或注释中的 BUG/TODO，不能把它当作完全严谨的库。
- 后续最好为每组 lesson 生成单独截图和小文档，而不是只保留总览。

### 教学拆解建议

- 可生成 lesson 分组索引：primitive、CSG、domain op、deformation、material。
- 前端若支持宏重编译，可把 `LESSON` 做成教程切换控件。
- 与 `Raymarching - Primitives`、`Menger Journey`、`Neural Stanford Bunny` 建立前后关系。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：教程样本。

学习说明：

一个 ray marching 入门教学 shader。它用 `LESSON` 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。

学习要点：
- 教学型 shader 可以把“场景定义”和“renderer”分离，课程只改 draw/DE。
- LESSON 宏适合做可编译裁剪的示例库，避免每个例子复制完整 ray marcher。
- 课程表本身可作为 AI 技能分类：primitive、CSG、domain op、deformation、material。
- 四面体法线、AO、shadow、reflection/transparency 都是可拆成独立笔记的基础模块。

练习方向：
- 第一阶段按课程组截图。用 `LESSON` 分组跑 primitive、CSG、domain transform、deformation 和 material 五类课程，并为每类截一张代表状态。
- 第二阶段固定 renderer。保持 `march/normal/material` 管线不变，只改 `draw(vec3 p)`，分别实现 union、subtraction、intersection、repeat、twist 和 displacement。
- 第三阶段调试距离与材质包装。把 `DE()` 返回的距离、材质编号、命中步数和正常命中状态分开显示，确认教程框架不是只有 primitive 列表。
- 第四阶段拆基础渲染模块。单独调试四面体法线、AO、shadow、reflection 和 transparency，记录每个模块对相同距离场的影响。
- 第五阶段整理学习路线。将第 1-12、13-15、16-22、23-31、101-102 课整理成路线，每组标明前置概念、输出图和容易出错的参数。
- 第六阶段做前端课程索引。把 `LESSON` 宏整理成可切换教程索引，标出哪些 lesson 是概念演示、哪些含 TODO/fix。
- 第七阶段写边界说明。它适合作为 ray marching lesson framework 和概念目录，不当成生产库直接复用；源码没有标准开源许可时只作为学习资料。
- 增加 lesson manifest。为每个 `LESSON` 记录主题、核心函数、预期图、前置知识、是否含 TODO/fix 和对应学习地图节点，前端可直接生成课程目录。
- 做 renderer/data separation 图。显示 `draw`/`DE` 是课程变化点，`march`、`normal`、`getMaterial`、`getRayColor` 是复用渲染器，训练读者分开看场景和管线。
- 建基础模块调试页。步数图、距离场切片、材质 id、法线、阴影、AO、反射、透明分别开关，避免默认反射球掩盖教程框架价值。
- 做 lesson 截图策略。按 primitive、CSG、domain op、deformation、material 五组生成代表帧，而不是只保留 `LESSON 1`。
- 前端展示建议：提供 lesson picker、macro rebuild status、module toggles、distance/normal debug、known-issue badges 和教程路线说明。

### 二次复查记录

这篇适合放在“3D SDF / Ray Marching 总入口”的教程章节。它和普通作品不同，价值主要在课程组织：`LESSON` 宏把 primitive、CSG、domain transform、重复、bend/twist、displacement、blend、reflection、transparency 等主题放到同一套 renderer 中。

源码的分层很适合教学。底部 renderer 基本稳定：`DE()` 包装 `draw()` 返回的距离和材质信息，`march()` 执行 sphere tracing，`normal()` 用四面体采样估计法线，`getMaterial()`、`getReflection()`、`getTransparency()` 和 `getRayColor()` 负责材质、反射、透明和背景。学习者可以先把这一套当成固定框架。

变化集中在 `draw(vec3 p)`。第 1-12 课是 sphere、box、torus、cone、plane、pyramid、cylinder、capsule 等 primitive；第 13-15 课是 union/subtraction/intersection；第 16-22 课是 translation、rotation、scale、repetition；第 23-31 课进入 bend、twist、displacement、blend 等 domain/distance deformation。这个顺序可以直接转成手册学习路线。

这篇还适合解释“场景定义”和“渲染器”分离。很多初学者会把 raymarch、光照、距离函数混在一起看，本篇的宏课程设计能让人看到：换 lesson 时主要换距离场，march/normal/material 管线可以复用。

局限也要写清楚。默认截图只是 `LESSON 1` 的反射球，不代表整个教程；部分 lesson 有 TODO 或历史注释，不能当成生产库。手册中应把它当“地图”和“概念目录”，再用其它更小条目逐个深入。

### 质量审计记录

这篇应作为“Ray Marching 教程框架/路线图”，而不是按默认截图归类为玻璃球作品。默认 `#define LESSON 1` 只显示第一课球体，源码真正价值是用一个 renderer 承载 primitives、CSG、domain transform、重复、形变、位移、混合、反射和透明等课程。

结构上，`draw(vec3 p)` 是 lesson 变化点，`DE()`、`march()`、`normal()`、`getMaterial()`、`getReflection()`、`getTransparency()` 和 `getRayColor()` 组成相对固定的渲染管线。这个分层非常适合教学：先固定 raymarch/normal/shading，再只替换距离场定义。

课程表本身可以直接转成学习地图。1-12 课是基础 primitive，13-15 是布尔运算，16-22 是平移/旋转/缩放/重复，23-31 是 bend/twist/displacement/blend，101-102 进入玻璃/水晶材质。部分 lesson 标注 `fix`，因此应当作为概念目录和练习场，而不是完备生产库。

源码未发现标准开源许可声明；同时引用多个外部学习资料。教材可引用其课程组织方式和源码结构，前端若支持宏切换，可以把 `LESSON` 做成互动控件。
