# Refractive Polyhedron

```yaml
id: DtjSWh
name: Refractive Polyhedron
author: Shane
source_url: https://www.shadertoy.com/view/DtjSWh
local_folder: assets/love-top-1000/000272-DtjSWh-Refractive_Polyhedron
render_sample: artifacts/render-samples/DtjSWh-Refractive_Polyhedron.png
deep_status: reviewed_visual_and_code_refractive_polyhedron_preview_failed
```

## 简介

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

## 视觉理解

本地截图为黑屏/近黑，渲染报告没有给出明显编译错误，因此更像是预览时间点、反馈缓冲或初始化状态导致的失败。缩略图显示目标效果是一枚暗场中的折射多面体，周围有散景、高光和玻璃/双面镜般的折反射。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::符号翻转的SDF介质内部出射追踪
引用 公共逻辑::实体SDF薄壳化与界面命中边界
函数 f缓冲区A(像素坐标, 上一帧缓冲, 纹理一, 纹理二, 环境立方体):
    屏幕坐标 = (像素坐标 - 分辨率 / 2 + f随机抖动() / 4) / 分辨率高度
    射线 = f构造观察射线(屏幕坐标, 相机位置, 观察点)
    距离符号 = 1; 折射率比 = 1 / 1.5; 路径权重 = 1; 当前颜色 = 0
    最多循环 6 次路径段:
        [1] 命中 = f追踪下一个介质界面(射线, f场景距离, 距离符号 < 0, 72, 20, 0.001)
        如果 命中.未命中: 结束循环
        [2] 材质 = f从墙面薄壳金属距离选择材质(命中点)
        法线 = f六次场查询法线(命中点) * 距离符号
        阴影 = 路径段 < 2 ? f二十四步软阴影(命中点) : 上次阴影
        遮蔽 = f五次场查询环境遮蔽(命中点, 法线)
        反射方向 = f反射(射线.方向, 法线)
        折射方向 = f折射(射线.方向, 法线, 折射率比)
        [3] 如果 材质允许折射 且 f长度平方(折射方向) >= 0.001:
            射线 = f沿折射方向偏移(命中点, 法线); 距离符号 *= -1; 折射率比 = 1 / 折射率比
        否则:
            射线 = f沿反射方向偏移(命中点, 法线)
        段颜色 = f纹理光照与立方体反射(材质, 纹理一, 纹理二, 环境立方体)
        当前颜色 += 路径权重 * 段颜色 * 阴影 * 遮蔽
        如果 材质反射率 < 0.001: 结束循环
        路径权重 *= 材质反射率
    [4] 输出缓冲 = f线性插值(上一帧缓冲, 当前颜色, 当前帧序号 < 2 ? 1 : 0.25)
函数 f图像输出(当前帧缓冲):
    原色 = f采样(当前帧缓冲, 屏幕UV)
    [5] 散景色 = f八十一点径向散景(当前帧缓冲, 屏幕UV)
    输出颜色 = f伽马校正(f线性插值(原色, 散景色, 0.75))
