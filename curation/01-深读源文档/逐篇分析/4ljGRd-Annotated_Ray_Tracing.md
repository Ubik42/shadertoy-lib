# Annotated Ray Tracing

```yaml
id: 4ljGRd
name: Annotated Ray Tracing
author: Polytonic
source_url: https://www.shadertoy.com/view/4ljGRd
local_folder: assets/love-top-1000/000147-4ljGRd-Annotated_Ray_Tracing
thumbnail: assets/love-top-1000/000147-4ljGRd-Annotated_Ray_Tracing/thumbnail.jpg
render_sample: artifacts/render-samples/4ljGRd-Annotated_Ray_Tracing.png
deep_status: reviewed_visual_and_code_ray_tracing_tutorial
```

## 简介

带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。

## 视觉理解

本地截图是一个基础 ray tracing 教学场景：灰色地面上有三个球体，分别是洋红小球、蓝色大球和白色小球；地面有镜面反射，球体投下硬阴影，背景是浅灰蓝色。画面构成简单，但反射、阴影、specular 和 diffuse 的差异很清楚，适合做入门教学。

原始描述指向一篇 annotated realtime raytracing 博文，源码本身也包含大量英文讲解注释。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒；仅驱动两个球体位置
输出
    最终颜色：RGBA，简单 gamma 变换后的显示颜色，alpha=1
核心数据
    射线：起点为三维位置、方向为单位方向，世界空间
    场景命中：记录，包含沿射线非负距离、世界空间法线与材质；距离0且空材质表示未命中
    路径权重：RGB 权重，表示当前镜面反射链保留的颜色份额
    累积辐射：线性 RGB，汇总各反射层的直接光或背景光

函数 f求解析球面交点(射线：记录<世界空间>, 球体：记录<世界空间>) -> 场景命中或未命中:
    中心向量 = 球心 - 射线.起点
    投影 = dot(射线.方向, 中心向量)
    [1] 判别式 = 投影^2 - dot(中心向量, 中心向量) + 半径^2
    如果 判别式 < 0: 返回 未命中
    距离 = 投影 - sqrt(判别式)
    如果 距离 < 0: 距离 = 投影 + sqrt(判别式)
    如果 距离 < 0: 返回 未命中
    命中点 = 射线.起点 + 距离*射线.方向
    返回 (距离, (命中点-球心)/半径, 球体.材质)

函数 f按源码固定顺序查询场景(射线：记录<世界空间>, 时间：标量) -> 场景命中或未命中:
    场景命中 = f求解析平面交点(射线, 过原点水平面)
    [2] 对 球体编号从 0 到 2:
        球体命中 = f求解析球面交点(射线, 球体[球体编号])
        如果 球体命中有效：场景命中 = 球体命中
    返回 场景命中

函数 f沿镜面反射链累计辐射(初始射线：记录<世界空间>, 时间：标量) -> 线性RGB:
    累积辐射 = (0,0,0)；路径权重 = (1,1,1)；当前射线 = 初始射线
    [3] 对 反射层 = 0..16:
        命中 = f按源码固定顺序查询场景(当前射线, 时间)
        如果 命中无效：累积辐射 += 路径权重*f计算环境与尖锐背景亮斑(当前射线.方向)；结束循环
        命中点 = 当前射线.起点 + 命中.距离*当前射线.方向
        视线余弦 = clamp(dot(命中.法线, -当前射线.方向), 0, 1)
        基础反射率 = 命中.材质颜色 * 命中.specular
        菲涅耳 = 基础反射率 + (1 - 基础反射率) * (1 - 视线余弦)^5
        [4] 阴影射线 = (命中点 + 0.001*光照方向, 光照方向)
        如果 f按源码固定顺序查询场景(阴影射线, 时间) 无效：累积辐射 += f计算Lambert直接光(命中, 菲涅耳, 路径权重)
        [5] 路径权重 *= 菲涅耳
        反射方向 = reflect(当前射线.方向, 命中.法线)
        当前射线 = (命中点 + 0.001*反射方向, 反射方向)
    返回 累积辐射

顶层流程
    [6] 屏幕坐标 = f把像素转换为居中宽高比坐标(当前像素, 屏幕尺寸)
    主射线 = (起点=(0,2.5,12), 方向=normalize((屏幕坐标.x,屏幕坐标.y,-1)))
    累积辐射 = f沿镜面反射链累计辐射(主射线, 时间)
    返回 (pow(累积辐射*0.01, 1/2.2), 1)
```

### 逻辑梳理

一句话心智模型：每个像素发出一条解析求交射线，在球与地面之间追踪固定镜面反射链，并把可见直接光和最终背景光累加成颜色。

1. **从像素建立世界空间射线。** Image Pass 把当前像素变为居中且校正宽高比的屏幕坐标，再从固定相机 `(0,2.5,12)` 发出单位方向。产出是主射线，下一步用它查询场景；工程没有纹理、Buffer 或帧间反馈，单像素也没有子像素抗锯齿。
2. **解析求出图元交点。** 已有射线后，球体通过二次方程判别式选择最近非负根，平面通过点法式得到非负距离。产出包含距离、法线和材质的命中记录，反射链与阴影查询都会消费它；平面分母没有近平行保护，存在数值风险。
3. **按源码顺序决定场景命中。** 已有四个图元候选后，源码先记录地面，再让每个有效球无条件覆盖已有结果，没有比较命中距离。产出是固定列表中最后一个命中的球或地面，而非真正最近表面；当前球体分散时不明显，重叠和阴影遮挡时可能出错。
4. **迭代固定长度的反射链。** 已有主射线和场景查询后，`radiance()` 最多执行 17 轮；命中就继续处理表面，未命中则按当前路径权重加入环境光与尖锐背景亮斑并停止。产出是逐层增长的累积辐射；循环没有能量阈值或随机终止，最坏成本固定且最后生成的反射射线不会被继续追踪。
5. **用偏移阴影射线加入直接光。** 已有命中点后，从沿光照方向偏移 `0.001` 的位置再次查询场景，只有未命中时才加入 Lambert 直接光。产出的直接光进入累积辐射，随后保留给下一反射层；偏移可减轻自相交，但过大或过小都会影响接触阴影稳定性。
6. **让菲涅耳传递镜面能量。** 同一命中的材质色与 specular 形成基础反射率，Schlick 近似把当前份额拆给直接光和镜面路径，再由 `reflect()` 生成下一条世界空间射线。产出是更新后的路径权重与射线；这是一条确定性镜面链，不包含漫反射间接光，且源码的 `mask/fresnel` 在零分量上有除零风险。
7. **曝光并写入显示颜色。** 反射链结束后，累积辐射乘 `0.01` 曝光，再取 `1/2.2` 次幂写成 alpha 为 1 的 RGBA。产出是灰地面、三球、硬阴影与镜面反射的最终画面；单样本轮廓会直接保留锯齿。

### 关键算法

**1. 球体判别式与有效根选择。** 源码 `intersect(Ray, Sphere)` 假设射线方向已归一化，令 `oc=C-O`、`l=D·oc`，则 `det=l²-|oc|²+r²`。`O` 是射线起点，`D` 是单位方向，`C` 和 `r` 是球心与半径；`det<0` 表示直线不穿球。代码先取较近根 `t=l-sqrt(det)`，若它在起点后方再取远根 `l+sqrt(det)`，所以相机在球内时仍能找到出射交点。平面函数使用 `t=-(O·N)/(D·N)`，只过滤 `t<0`，没有保护 `D·N≈0` 的近平行情况。

**2. 固定顺序覆盖并不等于最近深度。** `trace()` 先写入平面命中，再依次测试球 0、1、2；任一有效球命中都会无条件覆盖前一个结果，源码没有比较 `len`。因此它实际返回“固定列表中最后一个命中的球”，不是旧注释所说的最近交点。当前构图把球分开后问题不显眼，但球体沿视线重叠、球在地面交点后方，或阴影射线同时穿过多个物体时会产生错误遮挡。每次 `trace()` 固定执行 1 次平面求交和 3 次球体求交。

**3. 固定反射层循环。** `for (int i=0; i<=iterations; ++i)` 配合 `iterations=16`，最多执行 17 轮，而不是 16 轮；唯一提前停止条件是当前射线未命中场景。每个命中轮次还会额外调用一次 `trace()` 处理阴影，所以最坏有 34 次场景查询、136 次基础图元求交。循环没有按路径权重阈值终止，也没有俄罗斯轮盘；最后一轮若仍命中，只计算直接光并生成一条不会再被追踪的反射射线。

**4. 阴影射线与自相交偏移。** 命中点为 `P=O+tD`，阴影射线从 `P+0.001L` 出发并沿归一化方向光 `L` 查询场景。方向光在无限远处，不需要最大距离；任意正距离命中都表示遮挡。反射射线则沿反射方向偏移同样的 `epsilon`。偏移太小会因浮点误差再次命中原表面，太大则会让接触阴影和反射从表面漂开。

**5. Schlick 权重如何沿反射链传播。** 基础反射率在本例中写成 `r0=材质颜色×specular`，再计算 `F=r0+(1-r0)(1-N·V)^5`。`F` 越大，下一条镜面反射保留的 `mask` 越多；直接光使用 `(1-F)`。源码先执行 `mask*=F`，再以 `mask/F` 恢复上一层权重，这在代数上等于“旧权重乘 `(1-F)`”，但某个颜色分量 `F=0` 时存在除零风险。这里的 `specular` 是教学权重，不是完整微表面 BRDF。

**6. 相机与显示变换。** 主射线原点固定为 `(0,2.5,12)`，方向为 `normalize(vec3(uv,-1))`；只有水平坐标乘分辨率宽高比。`radiance×0.01` 是曝光缩放，随后 `pow(...,1/2.2)` 是简单显示伽马，不是带白点的色调映射。Image Pass 没有子像素循环、导数覆盖率或后处理 AA，所以球体和地面轮廓直接继承单样本锯齿。

### 难点效果怎样形成

- 画面的“基础光追感”来自解析球/平面求交、硬阴影射线、逐层镜面反射和环境天空四层。它不是 path tracing：没有随机方向、概率密度、BRDF 积分和全局漫反射。
- 球面体积感由解析法线、Lambert 明暗和随视角变化的 Schlick 权重共同形成；只保留材质纯色会得到没有方向感的平涂圆片。
- 地面反射来自反射循环而不是屏幕空间复制。把循环上限改为只执行第 0 轮后，直接光和硬阴影仍存在，但反射射线不会再次查询场景，地面中的球体倒影消失。
- 删除两处 `epsilon` 偏移后，反射线与阴影线可能立即重新命中刚离开的表面，产生黑斑或错误遮挡；把 `0.001` 放大过多则接触关系出现缝隙。
- 把 `trace()` 的无条件覆盖替换成真正的最小正 `t` 比较后，光照模型不变，但重叠球、球后地面和阴影遮挡会恢复正确深度关系。这一替换直接揭示本例“教学控制流清楚、深度选择却不严谨”的边界。

## 其他信息

### 可复用技巧

- 把 `Ray`、`Material`、`Intersect`、primitive 分成结构体，有助于把 ray tracing 教程写清楚。
- shadow ray 是最小直接光照遮挡模型：从命中点沿光源方向再 trace 一次即可。
- 镜面反射可先用固定 bounce 循环实现，再逐步扩展到随机采样 path tracing。
- 每次生成新 ray 时用 epsilon 沿方向挪开，能避免 self-intersection 黑斑。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面或博文确认授权。
- 这是确定性 ray tracing，不含真实全局光、随机积分、BRDF 采样或降噪。
- 几何只覆盖 sphere 和 plane，材质也只有简单 diffuse/specular 混合。
- 画面反射和阴影适合教学，不适合作为高质量渲染参考。

### 教学拆解建议

- 把它和 `Basic Montecarlo`、`GLSL smallpt`、`Path Tracing (Disney BSDF)` 组成 ray tracing 学习阶梯。
- 抽出最小 “sphere + plane + shadow ray + reflection” 教程模板。
- 在知识库里给它标注为“教学结构优先”。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：法线、阴影、AO 与基础光照。难度 2，定位：教程样本。

学习说明：

带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。

学习要点：
- 把 Ray、Material、Intersect、primitive 分成结构体，有助于把 ray tracing 教程写清楚。
- shadow ray 是最小直接光照遮挡模型：从命中点沿光源方向再 trace 一次即可。
- 镜面反射可先用固定 bounce 循环实现，再逐步扩展到随机采样 path tracing。
- 每次生成新 ray 时用 epsilon 沿方向挪开，能避免 self-intersection 黑斑。

练习方向：
- 第一阶段照着概念建结构体。定义 `Ray`、`Light`、`Material`、`Intersect`、`Sphere`、`Plane`，并给每个字段写一行用途说明。这个练习的重点是让“射线、命中、材质、几何”在代码里有稳定位置，先建立 deterministic ray tracer 的骨架。
- 第二阶段实现解析求交。先只做 sphere intersection，显示命中距离、法线和 hit/miss；再加入 plane，检查最近命中选择和负距离过滤。建议提供 normal 色、材质 id 色、t 值灰度三个调试模式，避免把求交错误藏到光照里。
- 第三阶段加入最小直接光照。命中点沿光源方向发一条 shadow ray，返回是否被遮挡，再叠加 Lambert diffuse 和一个简单 specular。专门调试 epsilon 偏移：过小会 self-intersection 黑斑，过大会让接触阴影漂浮。
- 第四阶段加入固定 bounce 镜面反射。用 `reflect` 生成下一条 ray，用 `mask` 或 throughput 逐跳衰减能量，分别测试 0/1/2/3 bounce 的画面差异。这里要强调它仍是确定性反射，不是随机 path tracing。
- 第五阶段把材质拆成几类：漫反射、镜面、混合材质、纯色地面。通过同一组球体测试不同材质，观察 shadow ray、反射 ray 和直接光如何共同形成画面，而不是把“材质”只理解成一个颜色。
- 第六阶段补完展示层：miss 背景、spotlight 高光、曝光、gamma、轻微暗角。最后把这个样本和 Monte Carlo/path tracing 案例放成递进关系：本例负责解析求交、阴影和固定反射，后续再引入随机采样、BRDF 和全局光。
- 增加 ray-control-flow inspector。显示当前 ray、sphere/plane 求交候选、最近命中、normal、material、shadow ray、reflection ray 和 bounce 序号。
- 做解析求交调试。分别输出 sphere hit/miss、plane hit/miss、t 值灰度、normal 色、material id 色和 epsilon 偏移后的新 ray origin。
- 建光照/反射分层面板。并排展示 diffuse、specular、shadow、reflection contribution、miss background、exposure/gamma 和最终色。
- 做学习阶梯对照。把 deterministic ray tracing、Monte Carlo、smallpt path tracing、MIS path tracing 的差异列成表，说明这篇负责入门控制流。
- 前端展示建议：提供 ray-bounce stepper、primitive-intersection debugger、shadow-ray visibility view、reflection-throughput timeline、material-lighting split 和“确定性 ray tracer 入门非 path tracing/GI”提示。

### 二次复查记录

这篇应作为“ray tracing 入门控制流”的标准案例。它的画面很简单，但代码结构非常适合教学：Ray、Material、Intersect、Sphere、Plane 都用结构体表达，`trace` 只负责找最近交点，`radiance` 负责光照、shadow ray 和反射 bounce。这种分层比很多短小 ray tracer 更适合初学者。

核心学习顺序应该是：先看 sphere/plane intersection，理解命中距离和法线；再看 shadow ray，理解为什么从命中点沿光源方向再 trace 一次能得到硬阴影；最后看 `reflect` 和固定 bounce loop，理解镜面反射如何递归地“继续追光线”。它不是 path tracing，也没有随机采样，因此更像 deterministic ray tracer 课。

它的独特价值是注释密度高、概念名清晰。手册里可以把它作为 raymarch/SDF 之外的另一条基础线：解析求交、显式 primitive、shadow ray、reflection bounce。

### 质量审计记录

审计结论：这是带高密度注释的确定性 ray tracing 入门案例，源码没有明确统一许可证。它应作为 ray tracing 学习阶梯的起点，用来讲解析求交、shadow ray 和固定镜面 bounce，而不是 path tracing。

教学拆解应按控制流走：`Ray/Material/Intersect/Sphere/Plane` 建立概念结构，`trace` 在 sphere/plane 中找最近命中，`radiance` 对命中点发 shadow ray 判断硬阴影，再用 diffuse/specular 和 `reflect` 生成下一条镜面反射 ray。每次 ray origin 的 epsilon 偏移也应作为 self-intersection 基础知识讲。

质量边界：没有随机积分、GI、BRDF 采样或复杂几何；反射和阴影服务教学清晰度。手册中应把它与 Monte Carlo、小型 path tracer、Disney BSDF 样本串成递进路线。