```

### 逻辑梳理

1. Buffer A 把像素变成带随机亚像素抖动的相机射线；物体和相机都在同一世界空间，多面体只在 `map` 内经 `objRot` 转到折叠局部空间。
2. 每条射线最多走 6 段。每段 `trace` 最多调用 72 次 `map`，以 `abs(d)<0.001` 命中，以越过当前远界 `tmax` 或 20 单位远平面停止。
3. `map` 同时返回扰动后墙、多面体玻璃薄壳和金属棱线的最近距离；命中后用 6 次场查询求法线、5 次求 AO，前两段还各可做 24 次软阴影场查询。
4. 玻璃段使用折射方向继续，并同时翻转距离符号和 `1/1.5 ↔ 1.5`；零折射向量走反射且不切换介质。墙面和金属通过把折射方向清零强制反射，墙面又把后续权重置零以结束路径。
5. Buffer A 的 `iChannel1` 是重复纹理，`iChannel2` 是背景纹理，`iChannel3` 是 cubemap；`iChannel0` 则读取上一帧 Buffer A，前两帧只用当前结果，之后以 0.25 权重无重投影累积。
6. Image 读取当前帧 Buffer A，源码层面做 1 次原色采样、1 次中心 alpha 采样和 81 次邻域采样，再把散景结果按 0.75 混回原色；中心 alpha 的结果是死值，编译器可消去该次采样。
7. 最终观感来自薄玻璃面、金属骨架、环境反射、无重投影历史拖影和屏幕半径驱动的散景。源码中的深度景深与 bloom 路径未启用，当前本地样张近黑，不能据此确认缩略图中的亮度层次。

### 关键算法

**1. 带符号距离的多段介质追踪。** 复用[符号翻转的 SDF 介质内部出射追踪](../公共逻辑/符号翻转的SDF介质内部出射追踪.md)。源码 `trace(sp, rd, distanceFactor)` 最多 72 步，以 `map(...) * distanceFactor` 让玻璃内部的负 SDF 重新成为正推进量；命中阈值为 `0.001`，远界为 20。若 6 段都命中且走满预算，主追踪、6 点法线、5 点 AO 和前两段 24 步阴影合计最多调用 `map` `6×72 + 6×6 + 6×5 + 2×24 = 546` 次；首段直接未命中时只有最多 72 次。

**2. 同一距离场同步区分墙、玻璃壳和金属骨架。** 复用[实体 SDF 薄壳化与界面命中边界](../公共逻辑/实体SDF薄壳化与界面命中边界.md)：`map` 把扰动后墙、`max(abs(face)-0.002,-line)` 玻璃薄壳和 `line` 金属距离写入全局 `vObjID`，`trace` 结束后按最小分量取材质。`abs(face)-0.002` 只保留面附近的薄层，`-line` 又从玻璃中排除棱线位置，使金属骨架能独立着色。全局载荷由最后一次 `map` 调用决定，所以材质编号必须在随后求法线、阴影和 AO 改写 `vObjID` 之前保存；源码确实先保存 `svObjID`。

**3. 成功折射才翻转介质状态。** 代码以 `refract(rd,sn,refractionRatio)` 的零向量判定全反射；只有非零时才执行 `distanceFactor=-distanceFactor` 和 `refractionRatio=1./refractionRatio`。这与公共骨架的状态切换一致，但本例没有按 Fresnel 在反射与透射间分配能量：所谓 `Schlick` 使用光线与半程向量，只影响墙面高光，Beer 吸收也被注释掉；玻璃 `objRef=1.125` 甚至会放大后续路径权重，因此它是摄影式近似而非守恒玻璃 BSDF。

**4. 无重投影的上一帧混合。** `texelFetch(iChannel0, ivec2(fragCoord),0)` 读取上一帧同像素，`iFrame<2` 时混合权重为 1，之后是 `new = 0.75*history + 0.25*current`。它能平均每帧随机抖动，却不会跟随移动的多面体重投影，因此稳定噪声的同时会制造时间拖影。`fragColor.w=resT` 随即被 `vec4(...,1)` 的混合赋值覆盖，实际反馈 alpha 不是首命中深度。

**5. 当前启用的是径向散景，不是深度景深。** `bokeh` 的双循环范围为 `-4..4`，共 81 次 Buffer A 邻域采样；加上函数开头读取一次中心 alpha，以及 Image 的原色采样，源码调用链共 83 次。中心 alpha 算出的 `l` 没有参与半径，优化器可删除这次无副作用采样，使实际执行上限降为 82 次；参数 `radius` 也未使用，真正半径是 `dot(uv-.5,uv-.5)*8+.125`。因此模糊随屏幕离中心距离变化；`DpthFld`、`bloomBlur` 均未调用，不能把当前输出解释成基于深度通道的 DOF 或 bloom。

### 难点效果怎样形成

玻璃多面体的主体先由折叠多面体面距离变成 `0.002` 厚薄壳，再从壳中扣出金属棱线；多段反射/折射把背景纹理和 cubemap 带进各个面，前两段软阴影与 AO 压住连接处。Buffer A 的随机像素抖动经过上一帧 EMA 后形成柔和时间积累，Image 再用 81 点高次亮度加权散景扩大亮部，于是缩略图具有暗场摄影和发光焦外点的读感。

可验证删层是把 Image 的 `col = mix(col, bokCol, .75)` 改为直接输出 Buffer A：多面体、金属骨架、折反射和历史拖影仍保留，屏幕边缘的大块柔焦与高光散景消失。再把 Buffer A 的 `preCol` 混合替换为当前 `col`，几何和单帧材质仍在，但时间降噪与拖尾消失、随机抖动更明显。相反，启用注释掉的 `DpthFld` 也不能直接获得可靠景深，因为当前 Buffer A 最终 alpha 固定为 1；必须先修复深度写出协议。

## 其他信息

### 可复用技巧

- 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。
- 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。
- bokeh 和景深能显著提升玻璃物体的摄影感。
- 预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。

### 局限

- 本地截图未成功显示主体，后续需要重新尝试不同时间、分辨率或缓冲初始化策略。
- 文档当前对视觉效果依赖缩略图和源码推断。
- 玻璃/折射效果通常对采样和后期参数敏感，迁移时容易变黑或过曝。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个以折射多面体为主体的玻璃感 shader。它在 Buffer A 中用 SDF/raymarch 构造多面体和环境反射，再在 Image pass 做景深、bokeh 和 bloom，形成暗场摄影式的折射物体。当前本地预览失败，视觉结论需结合缩略图与源码。

学习要点：
- 折射/镜面物体适合把主渲染和摄影后期拆成两个 pass。
- 多面体可由解析 SDF 构造，再用 bump/环境采样增加表面复杂度。
- bokeh 和景深能显著提升玻璃物体的摄影感。
- 预览失败时仍可从 pass 分工和函数命名判断作品意图，但应显式标注风险。
- Buffer A 负责折射/反射 ray 状态机和历史稳定，Image pass 负责 bokeh、景深和 bloom。
- 当前本地样张近黑，学习时应优先导出 Buffer A 原图、Image 后期图和禁用反馈图定位问题。

练习方向：
- 第一阶段先做白模多面体。用 `opIcosahedron` 或更简单的多面体 SDF 构造主体，只输出命中距离、法线、材质 id、深度和轮廓线，确保 Buffer A 在没有摄影后期时也能清楚显示几何。
- 第二阶段建立折射 ray 状态机。命中玻璃表面后显式记录当前 ray direction、ray power、inside/outside 标记、折射率、Fresnel 权重和 refraction ratio 翻转。用颜色显示每次 bounce 是反射还是折射，方便排查近黑、能量爆掉或 ray 卡在内部的问题。
- 第三阶段分离反射与折射。分别导出仅反射、仅折射、Fresnel 混合、无 cubemap、固定背景色五种图，观察玻璃主体到底依赖环境采样到什么程度。折射材质没有环境时通常很难读出来，这一点要在教学里写明。
- 第四阶段逐层加入表面复杂度。按无 bump、纹理 bump、soft shadow、AO、边缘高光的顺序打开，每一步都保留 Buffer A 原图。重点看 bump 是如何破坏完美多面体边缘、增加摄影质感，同时也可能带来噪声和暗部脏点。
- 第五阶段拆 Image pass。读取 Buffer A 的亮度和深度后，逐步打开景深、bokeh、bloom blur、曝光和暗角，比较原始几何渲染与摄影后期的贡献。这个案例适合说明玻璃感往往由“几何折射 + 高光后期”共同完成。
- 第六阶段为本地近黑预览建立诊断流程。固定时间、禁用历史反馈、提高曝光、直接查看 Buffer A、关掉 bokeh、替换 cubemap、输出 depth/brightness 直方图。每一步结果都保存，判断问题来自 shader 状态、输入纹理、曝光范围还是后期采样。
- 第七阶段做折射材质参数表。记录 IOR、Fresnel 强度、吸收颜色、bounce 次数、bump 强度、背景亮度与画面读感的关系。学习者可以用这张表迁移到水晶、玻璃球、宝石和透明 UI 物件。
- 第八阶段写质量边界。当前本地样张与缩略图不一致，应把它作为“需要拆 pass 调试的折射多面体案例”而不是已验证完整视觉样本；教学价值主要在折射状态机和摄影后期链路。

### 学习拆解与前端展示补充

- 增加 refractive-state-machine panel。逐跳显示 ray direction、inside/outside、IOR ratio、Fresnel weight、reflection/refraction branch、ray power 和退出原因。
- 做 SDF-polyhedron geometry view。输出 `opIcosahedron` 距离、normal、edge highlight、bump 前后法线、hit depth 和材质 id，先确认主几何不是预览黑屏。
- 建 environment-dependency split。对比 cubemap on/off、texture bump on/off、固定背景色、仅反射、仅折射、Fresnel 混合和吸收颜色，解释玻璃读感对环境的依赖。
- 做 Image-post diagnosis。展示 Buffer A raw、history feedback disabled、bokeh、DOF、bloom blur、exposure histogram 和最终 Image，定位近黑预览来自哪个阶段。
- 前端展示建议：提供 BufferA/Image pass split、bounce branch scrubber、IOR/Fresnel sliders、cubemap/texture dependency indicators、raw-vs-post toggle、black-preview diagnosis checklist、preview-limited badge 和“折射状态机 + 摄影后期案例非已验证稳定样张”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 深读、多 pass feedback、预览失败、玻璃折射/反射主题和摄影后期；需要把黑屏归因拆到 Buffer 初始化、反馈和后期链路。
- Pass / 状态结构：Buffer A 是主渲染 pass，`opIcosahedron/map/trace` 构造多面体 SDF，`getNormal/texBump/softShadow/calcAO` 做表面扰动、阴影和 AO；主循环根据 hit 材质计算反射、折射、环境 cubemap、纹理墙面和 ray power，并读取上一帧 buffer 做抗锯齿/历史稳定。Image pass 读取 Buffer A，叠加 bokeh、景深、bloom blur 和最终色彩。
- 资源判断：没有模型资源；依赖本地 texture x2、cubemap x1 和 Buffer A 反馈。视觉失败更可能来自初始帧、分辨率、反馈状态或后期曝光，而不是缺少外部媒体。
- 预览边界：本地样张近黑，不足以验证最终外观；源码足以确认目标是暗场折射/反射多面体摄影效果。
- 调试建议：固定时间导出 Buffer A 原始图、Image 后期图和禁用反馈图；知识库拆“refractive ray state inside SDF object”“cubemap reflection with texture bump”“bokeh post pass over buffer render”三个条目。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“折射/反射玻璃多面体 / cubemap 环境反射 / SDF icosahedron / bokeh 后期”。不归入模型资源案例；几何由 `opIcosahedron` 和 SDF/raymarch 构造。
- 源码证据：Buffer A 是主渲染，`opIcosahedron` 生成多面体空间，`map/trace/getNormal/texBump/softShadow/calcAO` 做几何命中、扰动、阴影和 AO；命中后在 `reflection` 与 `refraction` 间切换 ray direction，并用 cubemap `iChannel3` 和纹理 bump 增强玻璃/金属边缘。
- 后期证据：Image pass 读取 Buffer A 后做 `DpthFld`、`bloomBlur`、`bokeh` 等摄影式后期；当前启用的是 bokeh 路径，bloom/depth-field 有注释切换痕迹。
- 预览状态：本地样张仍是近黑，和缩略图中的明亮折射多面体不一致。因此当前样张应标记为预览受限；补图时应导出 Buffer A 原始输出、Image 后期输出和禁用上一帧反馈的对照图。
- 教学拆法：适合作为折射 ray 状态机和后期摄影链路案例。学习时不要只看最终截图，要拆 Buffer A 中“进入/离开玻璃体时 refractionRatio 翻转”和 Image 中“bokeh 放大高光”的关系。
